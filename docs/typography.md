# ClassDesk typography

**Font:** Plus Jakarta Sans (one variable font for everything), loaded in `app/layout.tsx` with `next/font` and exposed as `--font-sans` in `app/globals.css`. To try another font, change only the import and the `variable` name in `layout.tsx` (for example `Poppins` needs explicit weights, `Outfit` and `DM_Sans` are variable like this one).

**Hierarchy comes from size and weight, not from a second font**
| Role | Size | Weight |
|---|---|---|
| Page title (h1) | 28px (`text-2xl`) | 800 |
| Big display (landing, onboarding) | 34 to 48px (`text-3xl` to `text-5xl`) | 800 |
| Section heading (h2) | 23px (`text-xl`) or 19px (`text-lg`) | 700 |
| Smaller heading / card title (h3, titles) | 19px (`text-lg`) | 700 |
| Body text | 15px (`text-base`) | 400, names and labels 500 to 600 |
| Secondary text / descriptions | 13px (`text-sm`), muted colour | 400 |
| Tiny labels | 12px (`text-xs`) | 500 |

Headings (h1 to h3) are always bold with slightly tight spacing: `h1, h2, h3` rules in `globals.css` sit outside Tailwind's layers on purpose, so a leftover `font-semibold` cannot make one heading lighter than another. Card titles that are not heading tags use `font-bold`.

Form fields stay at 16px so iPhones do not zoom in when tapped. Colours and spacing tokens were not changed.
