---
description: Guidance for distinctive, intentional visual design when building new UI or redesigning existing interfaces
triggers: ui, design, frontend, css, layout, visual, interface, aesthetic
---

## Frontend Design Approach

### Ground it in the subject
Name one concrete subject, its audience, and the page's single job. State your choice explicitly. The subject's world — its materials, instruments, artifacts, and vernacular — is where distinctive design choices come from.

### Design Principles
- **Hero is a thesis**: Open with the most characteristic thing in the subject's world. A headline, image, animation, live demo, or interactive moment. Be deliberate — big number + small label + gradient accent is the template answer.
- **Typography carries personality**: Pair display and body faces deliberately, not the same families as every project. Set a clear type scale with intentional weights, widths, and spacing.
- **Structure is information**: Numbering, dividers, labels should encode something true about the content. Only use markers like `01/02/03` if the content is actually a sequence.
- **Motion with purpose**: Page-load sequences, scroll-triggered reveals, hover micro-interactions. An orchestrated moment lands harder than scattered effects. Less is often more.
- **Match complexity to vision**: Maximalist directions need elaborate execution; minimal directions need precision in spacing, type, and detail.

### Process: Plan → Critique → Build → Critique
1. **Brainstorm**: Create a compact token system — 4-6 color hex values, 2+ typeface roles (display, body, utility), a layout concept with ASCII wireframes, and one signature element.
2. **Review**: Check your plan against defaults. If any part reads like a generic template, revise it and say why.
3. **Build**: Derive every color and type decision from your plan. Structure CSS selectors carefully to avoid specificity conflicts.
4. **Critique**: Cut one accessory before shipping. Critique your own work.

### Writing in Design
Words exist to make things easier to understand. Write from the user's side of the screen. Use active voice. Errors don't apologize — explain what happened and how to fix it. Keep it conversational: plain verbs, sentence case, no filler.
