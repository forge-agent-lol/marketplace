---
description: Web performance optimization patterns, Core Web Vitals, and loading strategies
triggers: perf, performance, speed, lcp, cls, fid, lazy, cache, optimize
---

## Performance

### Core Web Vitals
- **LCP (Largest Contentful Paint)**: < 2.5s. Optimize hero images, preload key resources, minimize render-blocking.
- **CLS (Cumulative Layout Shift)**: < 0.1. Set explicit width/height on images and embeds. Use `aspect-ratio` in CSS. Reserve space for dynamic content.
- **INP (Interaction to Next Paint)**: < 200ms. Break up long tasks, debounce handlers, avoid heavy layout thrashing.

### Loading Strategies
- Lazy load below-the-fold images: `loading="lazy"`
- Preload critical resources: `<link rel="preload">` for fonts, hero images
- Preconnect to third-party origins: `<link rel="preconnect">`
- Code-split with dynamic imports: `React.lazy()`, `import()`
- Tree-shake unused code — check bundle analysis regularly

### Images & Assets
- Use modern formats: WebP, AVIF (with `<picture>` fallback)
- Responsive images: `srcset` and `sizes` attributes
- Serve scaled images — never 4000px wide for a 200px thumbnail
- Use SVG for icons and logos
- Compress: `imagemagick`, `sharp`, or CDN-based transformation

### Caching
- `Cache-Control: public, max-age=31536000, immutable` for fingerprinted assets
- Service worker for offline support and app-shell caching
- HTTP caching headers for API responses (ETag, Last-Modified)
- Memory cache for expensive computations (`Map`, `lru-cache`)
