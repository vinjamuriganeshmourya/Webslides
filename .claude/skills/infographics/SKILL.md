---
name: infographics
description: Turn a deck's plain boxes into infographics matched to the content's shape, rebuilt in the NxtWave palette and 3D icon style. Use ONLY when the user's request for a deck, session or slide explicitly asks for infographics ("use infographics", "make these infographics", "more infographics"). If the user has not mentioned infographics for this deck, do NOT load or apply this skill; build the deck the usual way. Covers recognising the content shape of each slide, the pattern catalogue (from the user's three Figma reference files and the installed diagram skills), rebuilding a pattern in the engine's palette, Ico3D icons and figkit parts, motion that follows the lit point, and the checks an infographic slide must pass.
---

# Infographics, when the user asks for them

**This is a condition, not a standing rule** (user, 2026-12-01): *"when I mention use infographics it needs to
invoke; if it is not mentioned it does not need to be invoked."* So:

- The user's request for this deck says infographics → this whole file applies to that deck, from the plan on.
- It does not → build the deck exactly as `generate-slides` says and never open this file. Do not add infographics
  on your own, and do not offer them on every deck.

What the user said they want when it applies: *"currently the layouts are fine but the use of infographics is very
less ... use more infographics instead of plain boxes ... it needs to be our colour palette and icon style, just
infographics according to the content given."*

### The content area may change layout (user, 2026-12-02)

The first infographics deck (Session 26 Deployment Strategies & Rollback, 2026-12-02) kept every slide as points
left / figure right and only redrew the figure. The user's verdict: *"I can see the same layouts, left side points,
right side visuals"*, then the rule: *"you can use the same layout whenever it is possible, [otherwise] change the
layout and give infographics; from next time draw interesting infographics according to the content"*, and, asked
what "layout" covers: *"apart from the speaker box and margins and kicker and titles, right"*. So:

| Fixed on every slide | Free to change, slide by slide |
|---|---|
| The header: kicker and title, same size and position (rule 33, one title size per slide type) | The **content area** below the title: points left / figure right, OR a full-width or centred infographic with the points written into it, OR any other composition the content's shape asks for |
| Margins, zones and padding; the speaker box and speaker notes; the control bar; the footer logo | The infographic itself: an original drawing whose **shape is the shape of the content** (§1), never a plain box or a grid of same-looking cards |
| The palette, fonts and 3D icon style (standing correction 17) | |
| The TR words, verbatim (standing correction 1): moved into the infographic, never trimmed or reworded | |

How to decide, per slide:

1. **Keep points left / figure right when it is possible**: the points read as a list AND the figure explains them
   in the box beside them.
2. **Change the content area** when the infographic explains better as the whole picture: a sequence, timeline,
   cycle or comparison whose items ARE the points (put each point's words in its step / segment / column), a number
   that should be the hero, or a picture too wide or rich for the figure box. One idea per slide still holds.
3. **Vary it across the deck.** A deck where every slide is the same composition is the failure this rule came from.
4. The plan line (§2) names the slide's composition as well as its picture, so the user agrees to both at sign-off.
5. **Use the installed skills, for real**, and name them in every builder's brief (Session 26's brief named only
   §3, §5 and §6 of this file, and none of them was opened): `diagram-design`, `infographic-design` and
   `antv-infographic` to choose the structure; `canvas-design`, `graphic-design` and `illustration-style` to design
   the original picture; `visual-hierarchy` and `critique-composition` on every finished slide's screenshot (§6).

A changed content area is built once in the engine as a layout or a kit pattern that fills the content area (never
a per-deck one-off), and keeps the same build track: one press, one item; the lit point lights its own part (§5).

Everything in `generate-slides` (plan gate, standing corrections 1-20, verification) still binds. This file adds to
it; it never overrides it.

---

## 1. Read the content's shape first, then pick the picture

For every content slide, before choosing anything visual, answer: **what shape does this content have?** The TR
tells you, not the reference files. Use this table.

