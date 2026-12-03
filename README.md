# rhode — unofficial redesign concept · AURORA STUDIO

An independent, **unofficial** e-commerce redesign concept for the AURORA STUDIO portfolio.
**Not affiliated with, endorsed by or connected to rhode.** Nothing can be purchased; checkout is simulated.

## Run locally

```powershell
python -m http.server 8417 --bind 127.0.0.1
```

Then open http://localhost:8417. (Any static server works — no build step.)

## Structure

| Path | Purpose |
|---|---|
| `index.html` | Shell: concept bar, header, overlays (search, menu, bag, checkout), footer |
| `assets/css/styles.css` | Design tokens, layout, components, responsive rules, reduced motion |
| `assets/js/i18n.js` | Every interface string in English and Romanian, plus plural rules |
| `assets/js/data.js` | Catalog: products, shades, categories, concerns — copy in `{ en, ro }` pairs |
| `assets/js/render.js` | Original SVG product renders (front / three-quarter / detail / texture), recolourable per shade |
| `assets/js/app.js` | Hash router, home, shop (search, filters, sort), product pages, wishlist, bag, search overlay |

## Routes

`#/` home · `#/shop?cat=&q=&concern=&price=&sort=` collections · `#/product/<id>?shade=` product ·
`#/wishlist` · `#/concept` about this concept.

## Art direction — "Velvet & Blush"

- Palette (tokens at the top of `styles.css`): deep burgundy `#4A1222`, dusty rose `#C28C8F`, soft blush `#F3DAD5`, warm nude `#DDB9A6`, cream `#F8EFE7`, dark cocoa `#2B1A17`.
- Dark stages (hero, title bands, ritual, concept, footer, menu) re-map the semantic tokens (`--fg`, `--fg-2`, `--accent`, `--line-c`), so every component works on light and dark.
- Rounded "sheets" (`--r`) layer each section over the previous one; `.sheet-cap` closes the burgundy title band on inner pages.
- Photography is unified with a CSS duotone (`.duo`, `.band`): shadows burgundy, highlights blush.
- Display type: Bodoni Moda; text: Instrument Sans. Subtle SVG film grain on dark sections (`.grain`).

## Currencies (MDL / EUR / USD)

- MDL is the default. Switch from the header pill (tablet and desktop), the mobile menu or the footer; the choice is saved in `localStorage` (`rc_cur`) and survives navigation, reloads and language changes.
- Catalog prices are stored in USD (`data.js`) and converted with fixed, illustrative rates in `app.js` (`CURRENCIES`: 1 USD = 17.80 MDL = 0.92 EUR). Edit the rates there.
- Unit prices are rounded to whole units; line totals, subtotal, free-shipping threshold, shipping fee and checkout total are all built from those rounded unit prices, so the numbers always add up.
- Formatting: `570 lei` / `570 MDL`, `29 €` / `€29`, `32 USD` / `$32` (Romanian / English).

## Languages (EN / RO)

- Switch from the header (EN/RO), the mobile menu or the footer. The choice is saved in `localStorage` (`rc_lang`); first visit follows the browser language.
- Switching re-renders in place: bag, wishlist, filters, selected shades and scroll position are kept.
- UI copy: add a key to both `en` and `ro` in `i18n.js` and read it with `t('key')`. Product copy: use `{ en, ro }` objects in `data.js`, read with `L(value)`.
- Product and shade names are brand names and stay in English in both languages. Packaging illustrations keep their lowercase packaging type; site typography uses proper case.
- After changing assets, bump the `?v=` query in `index.html` so browsers fetch the new files.

## Notes

- Product imagery is drawn in SVG by the studio: no product photos, no brand assets.
- Editorial photography is hot-linked from Unsplash with responsive `srcset` and lazy loading.
- Bag and wishlist persist in `localStorage` on the visitor's device only.
- `noindex` is set so the concept is never mistaken for the real store in search results.
