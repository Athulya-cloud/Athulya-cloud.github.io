# DESIGN.md — rules every page follows

Built from 10 real personal sites by product engineers, design engineers and DevRel people. Screenshots taken 29 Nov 2026 are in `docs/design-refs/` (1280×860, first screen only).

## What each reference does well

| # | Site | Who | Layout | Type | Colour | Spacing |
|---|------|-----|--------|------|--------|---------|
| 1 | [rauno.me](https://rauno.me) | Design engineer, Vercel | One huge statement fills the first screen, then a horizontal strip of work. | Very large grotesk sentence (~75px) that is the intro *and* the headline. | Light grey page, one loud accent (yellow circle). | Huge margins; nothing competes with the sentence. |
| 2 | [paco.me](https://paco.me) | Design engineer, Linear | Narrow 640px column. Name, 2-line bio, then a 3-column index: Building / Projects / Writing. | One sans (Söhne/Inter) at 16px for everything. Hierarchy comes from colour, not size. Italic for one phrase. | Charcoal `#1a1a1a`, text `#f2f2f2`, labels mid-grey. | 28px line height; small grey section labels; very few borders. |
| 3 | [brittanychiang.com](https://brittanychiang.com) | Frontend engineer, Klaviyo | Two columns: sticky left (name, role, nav, socials), scrolling right (about, experience, projects). | Inter. 48px bold name, 16px body. | Navy `#0f172a`, slate text, teal accent on hover and pills. | Experience rows: date in the left gutter, title and summary on the right. |
| 4 | [leerob.com](https://leerob.com) | DevRel → Product (Vercel, Cursor) | Text column (600px) plus one big illustration on the right. Bio, Notes list, Blog list with dates. | One serif (Iowan Old Style) at 17px; heading 42px semibold. Feels like a book. | Warm black `#1b1a19`, cream text `#e8e5df`, underlined links. | Lists with thin rules and right-aligned dates. |
| 5 | [emilkowal.ski](https://emilkowal.ski) | Design engineer | Single column ~450px. Name, role, "Today" paragraph, Projects as name + one line. | 14px sans, no big headline at all. | Off-white, near-black text, grey descriptions. | Big gaps (~80px) between sections, tight inside them. |
| 6 | [delba.dev](https://delba.dev) | DevRel / developer education, Vercel | Main column (Work list) and a narrow right column (About + photo + links). | Fraunces serif throughout; bold link text starts each work item. | Off-white page, black text, one dark button. | Bulleted work list: **linked name:** one sentence of impact. |
| 7 | [cassidoo.co](https://cassidoo.co) | DevRel director, GitHub | Centered 630px column: name + photo, tiny nav, chatty bio, recent posts. | Monospace (iA Writer Mono) everywhere — personality from one font choice. | Dark grey `#252525`, pink link underlines. | 1.6 line height; plain text, no cards. |
| 8 | [maggieappleton.com](https://maggieappleton.com) | Designer, GitHub Next | Big editorial headline, one-line role, then sections (Garden, Essays, Notes). | Canela serif ~82px headline; sans for body. | Warm black, muted cream text, one pink accent for links. | Generous; the headline owns the first screen. |
| 9 | [joshwcomeau.com](https://www.joshwcomeau.com) | DevRel-style educator | Content site: header nav, hero promo, category chips, article list. | Wotfard sans, bold display headings. | Deep navy with bright, playful accents. | Busy on purpose; works because the illustrations are his own. Not our model. |
| 10 | [rauchg.com](https://rauchg.com) | Founder, Vercel | Just a table: year · title · view count. Name top-left, two links top-right. | Geist 14px, one weight. | Near-black, white text, grey years and counts. | The list *is* the design; thin vertical rhythm, no images. |

## What the best ones share

1. **One column, ~600–680px.** Text never runs wider. Wide things (images, cards) may break out, but text doesn't.
2. **One typeface, few sizes.** Usually 3 sizes: small label, body, one headline. Hierarchy comes from colour and weight, not more sizes.
3. **No decoration that isn't theirs.** No pills, gradients or template cards unless the site is *about* visuals (Josh). Personality comes from one choice: a font (Cassidy), an illustration (Lee), an accent (Rauno).
4. **Specific words.** Bios name the company, the product and one concrete thing ("helped build Grok Build", "Next.js Learn"). No "passionate about".
5. **Lists beat cards.** Work, writing and roles are rows: name, one line, date on the right.
6. **Proof first.** The first screen says who you are *and* points at the best thing you made.
7. **Quiet chrome.** Socials are small icons or plain text links. Nav is 3–5 words.

## Our rules (Athulya R)

### Colour
- Page `#000000` (pitch black), with the fine grain texture and the soft blue cursor glow (`#8fb3ff` at ~9%).
- Text `#f1ede4`. Secondary `#cfd5e3`. Labels and dates `#b6bfd4`. Faintest `#9ea8c0` — never darker than this on black.
- One accent: coral `#ff6b5e`, only for the current-page dot and focus rings.
- Project cards keep their own colour backgrounds (green / navy / teal); nothing else gets a coloured background.

### Type
- **Bricolage Grotesque only.** No mono, no second family.
- Sizes: 12.5px labels · 15–16px body · 17–22px item titles · 30px page titles. Nothing bigger.
- Weights: 400 body, 500–600 titles, 700 page titles. Line height 1.6 body, 1.2 titles.

### Layout
- Text column 640px (`.wrap`). Selected work cards may break out to 1000px.
- Section = small label on the left, optional "See all →" on the right. No rules, no dashes.
- Lists, not cards, for roles, books, secondary projects: title · one line · date right-aligned.
- Home is a split layout (after brittanychiang.com): pinned left side = name, role, bio, section links (Work · Experience · Reading · Play), socials, page links. Right side = Work grid (2 columns, 16:10 cards, case studies first; a new project adds a card) → Experience (every role, one line max) → Reading → Play (Bug Run). Phone: one column, section links hidden.

### Spacing
- 64–80px between sections; 8–12px inside them.
- Row height for list items ≥ 44px (tap target).
- Phone: 16px side gutter, everything one column, no sideways scroll.

### Words
- Plain, 8th-grade English, problem first. Her own words where she gave them.
- No bold "Label:" lead-ins. No "Problem / Why I built it" headings. Two plain sentences per project.
- Every claim backed by a number or a named thing from `~/Documents/context/tooljet/brag/BRAG.md`.

### Don't
- The AI-site look: Inter, purple or violet gradients, glowing buttons, serif headlines with one italic word, rows of stat cards. Check computed styles, not just the CSS you wrote.
- Style switchers, clocks, sound toggles, dashed rules, tech-stack pills, gradient template cards for text content.
- Taglines, helper text and secondary labels: no caption lines under card titles, no "kind · year" meta, no "Built with", no "Read more" / "See all" links that repeat the nav, no "Currently"-style headings when the rows already say it. If a screen needs one to make sense, fix the layout instead (whole card is the link, arrow on the title, order and grouping do the explaining).
- Keep data fields even when hidden (kind, year, stack, short): they cost nothing and future pages may use them. Hide in the renderer, document in the data file.