| Content shape | How the TR shows it | Patterns that draw it (pick one) | Seen in the references |
|---|---|---|---|
| **Sequence** (each step leads to the next) | "first ... then ... finally", numbered steps, a pipeline, a lifecycle with an end | numbered step cards on a road; rising staircase; snake / zigzag path; vertical line with step nodes; chevron row | Inaamjay 5, 6, 7, 10, 12, 15; Cards Kit 5-12; Free Templates 18, 19, 20 |
| **Timeline** (events at times or dates) | years, times, versions, "in 2006 ... in 2014" | axis with time nodes; circles on a line with labels alternating above and below | Free Templates 12, 17, 18 |
| **Cycle** (comes back to the start) | "repeats", "loop", feedback, CI/CD, monitor-then-fix | ring of segments with arrows; flywheel | diagram-design `type-loop`; AntV `sequence-circular-simple` |
| **Two-way comparison** | A vs B, old vs new, with vs without | split panel with a VS medallion; two overlapping circles with shares; mirrored columns | Free Templates 7 (60 / 40) ; AntV `compare-binary-*` |
| **Many-way comparison** (3+ options, same attributes) | a TR table, "X, Y and Z differ in ..." | keep the `table` layout (VisualTable); or columns of differing heights when one attribute is a number | Free Templates 9, 15 |
| **Layers** (each sits on the one below) | stacks, models, "built on top of", IaaS / PaaS / SaaS | layer stack; pyramid | diagram-design `type-layers`, `type-pyramid` |
| **Containment** (A inside B inside C) | region > zone > subnet, scope inside scope | concentric circles; nested rounded frames | Free Templates 1, 2, 5, 14; `type-nested` |
| **Hub and spokes** (one centre, its parts) | "X has four parts", a service and what it connects to | central medallion with satellites; petals round a centre | Free Templates 11, 13 |
| **Parallel items** (unordered, equal weight) | benefits, characteristics, "types of" | icon medallion cards with a header band; honeycomb; petals. Never four identical plain boxes | Inaamjay 2, 4, 11; Cards Kit 1-4, 13-24 |
| **Quantities** (the TR gives numbers) | percentages, counts, sizes, prices | big-number callout; circles sized to the values; rising columns; percent ring | Free Templates 1, 3, 6, 8, 9 |
| **Narrowing** (many in, few out) | filtering, a funnel, rules that drop traffic | funnel; stacked widths narrowing | Free Templates 4; AntV `sequence-funnel-simple`, `sequence-filter-mesh-simple` |
| **Two axes** | "cost against control", trade-offs on two scales | 2 x 2 quadrant | `type-quadrant`; AntV `compare-quadrant-*` |
| **Cause and effect** | causes of one failure | fishbone | `type-fishbone` |
| **Geography** | regions, edge locations, data residency | map with pins and a legend | Inaamjay 8, 9 |
| **Decision** | "if ... otherwise ..." | decision tree | `type-tree`, `type-flowchart` |
| **Before and after** | problem → solution, manual → automated | two-state panel joined by one arrow | AntV `compare-binary-horizontal-*` |
| **Flow between parties** (a request travels A → B → C) | already a `diagram` with orthogonal wires and flow dots | keep it: draw the things (standing correction 17), not boxes | |

Rules for choosing:

1. **The shape must be true.** A cycle only if the content really comes back to its start. Circles sized to values
   only if the TR gives the values, and then sized in proportion (area, not radius). Steps numbered only if the
   order matters. A picture that implies a structure the content does not have teaches the wrong thing
   (content rules: illustration honesty).
2. **No shape, no infographic.** A single statement, a definition, a slide whose figure is a scene, an analogy, a
   screenshot, a terminal, code, a quiz or a closing frame stays as it is. Do not force it.
3. **Vary the patterns across the deck.** A deck that turns every list into the same step strip is the plain-box
   problem again. Two slides in a row with the same pattern need a reason (the same process, continued).
4. **Nothing is invented for decoration.** No numbers, labels or items the TR does not have. The infographic's items
   are the slide's points, word for word.
5. **Design your own, as a graphic designer would** (user, 2026-12-01: *"you can create your own infographics,
   interesting, as a designer or a graphic designer; I need cool infographics style"*). The catalogue is a
   starting point, not a limit. When an original picture explains the content better or looks better, invent it:
   a metaphor from the subject's own world (a cache as a shelf by the door, encryption as a sealed envelope, a
   pipeline as a factory line, layers as floors of a building), unusual compositions (a road that climbs, a ring
   that turns, an exploded stack, depth with the 3D icons), a number drawn as a thing. Aim for a slide people
   remember, not a template. What stays fixed even then: the shape is true (rule 1), the words are the TR's
   (rule 4), and our palette, 3D icon style, fonts and padding (§3). Name it in the plan line as
   `original: <idea>`, and once it is built, add it to the registry so it becomes a pattern.
