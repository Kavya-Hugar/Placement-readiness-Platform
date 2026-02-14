# KodNest Premium Build System

A premium SaaS design system for serious B2C product companies. Calm, intentional, coherent, confident.

## Philosophy

- **Calm** — No gradients, glassmorphism, neon colors, or animation noise
- **Intentional** — Every element has purpose; whitespace is part of design
- **Coherent** — One mind designed it; no visual drift
- **Confident** — Large serif headings, clear hierarchy, restrained palette

## Files

| File | Purpose |
|------|---------|
| `tokens.css` | Colors, typography, spacing, borders, transitions |
| `base.css` | Reset, typography base, focus states |
| `components.css` | Buttons, inputs, cards, badges, prompt box |
| `layout.css` | Top bar, context header, workspace layout, proof footer |
| `states.css` | Error and empty states |
| `utilities.css` | Spacing utilities, transition rules |
| `index.css` | Single import for full system |

## Usage

```html
<link rel="stylesheet" href="design-system/index.css">
```

## Layout Structure

Every page follows:

1. **Top Bar** — Project name (left) | Step X / Y (center) | Status badge (right)
2. **Context Header** — Large serif headline + 1-line subtext
3. **Primary Workspace (70%)** — Main interaction area
4. **Secondary Panel (30%)** — Step explanation, copyable prompt, action buttons
5. **Proof Footer** — Checklist: UI Built, Logic Working, Test Passed, Deployed

## Design Tokens

### Colors (4 max)
- Background: `#F7F6F3`
- Primary text: `#111111`
- Accent: `#8B0000` (deep red)
- Success: muted green | Warning: muted amber

### Spacing (strict scale)
8px, 16px, 24px, 40px, 64px

### Transitions
150–200ms, ease-in-out, no bounce, no parallax
