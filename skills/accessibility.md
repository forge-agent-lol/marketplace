---
description: Web accessibility patterns, WCAG compliance, and inclusive design practices
triggers: a11y, accessibility, wcag, aria, screen-reader, keyboard, inclusive
---

## Accessibility (a11y)

### Semantic HTML
- Use landmark elements: `<nav>`, `<main>`, `<aside>`, `<footer>`
- Heading hierarchy: `h1` → `h6` without skipping levels
- Use `<button>` for actions, `<a>` for navigation — never `<div onClick>`
- Forms: `<label>` every input, use `fieldset` + `legend` for groups

### ARIA
- Use ARIA only when native HTML semantics aren't enough
- `aria-label` for icon-only buttons
- `aria-expanded` for collapsible sections
- `aria-live="polite"` for dynamic content updates
- `role="alert"` for error messages (but prefer HTML semantics first)

### Keyboard Navigation
- All interactive elements must be focusable and operable by keyboard
- Tab order matches visual order — use positive `tabindex` sparingly
- Visible focus indicators on all focusable elements
- Focus trap for modals and dialogs

### Color & Contrast
- Minimum contrast ratio: 4.5:1 for normal text, 3:1 for large text
- Never rely on color alone to convey information (add icons, text, or patterns)
- Test with color blindness simulators (deuteranopia, protanopia, tritanopia)

### Testing
- `axe-core` for automated detection
- Manual keyboard-only navigation test
- Screen reader test (VoiceOver, NVDA, JAWS)
- Zoom to 200% — no content should be lost or overlapping