6. **When nothing here fits**, search the web for that content shape ("<shape> infographic layout"), study only the
   structure, write the source URL in the plan, and rebuild it in this repo's style. Never trace or copy artwork,
   stock icons or photos.

---

## 2. Write it into the plan

In `Outputs/<course>/session_plans/<session>/plan.md`, every content slide gets one line under it:

```
Infographic: <shape> → <pattern> (<why, in a few words>) · Layout: points + figure | full-width | <other>
Infographic: none (definition, one statement) · Layout: points + figure
```

The user signs the plan off with these lines in it, so the picture is agreed before it is built (`generate-slides`
§0). A slide the user marks to stay plain stays plain.

---

## 3. Rebuild it in our style, never theirs

The reference files give **structure only**: how many parts, where they sit, what joins them, what is big and what
is small. Their colours, gradients, icon sets (Phosphor, Icons8), fonts, stock photos and placeholder text are
never used.

| Element | Ours |
|---|---|
| Colours | `@/design/tokens` `colors`: brand blue `#2D63FB`, deep `#0146C7`, navy ink `#002A4B`, surfaces `#F5F8FF` / `#E8F0FF`, line `#CFDCF5`. Orange `#FF8A3D` only for the lit or focal part (1-2 per figure). Green / red / gold only for meaning (allowed / denied / important). A sequence of items uses tints of the blue, not a rainbow |
| Icons | `Ico3D` / `Tile3D` from `@/engine/icons3d` on a `Plinth`; official marks on a `MarkTile` (rule 54). A missing icon is added to the engine module in the same style (correction 17) |
| Cards and frames | `Panel`, `Plinth`, `Frame` from `@/engine/figkit`; padding at least `PAD` (20) on all sides, nothing touching a stage edge |
| Connectors | `Wire` (orthogonal, soft elbows, tip on the target edge). A curved road or ring is drawn as one svg path, its ends computed from the same constants as the items |
| Type | DM Sans, DOM text (`heading`, `body`, `tag` helpers), one title size per slide type, R8 capitals |
| Numbers | big, navy or blue, with the TR's unit; size, not colour, carries emphasis |

### The shape library: use it wherever it fits (user, 2026-12-04)

`slide-kit/assets/infographics/` holds textless infographic shapes in our colours: `brand/` (the user's six
reference shapes, recoloured) and `drafts/` (twelve more in the same language). `index.html` there shows them all;
`make.py` builds them. The user's words: *"when i say create the deck using the infographics ... these also need to
be used accordingly where ever it is possible."*

- **On every infographics deck, reach for these shapes first** wherever a slide's content fits one: a sequence of
  3 to 5 steps (`chevron-steps-5`, `wave-pillars-5`, `triangle-row-5`, `tab-badges-4`, `pin-timeline-5`), growth or
  levels (`stair-bars-5`, `pyramid-layers-4`, `progress-tracks-4`), a narrowing (`funnel-4`), parts of a whole
  (`ring-segments-4`, `donut-swirl-2`, `honeycomb-7`, `hub-spokes-6`), a loop (`arrow-cycle-3`, `infinity-loop-2`,
  `triangle-swirl-3`), overlap (`venn-3`), a list (`ribbon-list-4`). §1 still decides: the content's shape picks
  the shape, never the other way round, and the item count must match (no empty step, no squeezed extra one).
- **The words stay DOM text** (the Type row above) laid over or beside the shape, never baked into the SVG. The
  near-white circles hold a step number or an `Ico3D`.
- **Use `brand/` or `drafts/`, never `reference/`** (the supplied colours, kept as evidence only).
- **The lit item turns orange on the slide** (`#FF8A3D`, one at a time, following the lit point, §5); the files
  themselves carry no orange.
- **A colour change goes in `make.py`, then rerun it.** Never hand-edit `brand/` or `drafts/`. A new shape a deck
  needs is added to `make.py` in the same language (rounded solids, white gaps, the five-step ramp) so the next
  deck has it too.
- **Name it in the plan line**, as for any pattern: `shape: drafts/chevron-steps-5`.

