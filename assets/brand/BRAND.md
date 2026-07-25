# pest-identifier brand system

## Brand idea

A leaf whose midrib breaks into an exclamation mark, closed by an amber alert dot.

The leaf is the subject; the break in its midrib is the finding. Read as a whole
the mark is a single idea — **something is wrong with this plant, and you should
look now**. The silhouette doubles as a lens, which is the other half of the
product: nothing is diagnosed that has not been looked at.

The amber dot is deliberately detached from the stroke above it. That gap is the
brand's core belief made visual: the service reports what it does *not* know as
loudly as what it does. An uncertain scan still raises an alert. It is never
quietly rounded up to "healthy".

## Core assets

- `logo-mark.svg`  -  primary mark for light surfaces
- `logo-mark-dark.svg`  -  reversed mark for dark surfaces
- `wordmark.svg`  -  horizontal lockup for light surfaces
- `wordmark-dark.svg`  -  horizontal lockup for dark surfaces
- `favicon.svg`  -  self-contained app/browser icon
- `social-card.svg`  -  1280 x 640 social and repository preview
- `../banner.svg`  -  README banner showing the three scan outcomes

## Palette

| Token | Value | Use |
| --- | --- | --- |
| Ink | `#101a15` | Primary mark and typography |
| Night | `#0b1210` | Dark surfaces |
| Bone | `#f4f7f2` | Reversed mark and typography |
| Alert amber | `#e8a13a` | Alert dot, primary accent, links |
| Leaf green | `#2f9e63` | Healthy state, positive confirmation |
| Sage | `#9bab9f` | Secondary text on dark surfaces |

## Severity palette

The API returns a `severity` on every alert. These are the canonical colours for
those five values, so a dashboard, a mobile client and this repository's own
graphics all read the same way.

| Severity | Value | Meaning |
| --- | --- | --- |
| `NONE` | `#2f9e63` | Confident, healthy reading |
| `LOW` | `#a8b93c` | Minor condition, or an inconclusive scan |
| `MODERATE` | `#e8a13a` | Treat, but not urgently |
| `HIGH` | `#dd6b33` | Act this week |
| `CRITICAL` | `#c0392b` | Act today; crop loss is on the table |

**Never encode severity in colour alone.** The response always carries the
severity as a string — render it. Roughly one in twelve men has some form of
colour vision deficiency, and red/orange/green ramps are the exact case they
struggle with. The colour is reinforcement; the word is the information.

## Typography

Inter, falling back to `ui-sans-serif, system-ui, -apple-system, Segoe UI,
sans-serif`. The wordmark is set at weight 800 with `-2.2` letter-spacing.
Product UI: weight 600–800 for headings, 400 for body.

## Usage

Keep clear space around the mark equal to the diameter of the alert dot. Use the
standalone mark at 24px or larger; below that the broken midrib stops resolving
and `favicon.svg` should be used instead.

Do not rotate, stretch, outline, or fill the leaf silhouette. Do not detach the
mark from its dot, and do not add a second dot.

**Do not recolour the alert dot to green to signal a healthy state.** It is
tempting for a "clear" UI state, but the mark represents the *service*, not the
result of one scan — a product whose job is to raise alerts should not have a
logo that suggests everything is fine. Use the severity palette for result
states and leave the mark alone.

### Picking a variant

The two variants are not interchangeable, and picking one and hoping is the most
common way this system gets broken. On a white background the bone mark scores
**1.08:1** — invisible. On a dark background the ink mark scores **1.06:1** —
equally invisible.

In any surface that follows the reader's theme, including a GitHub README, ship
both and let the browser choose:

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/logo-mark-dark.svg">
  <img src="assets/brand/logo-mark.svg" alt="pest-identifier" width="16%">
</picture>
```

`banner.svg` and `social-card.svg` carry their own dark background, so they need
no variant and are safe to drop in anywhere.

Preferred product language: **Look closer. Act sooner.**

Write about results the way the API reports them: name the uncertainty rather
than smoothing it. "The model was not confident enough to make a diagnosis" is
on-brand. "No problems found" — for the same scan — is not.
