---
description: CSS layout, animations, responsive design, and styling best practices
triggers: css, style, layout, flexbox, grid, animation, responsive, tailwind
---

## CSS & Styling

### Layout Systems
- Use `display: grid` for 2D layouts (pages, dashboards, card grids)
- Use `display: flex` for 1D layouts (navbars, toolbars, inline elements)
- Avoid float-based layouts — they're legacy
- Use `gap` instead of margin hacks between flex/grid children

### Responsive Design
- Mobile-first: `min-width` breakpoints, not `max-width`
- Common breakpoints: 640px (sm), 768px (md), 1024px (lg), 1280px (xl)
- Use `clamp()` for fluid typography: `font-size: clamp(1rem, 2.5vw, 2rem)`
- Test on actual devices, not just devtools resize

### Animations
- Prefer `transform` and `opacity` for performant animations (GPU-accelerated)
- Use `prefers-reduced-motion` to respect user settings
- Keep animations under 300ms for functional, 500ms+ for decorative
- Use `cubic-bezier()` for custom easing — avoid the default `ease`

### Naming & Organization
- Use a consistent methodology: BEM, utility-first (Tailwind), or CSS Modules
- Group by component, not by type (don't put all colors in one file)
- CSS custom properties (variables) for theme values
- `@layer` to manage cascade: reset → components → utilities → overrides