## 4. Where the code goes

- **The engine owns every pattern.** The first deck that needs a pattern builds it once as a reusable part in
  `deck-engine/src/engine/infographics/<pattern>.tsx` and registers it in `src/engine/figures.tsx` (`KIT`), so a
  slide uses it from `deck.json` as `{"type": "kit", "name": "ig-<pattern>", "props": {...}}` with the items, icons
  and numbers as props. Never a one-off copy in `custom/`. Engine changes go on a branch; say which decks were
  rebuilt (`deck-engine/CLAUDE.md`, "Engine changes").
- Add the pattern to the registry below with its props, so the next deck reuses it instead of drawing it again.
- Geometry libraries already in the engine may help: `d3` (arcs, pack, scales for sizes in proportion), `gsap`
  (path drawing). Not `@antv/infographic`: it brings its own look and icon set.

### Built patterns (registry)

Every file's header documents its full props. Shared helpers in `infographics/common.tsx`: `useIg(p)` (step, lit from
`litAt`, held), `Node` (icon or mark on a plinth with a tag), `src()` for `img:` props. Icon props are written
`i3d:<name>` in deck.json (the validator checks every `icon` key); a prop may never be named `steps` (the slide's
press count). Split frames list the A frame's parts in `base` and their own in `adds` / per-item `at`.

