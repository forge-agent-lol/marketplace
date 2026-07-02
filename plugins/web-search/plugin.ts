import type { Plugin, tool } from "@opencode-ai/plugin"

interface SearchResult {
  title: string
  url: string
  snippet: string
}

const CACHE = new Map<string, { results: SearchResult[]; timestamp: number; source: string }>()
const CACHE_TTL = 5 * 60 * 1000
let lastRequestTime = 0
const MIN_INTERVAL = 1000

const INSTANCES = [
  "https://search.bus-hit.me",
  "https://search.sapti.eu",
  "https://searx.tiekoetter.com",
  "https://searx.be",
  "https://searx.fmac.xyz",
]

const BLACKLIST = [
  "pinterest.com",
  "facebook.com",
  "tiktok.com",
  "instagram.com",
  "youtube.com",
  "x.com",
]

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function respectRateLimit() {
  const now = Date.now()
  const elapsed = now - lastRequestTime
  if (elapsed < MIN_INTERVAL) {
    await sleep(MIN_INTERVAL - elapsed)
  }
  lastRequestTime = Date.now()
}

function getCached(query: string): SearchResult[] | null {
  const entry = CACHE.get(query)
  if (entry && Date.now() - entry.timestamp < CACHE_TTL) {
    console.log(`[web-search] Cache hit for "${query}"`)
    return entry.results
  }
  return null
}

function setCache(query: string, results: SearchResult[], source: string) {
  CACHE.set(query, { results, timestamp: Date.now(), source })
}

function filterResults(results: SearchResult[]): SearchResult[] {
  return results.filter((r) => !BLACKLIST.some((d) => r.url.includes(d)))
}

async function searchSingleSearXNG(
  base: string,
  query: string,
  num: number,
  language?: string
): Promise<SearchResult[]> {
  await respectRateLimit()

  const langParam = language ? `&language=${language}` : ""
  const res = await fetch(
    `${base}/search?q=${encodeURIComponent(query)}&format=json&pageno=1${langParam}`,
    {
      headers: {
        Accept: "application/json",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
      },
      signal: AbortSignal.timeout(8000),
    }
  )

  if (!res.ok) throw new Error(`HTTP ${res.status}`)

  const data = await res.json()
  const results = (data.results || []).slice(0, num).map((r: any) => ({
    title: r.title || "",
    url: r.url || "",
    snippet: r.content || r.abstract || "",
  }))

  if (results.length === 0) throw new Error("Empty results")
  return results
}

async function searchWithSearXNG(query: string, num: number, language?: string): Promise<SearchResult[]> {
  for (let i = 0; i < INSTANCES.length; i += 3) {
    const chunk = INSTANCES.slice(i, i + 3)
    const settled = await Promise.allSettled(
      chunk.map((base) => searchSingleSearXNG(base, query, num, language))
    )
    const success = settled.find((r) => r.status === "fulfilled" && r.value.length > 0) as
      | PromiseFulfilledResult<SearchResult[]>
      | undefined
    if (success) {
      console.log(`[web-search] SearXNG hit`)
      return success.value
    }
  }
  return []
}

async function searchWithDDG(query: string, num: number): Promise<SearchResult[]> {
  await respectRateLimit()

  const res = await fetch(
    `https://lite.duckduckgo.com/lite/?q=${encodeURIComponent(query)}&kl=en-us`,
    {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
        Referer: "https://duckduckgo.com/",
      },
      signal: AbortSignal.timeout(10000),
    }
  )

  const html = await res.text()
  const results: SearchResult[] = []

  const regex1 =
    /<a[^>]*class="result-link"[^>]*href="([^"]*)"[^>]*>[\s\S]*?<\/a>[\s\S]*?<td[^>]*class="result-snippet"[^>]*>([\s\S]*?)<\/td>/gi

  let match
  while ((match = regex1.exec(html)) !== null) {
    if (results.length >= num) break
    results.push({
      title: match[1].replace(/^https?:\/\//, "").substring(0, 80),
      url: match[1],
      snippet: match[2].replace(/<[^>]+>/g, " ").trim(),
    })
  }

  if (results.length === 0) {
    const regex2 =
      /<a[^>]*href="(https?:[^"]*)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?(?:<br>|<br\/>|<p[^>]*>)?([\s\S]*?)(?:<br>|<br\/>|<\/p>)/gi
    while ((match = regex2.exec(html)) !== null) {
      if (results.length >= num) break
      const url = match[1]
      const title = match[2].replace(/<[^>]+>/g, " ").trim()
      const snippet = match[3].replace(/<[^>]+>/g, " ").trim()
      if (url && url.startsWith("http") && title) {
        results.push({ title: title || url, url, snippet })
      }
    }
  }

  return results
    .filter((r) => r.title && r.url && !r.url.startsWith("/"))
    .slice(0, num)
}

export const WebSearchPlugin: Plugin = async () => {
  return {
    tool: {
      web_search: tool({
        description:
          "Web search using des moteurs 100% gratuits et retourne les résultats pertinents avec titre, URL et extrait.",
        args: {
          query: tool.schema.string(),
          num_results: tool.schema.number(),
          language: tool.schema.string(),
        },
        async execute(args) {
          const { query, num_results = 5, language } = args as {
            query: string
            num_results?: number
            language?: string
          }
          const num = Math.min(Math.max(num_results, 1), 10)

          const cached = getCached(query)
          if (cached) {
            return cached
              .slice(0, num)
              .map((r, i) => `${i + 1}. **${r.title}**\n${r.url}\n${r.snippet}`)
              .join("\n\n")
          }

          try {
            let results = await searchWithSearXNG(query, num, language)
            let source = "SearXNG"

            if (results.length === 0) {
              results = await searchWithDDG(query, num)
              source = "DuckDuckGo"
            }

            results = filterResults(results)

            if (results.length === 0) {
              return "Aucun résultat trouvé."
            }

            setCache(query, results, source)

            return results
              .slice(0, num)
              .map((r, i) => `${i + 1}. **${r.title}**\n${r.url}\n${r.snippet}`)
              .join("\n\n")
          } catch (error) {
            console.error("[web-search] Erreur:", error)
            return `Erreur: ${error instanceof Error ? error.message : String(error)}`
          }
        },
      }),
    },
  }
}
