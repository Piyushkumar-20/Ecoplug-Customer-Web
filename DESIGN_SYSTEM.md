# EcoPlug Design System: Colour & Tokens

## 1. How it works

Three layers, one direction of flow:

```
tokens.css  --ep-brand-*   brand primitives (fixed hex, 4 values)
tokens.css  --ep-*         semantic tokens (light in :root, dark in .dark)
index.css   --primary ...  shadcn variables = var(--ep-*) aliases
index.css   @theme inline  Tailwind utilities = var(shadcn / ep tokens)
Components  bg-primary, text-muted-foreground, bg-success-soft ...
```

- **Hex values exist only in `src/styles/tokens.css`.** Nothing else defines a colour.
- Dark mode redefines the `--ep-*` tokens under `.dark`. shadcn variables and utilities follow automatically.
- Every value in `tokens.css` is tagged `[F]` (confirmed from Figma), `[I]` (inferred) or `[P]` (dark proposal).

## 2. Change the primary colour

Edit one line in `tokens.css`:

```css
--ep-brand-primary: #1f4e8c;   /* change here */
```

Buttons, links, focus accents, sidebar highlight and charts all update. For dark mode, tune `--ep-action-primary` under `.dark`. Re-check contrast: white text on the new primary needs 4.5:1.

## 3. Add a new semantic colour (example: "premium")

1. `tokens.css`, `:root`: `--ep-premium: #7a5af8; --ep-premium-soft: #efeaff;`
2. `tokens.css`, `.dark`: add dark values for both.
3. `index.css`, `@theme inline`: `--color-premium: var(--ep-premium); --color-premium-soft: var(--ep-premium-soft);`
4. Use it: `className="bg-premium-soft text-premium"`.

## 4. Which class to use

| Need | Class |
|---|---|
| Page background / card / secondary surface | `bg-background` / `bg-card` / `bg-surface` |
| Muted fill, hover fill | `bg-muted` / `bg-accent` |
| Input fill / nav fill | `bg-field` / `bg-nav` |
| Primary text / secondary / placeholder / disabled / on-dark | `text-foreground` / `text-muted-foreground` / `text-subtle` / `text-disabled` / `text-inverse` |
| Primary action | `bg-primary text-primary-foreground` (shadcn `<Button>`) |
| Secondary action (amber) | `bg-secondary text-secondary-foreground` |
| Selected / active tint | `bg-primary-soft text-primary` |
| Status | `text-success` + `bg-success-soft` (also `warning`, `error`, `info`) |
| Charger availability | `text-status-available`, `-charging`, `-busy`, `-offline` |
| Borders / focus | `border-border` / `ring-ring` |
| Radius | `rounded-md`, `rounded-lg`, `rounded-xl`, `rounded-pill` |
| Shadow | `shadow-sm` (cards), `shadow-md`, `shadow-lg`, `shadow-sheet` |
| Type styles from Figma | `type-heading`, `type-section`, `type-label`, `type-body`, `type-small` |
| Layout | `h-header`, `pt-header`, `pb-bottom-nav`, `w-sidebar` |
| Z-index | `z-(--ep-z-dialog)`, `z-(--ep-z-toast)` etc. (Tailwind v4 has no z-index theme namespace) |

`bg-brand*` / `text-brand*` exist for logos and illustrations only. They never change in dark mode, so do not use them for UI chrome.

## 5. Using the theme in React

```tsx
<Button>Pay now</Button>
<Badge className="bg-success-soft text-success">Available</Badge>
<Input className="bg-field" />
```

Dark mode: toggle the `dark` class on `<html>`.

```ts
document.documentElement.classList.toggle("dark", isDark)
```

Persist the choice (localStorage) and default to `prefers-color-scheme`. Do this in one `ThemeProvider`, not per component.

## 6. Rules

1. No hex, `rgb()`, `hsl()` or `oklch()` in `.tsx` files, and none in `index.css`.
2. No Tailwind palette colours (`bg-blue-600`, `text-gray-500`). Use semantic classes.
3. No arbitrary colour values (`bg-[#1f4e8c]`).
4. Use `bg-success-soft text-success`, never a one-off green.
5. Never use `bg-brand*` for UI chrome.
6. Need a colour that does not exist? Add a token (section 3) in its own PR and tell the other two developers.
7. Do not edit `components/ui/*` for colour. Fix the token or pass a semantic class.
8. Suggested lint check: `grep -rnE "#[0-9a-fA-F]{3,8}\b|\b(bg|text|border)-\[#" src --include=*.tsx` must return nothing.

## 7. Open items needing design sign-off

- Radius (`--ep-radius-base`): not extracted from Figma, currently 12px.
- Warning, error and info hues, plus all `[I]` neutrals.
- Entire dark theme (`[P]`).
- `#1A8AF2` with white text is about 3.6:1, below AA for small text. Use it for icons, large text and progress, not small button labels.


## Charger and session status tokens

Use the status triplets exposed by Tailwind utilities; do not apply a generic `success`, `warning`, or `info` colour to a device state.

| State | Background | Foreground | Border | Evidence |
|---|---|---|---|---|
| Available | `bg-status-available-bg` | `text-status-available-fg` | `border-status-available-border` | Figma: `#D8F1E8` / `#247B68` |
| Charging | `bg-status-charging-bg` | `text-status-charging-fg` | `border-status-charging-border` | Figma Charging badge uses the same green treatment |
| Busy | `bg-status-busy-bg` | `text-status-busy-fg` | `border-status-busy-border` | Proposed pending exact Figma state component |
| Faulted | `bg-status-faulted-bg` | `text-status-faulted-fg` | `border-status-faulted-border` | Proposed pending exact Figma state component |
| Offline | `bg-status-offline-bg` | `text-status-offline-fg` | `border-status-offline-border` | Proposed pending exact Figma state component |
| Stopped | `bg-status-stopped-bg` | `text-status-stopped-fg` | `border-status-stopped-border` | Figma neutral treatment: `#F4F1E8` / `#536273` |

Light-mode values marked as proposed and all dark-mode values are provisional until compared with explicit Figma state variants. `Stopped` is a session state and must not be conflated with an offline charger.
