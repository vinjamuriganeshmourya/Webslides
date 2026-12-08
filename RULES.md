<!-- cSpell:ignore NxtWave deployement colour behaviour -->
# RULES

Every standing rule in this repo, in one list. **This file is an index**: each
rule names the file that holds its full text, so there is exactly one copy of
each rule and no chance of the two drifting apart. Read the source file before
relying on a one-line summary.

Rules are added **only with the user's confirmation** — see
[How a rule gets added](#how-a-rule-gets-added) at the bottom.

---

## A new rule never re-opens a delivered deck

**Every session already delivered is frozen.** A rule added here applies to the
deck being planned and the deck being built. It is **not** a mandate to go back
and correct a session that has shipped.

This overrides content rule 9 ("when content changes, chase the dependents"),
which is about dependents *inside* the deck you are working on, not about
earlier sessions.

Several rules in this file quote a shipped deck as the evidence for why they
exist, and quoting a defect is the whole point of that citation. **Those quotes
are evidence, never a work list.** If a delivered deck breaks a rule written
after it shipped, that is expected and correct: the rule exists because the deck
taught us it was needed.

A frozen deck is re-opened only when the user asks for that deck by name.

---

## Hard content rules

Full text: [`.claude/skills/slide-content-rules/SKILL.md`](.claude/skills/slide-content-rules/SKILL.md).
Claude Code loads this skill automatically whenever slide copy is written or
reviewed. These are hard rules, not preferences; each exists because a deck
shipped with that exact mistake.

| # | Rule |
|---|---|
| 1 | Never use a spaced em dash |
| 2 | Never call the audience a stranger |
| 3 | One panel per terminal, with the folder path shown |
| 4 | Name a later problem, never open it |
| 5 | One idea per slide, one item per slide in a list of items |
| 6 | Text and its supporting visual reveal in parallel |
| 7 | Deck chrome is grey, and never doubles the session name |
| 8 | Illustrations depict the slide's own concept, not the topic |
| 9 | When content changes, chase the dependents |
| 10 | Verify by rendering, never by reading |
| 11 | Screenshots are cropped to the point, output highlighted |
| 12 | A technology named on a slide carries its logo (PNG); a wordmark logo takes no duplicate label (rule 52) |
| 12b | Slide copy is professional and plain: no casual asides, no long words, no session numbers |
| 13 | Every asset lives in the central library first |
| 14 | An approved slide type or transition goes into the kit and the registry |
| 15 | A backslash in a JSX attribute is literal, so write one |
| 16 | A question slide carries the question and nothing else |
| 17 | Screenshot every custom figure and look at it |
| 18 | Every deck carries a quiz frame, and a lone one sits before the takeaways |
| 19 | The concept and its sub-concept are pinned to the top of every slide |
| 20 | Key Takeaways restates the agenda concepts, verbatim |
| 21 | The welcome line is written once |
| 22 | Rendered copy never names a slide's position |
| 23 | Every concept opens on a need and closes on proof, and the deck is one chain |
| 24 | Nothing appears before it is introduced, and an introduction says why here |
| 25 | Nothing arrives assembled: one new element per slide |
| 26 | Plain English: write literally, never figuratively |
| 27 | An illustration is researched before it is drawn, and the source says why that form |
| 28 | The quiz frame says "Quiz Time!" and nothing else, so it cannot preview the answers |
| 29 | No company-presentation voice: a title is the topic, a line is the fact |
| 30 | Every process is shown with a real screenshot |
| 31 | Every code panel says where the code lives or runs: the language in a playground course, the file path or UI location in a project course |
| 32 | The slide is laid out in zones: header, Space-1, Space-2, Space-3 |
| 33 | The header: no tick before the kicker; the kicker 22px Title Case navy; one gradient divider between kicker and title, ALWAYS (never removed, whatever a review says), no edge bars |
| 34 | Typefaces: the updated template's sheet. Sora SemiBold for session and section titles and hero words, DM Sans SemiBold for headings, DM Sans Medium for kicker and body, Fira Code for code, Ubuntu Mono for code-window title bars; two weights only |
| 35 | A heading never wraps: shorten the words, never shrink the font or widen the box |
| 36 | No punctuation mark (full stop, comma, semicolon, colon, exclamation) at the end of any line, label, chip or heading; questions keep `?`, inner punctuation stays; two sentences on one line go onto two lines |
| 37 | Template colours only: never a colour from the reference deck. The recap header is brand, like every other header (the kit's `RecapSlide` since 2026-10-14). Headings and body are the template's navy on light slides |
| 38 | One alignment per slide: the lead, the text, the code boxes and their captions share it. Left for text, lists and code; centred, first line included, for a diagram or a single statement |
| 39 | The agenda mark says `Agenda`, large, over the session name, small; a long name shrinks to fit and is never clipped or truncated. The points sit on the arc, the group centred on the mark's centre line (y 366) with equal gaps, extending past the ring equally when there are many, never under the speaker box, never off the slide |
| 40 | Code never shows a ligature: `==`, `===`, `>=`, `<=`, `!=` are separate characters. Ligatures are off on every code surface in the kit's `index.css`; never fixed slide by slide |
| 41 | The kit's `FeedbackSlide` is version 0 and retired since 2026-10-30: a deck closes on Next Session, Thank You, All the Best with NO feedback slide until the user specifies the version 1 slide. Never add one unasked. Delivered decks keep theirs |
| 42 | An arrow, cursor or connector never overlaps a box at any build step or state; its ends stay attached to the right boxes. Fixed in the component. `overlap-check.mjs` on the built file |
| 43 | A highlight (glow, ring, tint, outline) matches the exact bounds of the element it highlights, never the width of its parent or container. `overlap-check.mjs` on the built file |
| 44 | The agenda is static, exactly like Python session 19's: no step-through, no active or selected point, no highlight box or circle, no Next or Replay buttons; it advances with the deck's navigation only |
| 45 | Arrow heads stay small and proportionate to the line (about 9px on a 2.5 to 3px connector), sized in absolute units, fixed in the arrow component |
| 46 | A connector line meets its arrow head on the head's own axis: its last stretch is straight along the head's centre line; the head never moves to fix it. The line ends exactly at the centre of the head's base: no gap, no overlap (butt cap at the base) |
| 47 | No label, annotation or callout overlaps a code box or any other element at any step; when space is tight, change the layout, never let them overlap. `overlap-check.mjs` on the built file |
| 48 | Every slide sits on one of the kit's three grounds (paper, closing gradient, welcome mesh); a slide never paints its own wash, blur, orb or background; the hero frames put the white mark on stage and the words in a glass pill |
| 49 | No underlines anywhere: no underlined text, phrase, heading or link. Emphasis is colour and weight. The kicker's gradient divider is template, not an underline, and always stays |
| 50 | The footer NxtWave mark is half size: 18px tall (`h-[18px]`, was 36px `h-9`) on every slide of every deck; still present, still bottom-right, still white on a dark ground |
| 51 | A highlight on a screenshot is orange (`colors.accent`), never red: the ring the deck draws and any red frame baked into the capture itself (buttons, checked boxes, selected rows, progress bars, a drawn box). Red that carries data stays |
| 52 | A logo that already carries the product name (aws, Azure, Google Cloud wordmarks) gets no text label beside it, table column heads included: `AWS VPC` beside the aws mark is `VPC` |
| 53 | Sensitive data in a screenshot is blurred in the PNG (emails, passwords, IPs, account IDs, keys, resource IDs, any identifying or credential data); originals kept in `workflow/captures/`; names, states and private teaching CIDRs stay readable |
| 54 | A real product or service in a figure uses its official mark (AWS Architecture Icons; vendor brand kit), never a generic glyph; Load Balancer = Elastic Load Balancing, ALB = Application Load Balancer, NLB = Network Load Balancer; one icon size and style per slide |
| 55 | Blue is the only text-highlight colour; status colours stay on status marks, not on emphasised words |
| 56 | Every word of a chip, tag or figure label is capitalised, short words included ("Anyone Off The Street"); sentences keep sentence case, titles keep the TR heading; check-deck strict on chips |
| 57 | A chip or tag stays inside its card: wrap within the card (hyphenated words whole) or grow the card, never nowrap past an edge; check-deck "chip inside its card" |
| 58 | People: no duplicate renders on a slide, adult for adult roles, users are a boy/person with a laptop, people face the main visual, acting characters from Character Lab in realistic scenes |
| 59 | No grid/map-line backgrounds behind figures, no spinning charts; motion of real objects is physical (turning clock hands, damped balance) |
| 60 | No highlighted table rows or cells unless the user asks for that table (narrows R8.3) |
| 61 | The Next Session slide (`S-NEXT`, `meta.next`) names the next theory session, never a practical or lab session; ask if unknown |

## Process rules

| Rule | Full text |
|---|---|
| Pull main, branch from it, work there. Never edit on main | [`.claude/skills/branch-from-main/SKILL.md`](.claude/skills/branch-from-main/SKILL.md) |
| A kit change reaches every session on the next sync, so it is always a PR | same, section 4, and [`generate-slides/SKILL.md`](.claude/skills/generate-slides/SKILL.md) section 6 |
| No deck generation before the slide-wise plan is signed off | [`slide-kit/workflow/SLIDE_WORKFLOW.md`](slide-kit/workflow/SLIDE_WORKFLOW.md) |
| A plan lives at `<course>/session_plans/<session_name>/plan.md`, and nowhere else | [`CLAUDE.md`](CLAUDE.md) |
| "Generate slides" runs the full procedure without the user restating it | [`.claude/skills/generate-slides/SKILL.md`](.claude/skills/generate-slides/SKILL.md) |
| The verification sweep is four harnesses, `align-check.mjs` included | same, section 7 |
| Every quiz slide is a replica of slide 25 of `Reference ppt's/virtualization-and-hypervisors 2.html`, with a running timer where its yellow dot stood (user, 2026-10-22) | same, section 2c |
| Every Key Takeaways slide is built to the reference in `slidestraining/Untitled` (reference only, never modified); assets are copied into the session (user, 2026-10-22) | same, section 2c |
| The bar at the foot of every slide is one equal-width segment per agenda point from the section breakers, no progress fill, 4px, a hover preview of the breaker slide, click to that breaker (user, 2026-10-22, revised 2026-10-23) | same, section 2c |
| An arrow that points at a label is computed from the label's fixed width and centre line, never placed by eye (user, 2026-10-22) | same, section 2c |
| `mixed-align-check.mjs` runs on every deck before delivery: no slide holds a left block and a centred block together | same, section 7, and content rule 38 |
| Re-run `video-safe` and `qa` as a pair: they pull in opposite directions | same, section 7 |
| Durable feedback is offered to a named file before it is applied | same, section 8 |
| Compose kit components; never hand-roll layout, spacing or colour | same, section 2 |
| Colours come from `src/design/tokens.ts`; no hex literals in a deck | same, section 2 |
| A new component is justified only by an argument no existing figure makes | same, section 6 |
| Anything reusable built for a session is copied back into the kit, not left in it | same, section 6 |
| A new slide type, figure or transition is committed to the kit and raised as a PR | same, section 6, and [`slide-kit/slide-types/README.md`](slide-kit/slide-types/README.md) |
| `sampleDeck.tsx` renders EVERY type exported from `src/slides/index.ts` | [`slide-kit/slide-types/README.md`](slide-kit/slide-types/README.md) |
| A session-owned figure is imported by path, never re-exported from the kit-owned `@/ui` barrel | [`slide-kit/slide-template/KIT.md`](slide-kit/slide-template/KIT.md) |
| Motion runs at the explanatory tier, roughly double the `animate` skill's UI numbers | [`.claude/skills/generate-slides/SKILL.md`](.claude/skills/generate-slides/SKILL.md), section 4b |
| A pedagogy-team lesson plan is a WORKING DECK: render every card its presenter walks (`.slide, .pcard`, checked against its own counter) and match them, never rebuild from its markup | [`.claude/skills/generate-slides/SKILL.md`](.claude/skills/generate-slides/SKILL.md), section 6b |
| No text runs out of its box (card, panel, option, pill, phone row) at any build step, and none is clipped or truncated to fit; `box-overflow-check.mjs` must print NO OVERFLOW | [`.claude/skills/generate-slides/SKILL.md`](.claude/skills/generate-slides/SKILL.md), section 7 |
| Every deck applies the standing corrections 1-15 unasked; 15 (Session 10): animated table icons, 4K-crisp 3D analogies, no overlaps, TR screenshots never cropped; 13-14 (Session 9): loops and micro-animations on every visual, icons over text, text-free real-time 3D analogies built on `@/engine/three-stage`, Character Lab people with facial expressions via `castSprite`, loops restarting within 0.3 s, equal padding, straight arrows, overshoot-free clamped sliders | [`.claude/skills/generate-slides/SKILL.md`](.claude/skills/generate-slides/SKILL.md), "Standing corrections" 13-15; cloud course R10-R12 |
| Standing correction 16 (Session 9 round 4): a single-word tag under every untagged icon in a technical visual, sequential orange highlights loop and never stop on the last item, screenshot rings only where the TR caption points, deletions in a correction list applied last | [`.claude/skills/generate-slides/SKILL.md`](.claude/skills/generate-slides/SKILL.md), "Standing corrections" 16; cloud course R13 |
| Standing correction 17 (Session 13 visual standard, 2026-11-16): glossy 3D icons from `@/engine/icons3d` on white plinth tiles, at least 20 px equal padding inside every stage and card, orthogonal elbow connectors computed from the boxes, micro-animations and flow dots on every visual, no plain word-in-a-box visuals | [`.claude/skills/generate-slides/SKILL.md`](.claude/skills/generate-slides/SKILL.md), "Standing corrections" 17; cloud course R14 |
| Standing correction 18 (Session 22 review, 2026-11-24): people using a prop: laptop on the desk top with hands on the keys, hands in front of a held plan or phone, a worker's brick in the hand, rig posed side-on with forearms drawn over the prop; split frames of one TR slide keep one `pointsW` | [`.claude/skills/generate-slides/SKILL.md`](.claude/skills/generate-slides/SKILL.md), "Standing corrections" 18; cloud course R15 |
| Standing correction 19 (Session 24 review, 2026-11-30): the note box under a slide is blue in one colour family (`tone: 'info'`, `bg: 'blue'`: background, border, glow, side bar); an orange note changes all four together | [`.claude/skills/generate-slides/SKILL.md`](.claude/skills/generate-slides/SKILL.md), "Standing corrections" 19; cloud course R16 |
| Standing correction 20 (Session 24 review, 2026-12-01): one point lit at a time, its own figure element lit with it and unlit as it moves on (`pointsLoop` + `litAt`, never two points on one `at` where the figure highlights in turn); point 1 holds 3 s when the slide opens (engine `FIRST_HOLD_S`). Amended 2026-12-07 (Session 27): only on slides where each point is its own part of the picture; elsewhere `litSync: false` | [`.claude/skills/generate-slides/SKILL.md`](.claude/skills/generate-slides/SKILL.md), "Standing corrections" 20; cloud course R17 |
| Every deck applies the carry-forward standard: `Group`/`Focus` clusters, `Code.tsx` blanks, cross-fading captions, centred options, one code size, ease-in on every appearance, path-drawn arrows, lab characters, phones at 1 : 2.06, the full gate | [`.claude/skills/generate-slides/SKILL.md`](.claude/skills/generate-slides/SKILL.md), section 2b |
| Every deck carries the presenter player whose changes stay in the shared file: edits saved to `src/decks/slideEdits.ts` under dev, the built HTML saving into itself in Chrome and Edge, edits keyed by their words, Ctrl+Z/Ctrl+Y; checked (`src/deck/fileSave.ts`) before the first edit of ANY pass on a deck, and ported if missing | [`.claude/skills/generate-slides/SKILL.md`](.claude/skills/generate-slides/SKILL.md), section 2d |
| Every deck navigates three ways: keyboard, two-finger trackpad swipe, touch swipe. One gesture, one slide, never over an on-slide control. The kit's `useGestureNav` does it (in the kit since 2026-10-14); `gesture-check.mjs` proves it on the built file | same, sections 2 and 7, and the kit's [`src/deck/useGestureNav.ts`](slide-kit/slide-template/src/deck/useGestureNav.ts) |
| Iterate with a one-slide screenshot; run the three harnesses once, before committing | same, section 6c |
| Check every build at step 0, mid-run AND fully revealed | same, section 6c |
| A correction on one slide is a correction on every slide of that shape: grep the construct, fix the class | same, section 6d |
| One deck, one worker. Never split a deck across agents by slide range | same, section 6e |
| Vendored skills live in `.agents/skills` and are never edited in place | same, section 4b |
| `.claude/skills/prog-lesson-plan` is vendored verbatim and never edited in place | [`CLAUDE.md`](CLAUDE.md) |
| Follow the reference deck's placement, highlighting and chrome | [`python-course/SKILL.md`](python/workflow/skills/python-course/SKILL.md) R5c |
| On-slide controls are centred, named from the analogy, and never overlap the footer or the mark | same, R5c |
| Nothing on a frame advances its own state on a timer; a press is the only thing that changes it | same, R5c |
| A flow beat is real interfaces, not text cards; code labels sit on the lines they name | same, R5c |
| Kit changes propagate by running `sync-kit.mjs`, never automatically | [`slide-kit/slide-template/KIT.md`](slide-kit/slide-template/KIT.md) |
| `slideCount` in `deck.config.json` stays current, or sweeps skip the tail | same |
| Every deck's slide menu ("Jump to a slide") carries the Auto-play On/Off option: On when the deck first loads, kept per deck across slides and reloads, immediate on the current slide, no setting on a slide with the menu closed; which slides auto-play is decided per deck, never copied from another | [`slide-kit/workflow/SLIDE_WORKFLOW.md`](slide-kit/workflow/SLIDE_WORKFLOW.md) Stage 5 |

## Where things live

| Rule | Full text |
|---|---|
| Assets are fetched into `slide-kit/assets/` first, then copied into a session | [`slide-kit/assets/README.md`](slide-kit/assets/README.md) |
| Approved slide types, figures and transitions are registered | [`slide-kit/slide-types/README.md`](slide-kit/slide-types/README.md) |
| A course is a root-level folder; nothing in `slide-kit/` names a course | [`CLAUDE.md`](CLAUDE.md) |
| Every NEW deck project (the whole folder, not only the built file) is created outside this repo at `/home/nxtwave/Desktop/webslides/Outputdecks/<course>/<session>/`; plans, skills, reviews and captures stay under `Outputs/<course>/` (user, 2026-11-13) | [`CLAUDE.md`](CLAUDE.md), "Where a NEW deck project goes" |
| `.gitignore` patterns stay `**/`-prefixed or unanchored, never path-anchored | same |
| Generators are tracked, artefacts are not — except the built `dist-single/*.html` decks | same |
| The single-file build does not minify CSS: esbuild's minifier emits an invalid `@media(hover:hover)and(...)` | [`vite.singlefile.config.ts`](slide-kit/slide-template/vite.singlefile.config.ts) |

## Writing rules

Full text: [`slide-kit/workflow/TEXT_GUIDELINES.md`](slide-kit/workflow/TEXT_GUIDELINES.md),
[`PEDAGOGY_GUIDELINES.md`](slide-kit/workflow/PEDAGOGY_GUIDELINES.md),
[`STYLE_GUIDE.md`](slide-kit/workflow/STYLE_GUIDE.md).

These are guidelines rather than hard rules: they say how a line should read,
how a concept is taught across consecutive slides, and which slide type and
colour suit which content. Where a guideline and a hard rule disagree, the hard
rule wins.

Some of them are hard rules, not guidelines. The narrative-flow rule is the
largest of these, and it is duplicated as content rule 23 so it loads on every
turn that writes slide copy:

| Rule | Full text |
|---|---|
| Every concept opens on a felt need and closes on something observable. This never varies | [`PEDAGOGY_GUIDELINES.md`](slide-kit/workflow/PEDAGOGY_GUIDELINES.md) section 2, and [`slide-content-rules`](.claude/skills/slide-content-rules/SKILL.md) rule 23 |
| The middle varies: STAR for a mechanism (default), 4MAT for a definition, SCQA for a choice, Merrill for a skill | same, "Choosing the middle". One framework per concept, named in the plan |
| Two opening slides in every framework: the routine running, then the point it breaks | same. One means the cost beat is missing, which is this rule's known failure mode |
| A framework is never an escape hatch from the opening: 4MAT's Why is STAR's Situation | same |
| A fifth framework may be added, but it is registered before it is used and never picked mid-generation | same, "The set is open, and admission has a price". Five conditions, and the user's confirmation |
| A new framework replaces the middle only. It never touches the opening or the close | same |
| A STAR Task slide carries the capability in plain words and no syntax | same, "Task carries no syntax" |
| Concept N's close is concept N+1's opening, and the divider inherits it | same, "The deck is one chain" |
| Four or five content slides is the floor for a concept, not the target | same, and [`SLIDE_WORKFLOW.md`](slide-kit/workflow/SLIDE_WORKFLOW.md) stage 2 |
| Decks are written for absolute beginners: explained once, used often, never re-explained | [`PEDAGOGY_GUIDELINES.md`](slide-kit/workflow/PEDAGOGY_GUIDELINES.md) section 2b, and rule 24 |
| A concept's Situation must be writable from already-introduced terms only, which is what fixes its placement | same, "The placement test" |
| Every plan carries a term ledger, checked at the sign-off gate | same, "The term ledger", and `SLIDE_WORKFLOW.md` stage 2 |
| One new named term per slide, plain-words gloss before the formal name, no unexpanded acronym | same, "Register" |
| An artefact with parts is never shown assembled first: one element per slide, then whole | [`PEDAGOGY_GUIDELINES.md`](slide-kit/workflow/PEDAGOGY_GUIDELINES.md) section 3, and rule 25 |
| Every word on a slide means what it says: no idiom, no phrasal verb, no metaphor | [`TEXT_GUIDELINES.md`](slide-kit/workflow/TEXT_GUIDELINES.md) section 3d, and rule 26 |
| Literal outranks short: `under the hood` is Anglo-Saxon and still banned | same, "The axis that matters" |
| No Latin abbreviation on a slide: `e.g.`, `i.e.`, `etc.`, `via`, `vs.`, `per` | same |
| 20 words and two commas is the hard cap for a rendered string | same, "The measured ceiling" |
| Active voice, at most two stacked nouns, never a double negative | same, "The four remaining hazards" |
| Every surface in a figure is lit from the top-left: highlight, ramp, colour-tinted shadow, two hairlines | [`STYLE_GUIDE.md`](slide-kit/workflow/STYLE_GUIDE.md), section 9 |
| Agenda items are content words only: no articles, no helping verbs, and the dividers and recap read from the same array | [`TEXT_GUIDELINES.md`](slide-kit/workflow/TEXT_GUIDELINES.md), section 4a |
| No slide copy opens on `The`: leads, bullets, callouts, captions and titles all drop the leading article | [`TEXT_GUIDELINES.md`](slide-kit/workflow/TEXT_GUIDELINES.md), section 4a-bis |
| One line on a slide is one sentence: two clauses about the same thing are joined with a comma, never split with a full stop | [`TEXT_GUIDELINES.md`](slide-kit/workflow/TEXT_GUIDELINES.md), section 4b |
| The lead is drawn in the content well by `SlideLead`, never inside `SlideHeader` | [`slide-kit/slide-types/README.md`](slide-kit/slide-types/README.md) |

## Session-specific rules

A rule that applies to one deck only lives with that deck, not here:

- `<course>/workflow/skills/<session>/SKILL.md` — decisions and the running
  feedback log for that session
- `<session>/CLAUDE.md` — that deck's own working notes

---

## How a rule gets added

**Rules are written down with the user's confirmation, never silently.**

1. The user gives feedback, or states a rule outright.
2. Judge whether it is durable. The test: *would this have changed what I did,
   on a different deck, next month?* A typo, a wrong number or "move this box
   left" is not a rule.
3. **Ask, naming the destination file** — not "shall I save this?" but "shall I
   add this to `slide-content-rules/SKILL.md` as rule 15?"
4. On yes: write it in the source file, **with its reason**. Every hard rule
   here names the deck that shipped wrong because of it; a rule without its
   reason gets argued away by the next person.
5. Add a row to this index.
6. Then apply it to the work in hand.

When the same correction arrives twice, stop asking and propose the exact
wording instead.