| Pattern | KIT name | File | Shape · key props | First deck |
|---|---|---|---|---|
| small multiples | `ig-share-multiples` | `share-multiples.tsx` | quantities over time · `charts[{label, icon, curve, gap}]`, legend | S26 T01 |
| timeline | `ig-timeline` | `timeline.tsx` | timeline · `mode: 'spans'` (old / gap / new bars, users row, brackets, `cut`, window) or `'events'` (value line in proportion, threshold band, time ticks, event tiles) | S26 T02, T02-B, T09, T09-B |
| batch wave | `ig-batch-wave` | `batch-wave.tsx` | sequence (original) · servers row, batch bracket, capacity meter, rollback pass, marks | S26 T03, T03-B |
| twin environments | `ig-twin-env` | `twin-env.tsx` | two-way comparison · two env panels, switch medallion, features blue / green / tested / rollback | S26 T07, T07-B |
| railway switch | `ig-rail-switch` | `rail-switch.tsx` | before and after (original) · listener blade re-pointing between two target tracks, ALB / DNS marks, cutover / cached / gradual | S26 T08, T08-B |
| share strips | `ig-share-strips` | `share-strips.tsx` | quantities over stages · stacked 100 % strips, canary slice, gates, flag toggle | S26 T11, T11-B |
| staircase | `ig-staircase` | `staircase.tsx` | sequence with quantities · `form: 'rise'` (proportional steps + landing watcher), `'lines'` (two step lines, breach + rollback), `'descend'` (teardown `treads` into a retired box) | S26 T12, T12-B, T22, T22-B |
| switchboard | `ig-switchboard` | `switchboard.tsx` | parallel items (original) · `toggles`, `app`, `targets`, `store`, `staff`, `stale` | S26 T13, T13-B |
| dashboard | `ig-dashboard` | `dashboard.tsx` | parallel items with quantities · `tiles[{label, icon, kind, mark, threshold, breach}]`, `deployAt` | S26 T15, T15-B |
| chain / road | `ig-chain` | `chain.tsx` | sequence with a return · stages + revision stack + race + manual trigger, or a road of stations with gates (`Road`, `StationTile` exported) | S26 T16, T16-B, T18, T18-B |
| boom barriers | `ig-barriers` | `barriers.tsx` | sequence with gates (original) · the `chain` road with barriers that lift on their checks, pipeline mark, smoke test | S26 T19, T19-B |
| fan-out | `ig-fanout` | `fanout.tsx` | hub and spokes · one source to 2-4 targets, config cards with blurred values, side stores, `startup` | S26 T20, T20-B |
| conveyor | `ig-conveyor` | `conveyor.tsx` | sequence, one object (original) · a tagged crate on a belt through 2-4 stations, registry mark, refused rebuild, previous crate | S26 T21, T21-B |
| three into one (original) | `ig-converge` | `converge.tsx` | three driver cards on an arc streaming into a centre medallion · `items[{label, icon}]`, `centre`, `lockin` (padlock that opens at `openAt`) | S27 T01 |
| trident (original) | `ig-trident` | `trident.tsx` | three into one, column form · `items[{mark, name, text, icon}]` columns dropping into one `gate{label, text, icon}` | S27 T04 |
| price bars | `ig-price-bars` | `price-bars.tsx` | two-way quantity, no numbers · Locked-In / Portable bars, provider marks, exit-price stack, hike + leverage meter, `base` / `adds` | S27 T02, T02-B |
| checklist (original) | `ig-checklist` | `checklist.tsx` | parallel items · a clipboard of `rows[{head, text, icon}]` ticked one per press, `providers` marks unscored | S27 T16 |
| region map | `ig-region-map` | `region-map.tsx` | geography · clay continent (no map lines); `form: 'zones'` (bordered countries, pins, data stop at a border) or `'routes'` (four callouts routed to provider region pins + Route 53 hub) | S27 T03, T15 |
| split streams (original) | `ig-split-streams` | `split-streams.tsx` | two parts of one whole · `brand/donut-swirl-2` workload ring splitting into two `lanes` (one crosses provider marks, one stops at a wall) | S27 T06 |
| bridges (original) | `ig-bridges` | `bridges.tsx` | sequence across two sides · two provider columns joined by numbered bridges (`brand/tab-badges-4` tabs), `broken` bridge with the `unlink` icon | S27 T09 |
| image fan | `ig-fanout` `form: 'columns'` (`image-fan.tsx`) | `image-fan.tsx` | hub and spokes, top-down · one image to 3 platform columns with stores under them, `rider` / `local` (refused) files, settings trays | S27 T07, T07-B |
| fan rows | `ig-fan-rows` | `fan-rows.tsx` | parallel items, each one to many · rows aligned to the points (`rowY`), each a source raking to three generic clouds | S27 T11 |
| code compare (original) | `ig-code-compare` | `code-compare.tsx` | same and different · two HCL cards, differing tokens orange when lit, callouts between, shared workflow strip, wrapper-module lid | S27 T08, T08-B |
| spectrum | `ig-spectrum` | `spectrum.tsx` | quantity on one axis · segmented Low → High bar + four criterion tracks (`drafts/progress-tracks-4`) with a sweeping knob | S27 T10 |
| twin cloud | `ig-twin-cloud` | `twin-cloud.tsx` | two live sides · users → DNS → Provider A / B panels, capacity meters, failure, `brand/infinity-loop-2` sync | S27 T13, T13-B |
| mirror (original) | `ig-mirror` | `mirror.tsx` | two-way comparison on N aspects · two sides mirrored on a spine of aspect tiles, small twin-cloud drawings on top | S27 T14 |
| point forms | `points` slide + `pointsForm` (not a KIT figure) | `point-forms.tsx` | the POINTS COLUMN as an infographic, the figure beside it untouched, for points that are names only · `converge` (causes in a row, wires merging into the last point), `badges` (numbered icon cards, parallel items the title counts), `tiles` (two-column icon tiles under a header band, parallel items); words and icons are the points' own, the lit point's item rings blue | S16 T08 (`converge`), T20 (`tiles`), review 2026-12-08; `badges` was built for T12 and taken off it the same day (the user kept the figure's three cards alone), so no slide uses it yet |
| launch loop (original) | `ig-launch-loop` | `launch-loop.tsx` | done once, then kept · a `start` tile (rocket), `items[0..1]` as stations on one road, the road entering a racetrack loop carrying `items[2..3]` on its straights, a turning `centre` medallion inside | S17 T03 |
| temple (original) | `ig-temple` | `temple.tsx` | pillars under one roof · 3-5 `items` rise as fluted pillars (icon + name on the shaft), `roof` pediment faint until all stand, `base` foundation (`mark` or `icon`) every pillar stands on, dots from its centre to each foot | S17 T08 |
| hub | `ig-hub` | `hub.tsx` | hub and spokes, split frames · up to 3 `items` a side (`left` count) wired into a `centre` medallion, `marks` row under it; `from` + `steps` build one frame's items, earlier ones built, later ones dashed slots | S17 T16, T16-B |
| heat table | `table` + `heat: true` | `src/decks/figures/net/vtable.tsx` | many-way comparison · cell `tone` `best` / `good` / `fair` / `worst`, Best → Worst legend, `compact` | S26 T04 |

## 5. Motion

- One build track (`deck-engine/CLAUDE.md`, "Motion"): one press shows one item (a step, a segment, a satellite).
- On a `points` or `lead` slide, or a full-width infographic carrying the points, the infographic's items ARE the points: set `pointsLoop`, light the item from
  `litAt`, one lit at a time, point 1 holds 3 s (standing correction 20).
- Entrances 520 ms, staggers 130 ms, line draws 860 ms (generate-slides §4b): the explanatory tier, not UI speed.
- Every icon a micro-loop, a road or wire a flow dot (correction 17). Loops on `transform` / `opacity` of an HTML
  element or root `<svg>` only, never a CSS animation inside an svg (low-end PCs). One-shot path draws are fine.
- `?still` shows the final state with nothing moving.

## 6. Check before calling it done

The usual `build`, `check` and `perf`, then on screenshots of every infographic slide (held, and mid-build):

- [ ] the shape matches the content (§1 rule 1), and the plan line says which
- [ ] every word is the TR's; no item, number or label invented
- [ ] sizes in proportion to real numbers, where sizes carry numbers
- [ ] only our palette and our icons; no reference colour, icon or placeholder left
- [ ] every slide whose content fits a shape in `slide-kit/assets/infographics/` (`brand/`, `drafts/`) uses it, its words as DOM text
- [ ] padding at least 20 everywhere; no text outside its box at any step (box-overflow)
- [ ] the lit item and the lit point change together, one at a time
- [ ] the deck's patterns vary (§1 rule 3)
- [ ] `critique-composition` and `visual-hierarchy` read on the screenshot: one clear focal point, balanced
      weight, the eye lands in the order the content is taught

---

## 7. References

**The user's Figma reference files** (read 2026-12-01 with `get_metadata`; layout and sizes only, no colours):

| File | Key / node | What it holds |
|---|---|---|
| Infographic Cards UI Kit | `V0cJplnF3we22vxttvmeO3` / `0:1` | 24 numbered cards in six families of four: number badge over an icon card; "Step 01" tab with a notched card and hexagon; stacked double card with a side step label; big number behind a slanted card; tall card with an ellipse crown; tab-topped card with a divider |
| Inaamjay Infographics | `znmaGHKO7co1xmzGSJugtW` / `0:1` | 15 slides at 1920 x 1080: four values with icon medallions; three-arc layout; four cards with medallion crowns; five-stage roadmap of organic shapes (3 versions); 3, 4 and 5 step layouts (vertical line, four quadrants of a circle, horizontal wave, stacked bars); world map with pins and a legend |
| Free Infographic Slide Templates | `ST5o1Z8bxLR7cz3pkcqDvK` / `1:2` | 20 slides: concentric circles with values; nested circles; proportional circles; funnel of widths; 60 / 40 overlap; rising columns; hub and satellites; four-around-a-centre with icons; circle timeline; time-of-day nodes; horizontal milestones; staircase bars |
| Infographic reference board (earlier) | `r9rC1cjmyfA3wmoibDWJkl` / `3:2` | 21 number-and-caption infographic slides, 22 chart catalogues; grid notes in memory `figma-infographic-reference-board` |

The Figma connector is on the Starter plan with a small call quota: spend calls on `get_metadata`, never on
per-node screenshots.

**Installed skills** (vendored in `.agents/skills`, pinned in `skills-lock.json`, 2026-12-01):

| Skill | Use it for | Ignore |
|---|---|---|
| `diagram-design` | §3 "semantic pattern, then visual type" for choosing; `references/type-*.md` for each type's layout rules; its philosophy (density about 4 / 10, above 9 nodes it is two diagrams, 1-2 focal nodes) | its §0 style-guide gate and onboarding (our tokens are in §3 above; never write a `.diagram-design` marker), its HTML output and its colours |
| `antv-infographic` | the template list as a vocabulary of structures (`list-*`, `sequence-*`, `compare-*`, `hierarchy-*`, `relation-*`, `chart-*`) | its DSL and runtime: nothing is rendered with AntV |
| `svg-animations` | path construction (arcs for ring segments, curves for roads), masks and clip paths, one-shot path draws | any looping CSS or SMIL animation inside an svg (low-end rule wins) |
| `infographic-design` (leoluyi) | its method: plan the graphic, critique the plan, then build; the visual metaphor taken from the subject's own world (TLS → locks and sealed envelopes, CDN → geography, a queue → a physical line); `references/layouts.md` (archetype from the data shape), `bytebytego-style.md` (technical explainers, the genre of this course), `svg-construction.md`, `words.md` (three levels of text) | its own palette, typography and "take an aesthetic risk": our tokens and DM Sans are fixed; its SVG / HTML file output and its `scripts/` (our `check` and `perf` are the checks) |
| `visual-hierarchy` | size, weight, spacing and position deciding what is read first; size steps of at least 1.5x | colour for emphasis beyond the orange lit item |
| `graphic-design` (travisjneuman) | the designer's fundamentals: balance, contrast, emphasis, movement, pattern, rhythm, unity; grids and composition; the language to judge an original design (§1 rule 5) | its palette and type advice (ours is fixed), print and brand sections |
| `canvas-design` (Anthropic) | the method for an original picture: first a one-paragraph visual idea (form, space, composition, the metaphor), then express it; 90% picture, 10% essential text | its PNG / PDF output and bundled fonts: our infographics are live DOM and SVG in the deck |
| `illustration-style` | keeping every original drawing in one visual language (geometric vs organic, flat vs dimensional, detail level), read against our clay 3D style | its character and empty-state sections |
| `critique-composition` | reviewing a rendered infographic slide: balance, whitespace, rhythm, gestalt grouping; run it on the screenshot before calling a slide done | anything about interactive UI |

**Web references** (structure only; found 2026-12-01). Use them when §1 has no pattern for a shape, or to find a
better variant of one. Write the URL in the plan line.

| Source | What it is good for |
|---|---|
| [FT Visual Vocabulary](https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md) ([EU web version](https://data.europa.eu/apps/data-visualisation-guide/visual-vocabulary)) | choosing a chart by what the numbers show: deviation, correlation, ranking, distribution, change over time, magnitude, part-to-whole, spatial, flow |
| [Data Viz Catalogue](https://datavizcatalogue.com) and [Data Viz Project](https://datavizproject.com) | every chart and diagram type, searchable by function and by shape |
| [Infographic taxonomy (D. McCreary)](https://dmccreary.github.io/infographics/chapters/02-infographic-taxonomy-and-classification) | infographic types classified, an education-focused view |
| [Piktochart: types of infographics](https://piktochart.com/blog/types-of-infographics.md) | the common layout formats: process, timeline, map, comparison, list, statistical, hierarchy |
| [ByteByteGo guides](https://bytebytego.com/guides) and [System Design 101](https://github.com/ByteByteGoHq/system-design-101) | technical explainers for cloud and systems topics: the closest genre to this course's content (cloud guides, AWS cheat sheet) |
| [Slidesgo diagram infographics](https://slidesgo.com/diagram-infographics), [Slidesgo cycle diagrams](https://slidesgo.com/theme/cycle-diagrams) | slide-sized cycles, pyramids, funnels, flows |
| [SlideEgg infographics](https://www.slideegg.com/powerpoint/infographics-powerpoint-templates) | pyramids, funnels, timelines in quantity |
| [PresenterMedia infographics](https://www.presentermedia.com/powerpoint-templates/infographics?page=1) | hub-and-spoke and circle-ring diagrams |
| [Kapwing diagram templates](https://www.kapwing.com/templates/infographic/diagram?view=3) | cycles of 3 to 10 segments, percentage charts |
| [Creately infographics](https://creately.com/diagram-community/popular/t/infographics) | templates sorted by purpose: statistical, timeline, process, comparison |
| [Design Shack: Figma charts and infographics](https://designshack.net/articles/inspiration/figma-charts/), [Speckyboy free infographic templates](https://speckyboy.com/free-infographic-templates/) | more Figma kits (Infograf elements kit, data-viz graphs and charts kit) to read with `get_metadata` |

Considered and not installed (2026-12-01): `k-dense-ai infographics` (raster images from a paid image model over
the network: our decks are offline vector), `visual-explainer`, `baoyu-diagram` (their own HTML / SVG pipelines and
themes, overlapping `diagram-design`), `data-storytelling` (business reports), `diagramming-processes` (needs a
technical-writing skill this repo does not have).
