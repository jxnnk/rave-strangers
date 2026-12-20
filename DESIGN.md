# Rave Strngrs – Design-System "NACHTSCHICHT"

The look is inspired by the scene's own visual language: label sites, flyers and timetables.
It takes no logos, wordmarks or brand elements from anyone.
Source of truth for values is `app/style.css` (`:root`). `CLAUDE.md` has the short version; this file explains it.

## Ideas behind it
- **Timetable instead of cards.** Events appear as rows in a running order, separated by hairlines, like a club's line-up board.
- **Red is a signal.** `--accent` is used only for live/blinking, the main action, the active tab, the highlight flyer and map markers with events. It is never used for decoration.
- **Poster type and calm body text.** Headlines and the main navigation are set in Anton, uppercase. Everything else (body, labels, buttons, dates) is Space Grotesk.
- **Square edges.** No border radius on panels, buttons, chips or inputs, 1px lines and inverted hover states (bone background, black text). Round shapes only for small dots, badges and switches.
- **No generic "AI look".** No section numbers, no `[ bracket ]` tags, no gradients or glow.

## Tokens
| Token | Value | Use |
|---|---|---|
| `--bg` | `#111113` | Background |
| `--surface` / `--surface-2` | `#19191c` / `#222226` | Panels, inputs, hover |
| `--line` / `--line-2` | `#2c2c31` / `#424248` | Hairlines, input borders |
| `--text` | `#efece6` | Bone white |
| `--muted` | `#8b8881` | Secondary text (about 5:1 on `--bg`) |
| `--dim` | `#807d76` | Footer, placeholders (at least 4.5:1 on `--bg`) |
| `--accent` | `#ff2b1c` | Signal red |
| `--accent-ink` | `#0b0b0c` | Text on red |

## Typography
Fonts are self-hosted in `app/fonts/` (no Google Fonts, so no IP goes to Google). Both are OFL.
- **Anton** 400: h1–h3, main navigation, brand, big date numbers. Always uppercase.
- **Space Grotesk** 400–700: body text, event titles, labels, metadata, buttons, chips, tags.

## Building blocks
- `.sec > h2`: section heading in Anton with a hairline above. No numbering.
- `.tag`: small label in muted Space Grotesk, no brackets. `.tag.hot` is red.
- `.ev`: date column, title, meta line. On hover a red bar runs down the left edge.
- `.flyer`: red highlight card for the next big event.
- `.frow`: one swipeable row for filters and tabs. Active filters are bone with black text.
- `.evrow2` in `.daylist`: event row grouped by day (`.dayh`), time on the left, save star on the right.
- `.evbar`: main action on the event page. Fixed at the bottom on phones, where it replaces the tab bar.
- `.evcrew`: "Who's in?" block with people, crew posts and group, right below the event facts.
- `.gosheet`: short question after "I'm going" (alone, room for more, already have people).
- `.btn.primary`: red with black text. `.btn.on` is an outline in red.
- `.vlist`: hit list of the club search in "Add event" (combobox).
- `.upd`: small bar at the top when a new app version is ready ("reload").

## Accessibility
- Visible focus everywhere: red 2px outline (`:focus-visible`), inputs get a bone-white border and ring.
- Text contrast at least 4.5:1 on `--bg` and `--surface`.
- Icon-only buttons need an `aria-label` in DE + EN (strings in `app.js`).

## Motion
Short `rise` animation when a view loads, and the blinking beta square.
Everything is switched off under `prefers-reduced-motion`.

## Flutter app
Uses the same tokens as a `ThemeData`. Haptic feedback on "I'm going", the ticket as a wallet card, and later "rave mode" in the same style.
