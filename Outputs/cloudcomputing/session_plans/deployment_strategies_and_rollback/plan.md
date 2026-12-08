# Deployment Strategies & Rollback · slide-wise plan

STATUS: signed off by the user, 2026-12-02 ("Sign off, build it"); question 2: closing quiz only (S-QUIZ before the
takeaways, 53 frames); question 3: green → gold → orange → red heat tints. Infographics ON for this deck (user,
2026-12-02: "use infographics"), so every content frame carries an `Infographic:` line.

- **Session:** cloud computing session 26. Deck project at
  `/home/nxtwave/Desktop/webslides/Outputdecks/cloudcomputing/deployment_strategies_and_rollback/` (the whole project
  outside the repo, rule of 2026-11-13; this plan stays here). Built with `deck-engine/`
  (`node deck.mjs build|check|perf /home/nxtwave/Desktop/webslides/Outputdecks/cloudcomputing/deployment_strategies_and_rollback`).
  Dev port 5296. The `Deployment Strategies & Rollback` row of `Outputdecks/cloudcomputing/course.json` gets its
  folder; nothing committed or pushed there.
- **Series match:** Sessions 14-24: `deck.json` + `custom/*.tsx` merged in `custom/index.tsx` + `images/`. Same
  opening and closing frames, breaker, points / lead / table / analogy layouts, glossy 3D icons on white plinth tiles
  (`@/engine/icons3d` + `@/engine/figkit`), 3D analogies on `@/engine/three-stage` with Character Lab people.
- **Source:** `Reference ppt's/26. Deployment Strategies & Rollback.pdf`, extracted to `tr.txt` beside this plan.
  **TR numbering as printed:** 1-3, 7-9, 11-13, 4, 15-16, 18-22 (no 5, 6, 10, 14, 17: only the numbers are missing,
  no content). **TR slide 4 (the trade-off table) is printed inside Section 3, after Feature Flags**, and is kept
  there (see "Narrative"). No screenshots in the TR (`pdfimages` lists none): the ALB listener, CodeDeploy and
  CodePipeline screens the speaker notes point to are not drawn as consoles; the figures draw the mechanism. No
  practical in this TR. Recap = Session 25 Advanced IaC & Governance (not built; recap from the TR's own lines).
  Next Session = `Multi-Cloud Deployment` (the TR's Upcoming Session, rule 61).
- **Official marks (rule 54), each in the white tile.** Already in `slide-kit/assets/`: Elastic Load Balancing,
  Application Load Balancer, Route 53, CloudWatch (+ alarm), CodeDeploy, CodePipeline, Elastic Beanstalk, ECS, ECR,
  Systems Manager (+ Parameter Store), Secrets Manager, S3, CloudFormation, Terraform. **To fetch:** AWS AppConfig
  (official Architecture Icons package, into `aws/service/appconfig.svg`).

## Mistakes from Sessions 13-24, built out from the first draft

Generate-slides standing corrections 1-20, content rules 53-61 and cloud course R1-R17 all hold: glossy 3D icons and
official marks on white plinths, >= 20 px equal padding; a point's icon is the figure's icon for the same thing; one
lit point at a time, the figure's lit element from `litAt`, `pointsLoop` 4 s, point 1 holds 3 s (correction 20,
never two points on one `at`); note boxes all blue (correction 19); orthogonal elbow wires from box constants; refused
paths dashed with an orange stop; splits at the TR's bullet boundaries with one `pointsW` on every split; no table
highlights except the heat strip the TR asks for on T04; loops on the compositor only, `castSprite` people, `perf`
0 FAIL, Firefox PASS; hands in front of the props people hold (correction 18).

## Text policy (binding, same as Sessions 14-24)

1. Kicker = the TR `Heading`, title = the TR `Subheading`, in the TR's own case. The TR `Content` paragraph is the
   `lead`; bullets are points; tables are tables.
2. Allowed edits are punctuation, letter case and layout only. A spaced em dash becomes a colon; the sentences of a
   lead go on their own lines; the TR's stray final full stops are dropped (rule 36: TR 2 bullet 2, TR 8 bullet 4,
   TR 9 bullet 1, TR 12 bullet 4, three table cells); table cells start with a capital (R8.4); `app:2.4.0` is a code
   span. Every word stays.
3. Too long → split at the TR's own bullet boundary into a second frame with the same kicker and title. Two bullets
   that run to three lines are split at the TR's own semicolon into two points, **each its own step** (TR 8 bullet
   3, TR 12 bullet 3). If a lead runs past three lines beside its points at build, it moves to a lead frame of its
   own (Session 24 T06 rule) and the plan is updated.
4. Speaker Notes → `notes`, verbatim, on every frame of a split. Visual Guidance → the figure spec. Analogy → its own
   analogy slide, the TR sentence in `notes`.
5. Figure tags are one-word Title Case TR words or product names (correction 16). Values drawn are the TR's only
   (`app:2.4.0`, `0.3%`, `5%`, `9%`, `0 / 2 / 2.5 / 3 min`, `5% / 25% / 50% / 100%`). No invented feature names,
   hostnames, keys or version numbers: such slots are icons or blurred pills.
6. Recap, agenda and takeaways carry the five titles only (R5); breakers the title only; sub-lines in `notes`. The
   TR's agenda puts "trade-offs" under item 3 and ends item 1 on a semicolon, while its section headers and Key
   Takeaways put "trade-offs" under item 1; the titles are the same either way, so only the notes differ (each frame
   keeps its own TR lines).

## Infographics (this deck only, `.claude/skills/infographics/SKILL.md`)

Layouts stay as they are (points left / figure right, lead, table, analogy, closing frames). What changes is the
figure: every content figure is drawn in the shape of its content, never a row of plain boxes. Each pattern is built
ONCE in `deck-engine/src/engine/infographics/<pattern>.tsx`, registered in `KIT` as `ig-<pattern>`, used from
`deck.json` as `{"type": "kit", "name": "ig-<pattern>", "props": {...}}`, and added to the skill's registry. This is
the first deck with infographics, so the registry starts here (13 patterns, below). Engine work on a branch;
other decks are not rebuilt.

| Pattern (`ig-`) | Shape | Slides | What it is |
|---|---|---|---|
| `share-multiples` | quantities over time | T01 | four small stacked-area charts, old (grey) vs new (blue) traffic share over time, one curve shape each |
| `timeline` | timeline | T02, T09 | a time axis carrying spans (old bar, gap, new bar) or event nodes, with an optional value line and a threshold band in proportion |
| `batch-wave` | sequence (original) | T03 | a row of server plinths that turn grey → blue a batch at a time, a wave front moving right, a live-capacity meter beside |
| `twin-env` | two-way comparison | T07 | two environment panels side by side joined by a switch medallion, traffic riding into the live one |
| `rail-switch` | before and after (original) | T08 | the listener drawn as railway points: one track in, two target-group tracks out, the blade re-points from Blue to Green |
| `share-strips` | quantities over stages | T11 | four 100% stacked strips (old / new share), stage by stage, the canary slice in its own tint, a gate between stages |
| `staircase` | sequence with quantities | T12, T12-B, T22 | proportional steps (rising: 5 → 25 → 50 → 100; or descending teardown), a landing marker on each step |
| `switchboard` | parallel items (original) | T13 | an electrical panel of four toggles over an application box, each toggle a feature icon, on / off states |
| heat table (engine `table` tone scale) | many-way comparison | T04 | the TR table with every cell tinted best → worst per column, a small legend |
| `dashboard` | parallel items with quantities | T15 | four monitor tiles, each a sparkline with a red threshold line; the breaching tile lights |
| `chain` | sequence with a return | T16, T18 | stages joined by chevron wires; `T16` closes with a return wire back to a previous revision; `T18` is a road with a gate icon between stations |
| `barriers` | sequence with gates (original) | T19 | a close-up of the pipeline: two boom barriers before Staging and before Production, each lifting only on its check |
| `fanout` | hub and spokes | T20 | one artifact fanning out to three environments, each pulling its own config card from a store tile at the side |
| `conveyor` | sequence, one object (original) | T21 | one sealed crate with one immutable tag riding through Dev, Staging, Production unchanged |

Pattern variety: no two consecutive content slides share a pattern except where the TR continues one process
(T12 → T12-B, the same staircase; T18 → T19, the same pipeline zoomed into its gates).

## Narrative and pedagogy

The TR's order is the deck's order, including TR slide 4 at the end of Section 3: the trade-off table compares all
four strategies on "metrics and gating", which only arrives with canary in Section 3, so the TR's position keeps the
term ledger whole; the Section 1 title still names the strategies, and the agenda notes keep the TR's wording.

- **Section 1, SCQA.** Situation: a new version has to replace the old one. Complication: releasing it risks breaking
  every user at once. Question: how much risk, cost and downtime does a release accept? Answer: four strategies
  (T01), then the two that touch the running fleet: recreate (T02) and rolling (T03).
- **Section 2, STAR.** Situation: rolling still mixes old and new code mid-rollout. Task: remove the mix. Action: two
  identical environments and one re-point of the listener (T07, T08). Result: a bad green release traced and rolled
  back in a minute (T09, the proof).
- **Section 3, 4MAT.** Why: blue-green sends a bad release to every user at once (T11). What: progressive delivery,
  canary and feature flags (T11). How: phased traffic shift, CodeDeploy canary and linear configs, AppConfig flags
  (T12, T13). What if: the four strategies weighed on risk, cost, complexity and rollback speed (T04).
- **Section 4, SCQA.** Situation: the deploy step reports success. Complication: the release fails minutes later.
  Question: how is that caught, and fixed, without waiting for a person? Answer: live signals (T15), and the alarm
  that fires the rollback (T16).
- **Section 5, Merrill.** Problem: software has to reach live users safely and leave cleanly. Activation: the
  pipeline of environments (T18). Demonstration: promotion gates, per-environment config, one versioned artifact
  (T19, T20, T21). Application: retiring an environment with the same destroy workflow as IaC (T22, recalling
  Session 24).

Term ledger, in order of arrival: release, version, deployment strategy, downtime, recreate, rolling, blue-green,
canary, traffic slice (T01) → instance, rollback, maintenance window (T02) → batch, capacity, AWS Elastic Beanstalk,
ECS, rolling update (T03) → production environment, live traffic, rollback target (T07) → listener, target group, AWS
ALB, Route 53, weighted DNS, cutover, cached record (T08) → baseline error rate, alarm, threshold, operator (T09) →
progressive delivery, gradual traffic shift, metrics-based promotion, feature flag (T11) → phase, CloudWatch,
latency, CodeDeploy canary and linear configs, automatic rollback (T12) → toggle, AWS AppConfig, stale flag (T13) →
risk, cost, complexity, rollback speed (T04) → 5xx, health check, business metric (T15) → known-good revision, manual
trigger (T16) → development, staging, promotion, approval, decommissioning (T18) → automated tests, manual approval
gate, CodePipeline approval action, smoke tests (T19) → configuration, Parameter Store, Secrets Manager, environment
variables (T20) → artifact, immutable image tag, Amazon ECR (T21) → Terraform destroy, CloudFormation stack deletion,
routing (T22). Three words arrive before their own slide in the TR's own text and are kept where the TR puts them:
`environment` (T01), `health checks` and `promotion` (T08); `feature flags` is named in T11 and explained in T13.

Analogies (7), each two real-time 3D scenes with no text (R3, R10): a shop closed for renovation (T02), an office
replacing computers one group at a time (T03), two identical classrooms (T07), a restaurant's new dish served to a few
customers (T12), an electrical panel of room switches (T13), a security team watching CCTV (T15), a product passing
quality checks before the stores (T19).

## Coverage check (every TR item → slide)

| TR | item | slide(s) |
|---|---|---|
| Recap / Agenda | 5 titles each (sub-lines in notes, R5) | S-RECAP, S-AGENDA, D1-D5 |
| 1 | Content; 4 bullets; guidance; notes | T01 |
| 2 | Content; 4 bullets; analogy; guidance; notes | T02 / T02-B / T02-AN |
| 3 | Content; 4 bullets; analogy; guidance; notes | T03 / T03-B / T03-AN |
| 7 | Content; 4 bullets; analogy; guidance; notes | T07 / T07-B / T07-AN |
| 8 | Content; 4 bullets (3rd split at its semicolon); guidance; notes | T08 / T08-B |
| 9 | Content; 4 bullets; guidance; notes | T09 / T09-B |
| 11 | Content; 4 bullets; guidance; notes | T11 / T11-B |
| 12 | Content; 4 bullets (3rd split at its semicolon); analogy; guidance; notes | T12 / T12-B / T12-AN |
| 13 | Content; 4 bullets; analogy; guidance; notes | T13 / T13-B / T13-AN |
| 4 | Content; 4-row table; guidance (heat strip); notes | T04 |
| 15 | Content; 4 bullets; analogy; guidance; notes | T15 / T15-B / T15-AN |
| 16 | Content; 4 bullets; guidance; notes | T16 / T16-B |
| 18 | Content; 5 bullets; guidance; notes | T18 / T18-B |
| 19 | Content; 4 bullets; analogy; guidance; notes | T19 / T19-B / T19-AN |
| 20 | Content; 4 bullets; guidance; notes | T20 / T20-B |
| 21 | Content; 4 bullets; guidance; notes | T21 / T21-B |
| 22 | Content; 4 bullets; guidance; notes | T22 / T22-B |
| Key Takeaways / Upcoming | 5 titles / Multi-Cloud Deployment | S-TAKEAWAYS / S-NEXT |

No feedback slide (content rule 41 retired). One closing quiz (S-QUIZ), the user's answer to question 2.

## Deck (53 frames)

Every `points` frame: `pointsLoop` 4, the figure's lit element from `litAt`, one step per point. `Loop:` is the quiet
loop once built. Held frames (`?still`) show the whole infographic built, nothing lit.

| # | id | layout | TR | on-slide content | figure |
|---|---|---|---|---|---|
| 1 | S-WELCOME | brand | | | |
| 2 | S-TITLE | title | | Deployment Strategies & Rollback | |
| 3 | S-RECAP | recap | | Session 25 : Advanced IaC & Governance · Modules / Remote & Shared State / Workspaces & Environments / Drift Detection & Reconciliation / Policy as Code & AI-Assisted IaC | presenter art (R6) |
| 4 | S-AGENDA | agenda | | Deployment Strategies / Blue-Green Deployment / Canary & Progressive Delivery / Rollback & Recovery / Environments & Lifecycle | |
| 5 | D1 | breaker | | Deployment Strategies | |
| 6 | T01 | points | 1 | Deployment Strategies<br>Four Rollout Methods<br>lead: Releasing a new version always risks breaking something for every user at once; four deployment strategies choose how much risk, cost and downtime that release accepts<br>• Recreate: stop the old version, then start the new one<br>• Rolling: replace instances in small batches, old and new coexist<br>• Blue-green: run two full environments, switch traffic instantly<br>• Canary: send a small traffic slice to the new version first | **Infographic: quantities over time → `ig-share-multiples`** (the TR's own guidance: four traffic-share charts). Four small charts in a 2 x 2 grid, each a plinth card with its strategy's 3D icon and one-word tag (`Recreate`, `Rolling`, `Blue-Green`, `Canary`); inside, old-version share (grey) and new-version share (blue) over a time axis: a hard drop with an empty gap (recreate), a staircase (rolling), a single jump (blue-green), a thin slice that then grows (canary). Each point lights its chart and its curve draws itself (860 ms). Loop: a time cursor sweeps each chart left to right. |
| 7 | T02 | points | 2 | Recreate Deployment<br>Stop Then Start<br>lead: Shutting every old server down completely before starting any new one avoids running two versions together, but users see downtime meanwhile / This recreate strategy terminates all old instances first, then launches the new build<br>• Downtime equals the full deployment duration, visible to every user<br>• Requires no additional parallel infrastructure, but downtime may affect business operations | **Infographic: timeline → `ig-timeline` (spans)**, the TR's guidance: one time axis; an old-version bar (grey, server icon) ending abruptly, a gap tagged `Downtime` (orange hatch, users icon dimmed), a new-version bar (blue) starting; a single clean break, no overlap. Point 1 lights the gap, its width marked as the deployment duration, every user icon above it greyed; point 2: one server plinth under the axis serves both bars (no second one), a business-chart icon beside the gap dips. Loop: a time cursor walks the axis, user icons grey out while it crosses the gap. |
| 8 | T02-B | points | 2 | Recreate Deployment<br>Stop Then Start<br>• Rollback means redeploying the prior version, equally slow<br>• Suited to internal tools and low-traffic maintenance windows | Same timeline. Point 3: a second gap and a grey bar appear after the new bar (rollback = the same break again, same width); point 4: a clock window shaded on the axis (low traffic) and an internal-tool icon (dashboard) on the bar. Loop as T02. |
| 9 | T02-AN | analogy | 2 | Recreate Deployment<br>Stop Then Start<br>Analogy: a shop shutting its doors to renovate | everyday 3D: a small shop with its shutter down, two workers renovating inside, a customer turned away at the door; concept 3D: an old server rack powered off and wheeled out, an empty plinth, then a new rack powered on, users waiting outside. No text. |
| 10 | T03 | points | 3 | Rolling Deployment<br>Gradual Instance Swap<br>lead: Swapping servers in small batches, not all at once, keeps some capacity always live / A rolling deployment replaces instances batch by batch, so the service stays available if enough healthy capacity remains<br>• Batch size controls the trade-off between speed and safety<br>• Rollback requires a second rolling pass, slower than a switch | **Infographic: sequence → `ig-batch-wave` (original: a wave crossing a server row)**, the TR's guidance: eight server plinths in a row, turning grey (old) to blue (new) two at a time, a wave arrow moving right above them, a capacity meter at the end that never drops to zero. Point 1: the batch bracket widens from two servers to four; a speed icon and a shield icon on a balance tip as it does; point 2: the wave runs back right to left, blue to grey, a second pass. Loop: the wave crosses the row, the meter holds above its line. |
| 11 | T03-B | points | 3 | Rolling Deployment<br>Gradual Instance Swap<br>• Old and new versions run together briefly during rollout<br>• AWS Elastic Beanstalk and ECS apply this as rolling updates | Same row. Point 3: mid-wave, request dots land on both grey and blue servers; point 4: the Elastic Beanstalk and ECS marks (white tiles) above the row, each wired to the wave. Loop as T03. |
| 12 | T03-AN | analogy | 3 | Rolling Deployment<br>Gradual Instance Swap<br>Analogy: an office replacing its computers one group at a time | everyday 3D: an office of desks, a technician swapping one group of two monitors while colleagues keep typing at the rest; concept 3D: a row of server racks, two at a time lowered out and new ones raised, request beams still reaching the others. No text. |
| 13 | D2 | breaker | | Blue-Green Deployment | |
| 14 | T07 | points | 7 | Blue-Green Deployment<br>Two Live Environments<br>lead: Rolling updates still mix old and new code on live traffic mid-rollout / Blue-green deployment removes that mix: two identical production environments exist, but only one serves live traffic at a time<br>• Blue: environment currently serving all live user traffic<br>• Green: identical environment running the new release | **Infographic: two-way comparison → `ig-twin-env`**, the TR's guidance: two identical environment panels side by side, `Blue` (blue rim, live, traffic arrows riding in from a users tile) and `Green` (green rim, idle, a new-release box loaded), a dotted switch medallion between them. Point 1 lights Blue and its traffic; point 2 lights Green and its release box. Loop: traffic dots ride into Blue, the medallion breathes. |
| 15 | T07-B | points | 7 | Blue-Green Deployment<br>Two Live Environments<br>• New release is fully deployed and tested on green first<br>• Blue stays running, untouched, as the rollback target | Same panels. Point 3: a test checklist ticks down inside Green; point 4: Blue keeps running with a rollback (undo) badge, a dashed return path from the medallion back to it. Loop as T07. |
| 16 | T07-AN | analogy | 7 | Blue-Green Deployment<br>Two Live Environments<br>Analogy: two identical classrooms | everyday 3D: two identical classrooms side by side, a teacher with students in one, a helper setting up the other; then the students walk across; concept 3D: two identical server rooms, user beams moving from one to the other. No text. |
| 17 | T08 | points | 8 | Traffic Switching<br>Router Re-Point Not Redeploy<br>lead: Promotion to green is not a redeploy; it is a single re-point of whatever directs traffic, made after green passes its own health checks<br>• Load balancer swap: an AWS ALB re-targets its listener to the green target group<br>• DNS weighted switch: Route 53 shifts resolution from blue to green | **Infographic: before and after → `ig-rail-switch` (original: railway points)**, the TR's guidance: the listener drawn as a track switch: one track in from users, two tracks out to the `Blue` and `Green` target groups, the blade re-pointing from Blue to Green (the old path dotted); a health-check tick on Green before the blade moves. Point 1: the ALB mark sits on the switch and the blade flips; point 2: the Route 53 mark replaces it, the switch now a weighted pair of tracks. Loop: traffic dots ride the live track. |
| 18 | T08-B | points | 8 | Traffic Switching<br>Router Re-Point Not Redeploy<br>• Cutover is near-instant with a load balancer<br>• A DNS switch waits for cached records to expire<br>• Traffic can switch all at once or gradually, depending on the traffic-routing method | Same switch. Point 3a: a stopwatch beside the ALB switch, the blade flips at once; point 3b: cached-record cards on user devices tick down (hourglass) before their dots follow the new track; point 4: the switch flips whole, then the same switch splits its dots across both tracks in steps. Loop as T08. (TR bullet 3 split at its semicolon, two steps; the second half starts with a capital, R8.4.) |
| 19 | T09 | points | 9 | Bad Release Traced<br>Instant Rollback In Action<br>lead: Release `app:2.4.0` is promoted with a baseline error rate of 0.3% / Once 100% of traffic hits green, a latent null-pointer bug surfaces and errors climb to 9% within two minutes<br>• Alarm at the 5% error-rate threshold alerts the operator to roll back<br>• Operator re-points the listener back to the blue target group | **Infographic: timeline with a quantity → `ig-timeline` (events + value line)**, the TR's guidance: a time axis with nodes at `0 min` (promote), `2 min` (alarm), `2.5 min` (re-point), `3 min` (restored), above it an error-rate line in proportion: 0.3% baseline, climbing to 9%, a threshold band at 5%. Point 1: the line crosses the 5% band and the alarm node rings (bell, operator icon); point 2: the 2.5 min node flips a small switch back to Blue. Loop: a pulse runs along the line. |
| 20 | T09-B | points | 9 | Bad Release Traced<br>Instant Rollback In Action<br>• Blue was never torn down, so rollback needs no redeploy<br>• Full traffic restored to the known-good version within one minute | Same timeline. Point 3: under the axis, the Blue environment tile has stayed lit the whole time (a continuous band from 0 to 3 min, no rebuild icon); point 4: the line falls back to the 0.3% baseline by the 3 min node, a one-minute bracket from 2 to 3 min. Loop as T09. |
| 21 | D3 | breaker | | Canary & Progressive Delivery | |
| 22 | T11 | points | 11 | Progressive Delivery<br>Canary And Flags<br>lead: Blue-green switches all traffic to the new version in one move, so a bad release reaches every user at once / Progressive delivery shifts traffic gradually and uses live data to decide whether to continue<br>• Canary deployment: new version released to a small user slice first<br>• Gradual traffic shift: percentage sent to canary increases in phases | **Infographic: quantities over stages → `ig-share-strips`**, the TR's guidance: four stacked 100% strips, one per stage, the old share (grey) shrinking and the new share growing until the last strip is all new; the canary slice in its own tint (orange, the lit colour). Point 1 lights the first strip's thin canary slice with a few user icons; point 2 lights the strips in phase order. Loop: the strips refill stage by stage. |
| 23 | T11-B | points | 11 | Progressive Delivery<br>Canary And Flags<br>• Metrics-based promotion: error rate and latency gate each phase<br>• Feature flags: toggle features on or off without a new deployment | Same strips. Point 3: a gate between each pair of strips with a chart icon and a stopwatch (error rate, latency), opening in turn; point 4: a toggle on the last strip flips a feature icon on and off while the strips stay still (no deploy). Loop as T11. |
| 24 | T12 | points | 12 | Canary Deployment<br>Traffic Shift Mechanism<br>lead: A canary deployment releases new code to a small slice of users first, named after the miner's canary that detected gas early / It limits how many users a bad release can reach before anyone notices<br>• Traffic shifts in phases: commonly 5%, 25%, 50%, then 100%<br>• Each phase pauses while CloudWatch monitors error rate and latency | **Infographic: sequence with quantities → `ig-staircase` (rising)**, the TR's guidance: four steps whose heights are in proportion to 5, 25, 50 and 100 percent, each labelled with its value and a small canary bird icon on the first, the stable share drawn as the grey remainder above each step. Point 1: the steps rise in order; point 2: on each landing a CloudWatch mark with an eye watches an error chart and a stopwatch, the climb waiting there. Loop: a marker climbs the stairs, pausing on each landing. |
| 25 | T12-B | points | 12 | Canary Deployment<br>Traffic Shift Mechanism<br>• AWS CodeDeploy canary configs shift a small share first, then the rest after a wait<br>• Linear configs shift in equal steps<br>• Automatic rollback can be configured to trigger if a monitored metric breaches its threshold | **Infographic: two-way comparison → `ig-staircase` (two step lines)**: the CodeDeploy mark above two small step charts. Point 3a: `Canary` line: one small step, a wait (hourglass), then one jump to the top; point 3b: `Linear` line: equal steps; point 4: on the canary line a threshold line is breached (red), the line drops to zero with a rollback arrow. Loop: a marker walks the lit line. (TR bullet 3 split at its semicolon.) |
| 26 | T12-AN | analogy | 12 | Canary Deployment<br>Traffic Shift Mechanism<br>Analogy: a restaurant trying a new dish on a few customers | everyday 3D: a chef serving a new dish to two of many tables, the customers tasting and giving a thumbs up, then a waiter adding the dish to the menu board; concept 3D: a small stream of users routed to a new server while most go to the old one, then the stream widens. No text. |
| 27 | T13 | points | 13 | Feature Flags<br>Decoupling Deploy Release<br>lead: A feature flag is a toggle in code that switches a feature on or off without a new deployment / It separates deploying code from releasing it to users<br>• Flags can target specific users, regions, or percentage of traffic<br>• AWS AppConfig stores and delivers flag values without a redeploy | **Infographic: parallel items → `ig-switchboard` (original: an electrical panel)**, the TR's guidance: a panel of four toggle switches, each a feature icon (no invented names), two on (green) and two off (grey), above an application box that stays unchanged (no redeploy icon). Point 1: one toggle shows three target tabs: `Users`, `Regions`, `Percentage`; point 2: the AppConfig mark beside the panel sends a value token to a toggle, the app box unchanged. Loop: the lit toggle flips on and off. |
| 28 | T13-B | points | 13 | Feature Flags<br>Decoupling Deploy Release<br>• Used to trial a feature with internal staff before public release<br>• Stale flags left unremoved add complexity and must be cleaned up | Same panel. Point 3: a toggle on for a staff-badge group only, the public users tile still off; point 4: a dusty old toggle with an orange warning mark, a broom removes it and the panel gets simpler. Loop as T13. |
| 29 | T13-AN | analogy | 13 | Feature Flags<br>Decoupling Deploy Release<br>Analogy: switches on an electrical panel | everyday 3D: a person at a home's electrical panel flips one switch and only one room's lights go on, the rest of the house unchanged; concept 3D: one running application block whose feature panels light and dim as switches flip, no new build arriving. No text. |
| 30 | T04 | table | 4 | Strategy Trade-Offs<br>Risk Cost Complexity<br>lead: Recreate, rolling, blue-green and canary each spend risk, cost, complexity and rollback speed differently, and no strategy wins on every dimension<br>table: Strategy / Risk / Cost / Complexity / Rollback Speed (4 rows, the TR's cells verbatim) | **Infographic: many-way comparison → heat table** (the TR's guidance: a heat strip): the TR table, each cell tinted on a four-step scale from green (best) to red (worst) within its column, ranked by the TR's own first word (Risk: Highest / Moderate / Low / Low; Cost: Low / Low / High / Moderate; Complexity: Lowest / Moderate / Moderate / High; Rollback: Slow / Moderate / Fast / Fast), a small `Best` → `Worst` legend under the table, strategy icons in the first column; rows arrive one per step, no row highlight. Engine: a `heat` tone scale on table cells. |
| 31 | D4 | breaker | | Rollback & Recovery | |
| 32 | T15 | points | 15 | Detecting Bad Releases<br>Signals Of Failure<br>lead: A release can look successful at deploy time yet start failing minutes later, so the system must watch live signals rather than trust the deploy step alone / Rollback detection is the practice of catching that failure from metrics, not from user complaints<br>• Error rate spike: 5xx responses rise sharply after deploy<br>• Latency increase: response times exceed the normal baseline | **Infographic: parallel items with quantities → `ig-dashboard`**, the TR's guidance: a dashboard of four tiles (`Errors`, `Latency`, `Health`, `Business`), each a sparkline with a red threshold line and a deploy marker. Point 1: the error tile's line jumps over its threshold after the deploy marker (`5xx` code chip); point 2: the latency line climbs past its baseline band. Loop: the lit tile's line keeps drawing. |
| 33 | T15-B | points | 15 | Detecting Bad Releases<br>Signals Of Failure<br>• Health check failures: load balancer marks new instances unhealthy<br>• Business metric drop: checkout or signup rate falls suddenly | Same dashboard. Point 3: the health tile shows three instance dots, the new ones turning from green to red under an ELB mark; point 4: the business tile's line (cart icon) falls under its threshold. Loop as T15. |
| 34 | T15-AN | analogy | 15 | Detecting Bad Releases<br>Signals Of Failure<br>Analogy: a security team watching CCTV | everyday 3D: a security guard at a wall of CCTV screens, one screen flashes and the guard reaches for the radio; concept 3D: a monitoring wall of server metrics, one panel turns red and an alert beacon lights. No text. |
| 35 | T16 | points | 16 | Automated Rollback Triggers<br>Threshold To Action<br>lead: Once a signal crosses its threshold, the recovery step cannot wait for a person to notice it; the same alarm that detects the problem also fires the fix<br>• A configured CloudWatch alarm can trigger an automatic CodeDeploy rollback<br>• CodeDeploy redeploys last known-good revision automatically | **Infographic: sequence with a return → `ig-chain`**, the TR's guidance: four stages joined by chevron wires: metric breaches threshold (chart icon) → CloudWatch alarm fires (CloudWatch alarm mark) → CodeDeploy rollback action (CodeDeploy mark) → previous revision redeployed (a revision stack), a return wire back to the last green revision in the stack. Point 1 lights the first three stages in turn; point 2 lights the revision stack, the last known-good card sliding out. Loop: a token runs the chain. |
| 36 | T16-B | points | 16 | Automated Rollback Triggers<br>Threshold To Action<br>• Alarm-based rollback is usually faster than manual recovery<br>• Manual trigger still available for undetected anomalies | Same chain. Point 3: a short stopwatch arc over the chain beside a person icon with a longer one; point 4: a hand on a manual rollback button below the chain, wired into the CodeDeploy stage, for an anomaly the chart missed (a question-mark chart). Loop as T16. |
| 37 | D5 | breaker | | Environments & Lifecycle | |
| 38 | T18 | points | 18 | Environment Pipeline<br>Dev To Production<br>lead: Software moves through a sequence of environments before reaching live users, each stage catching problems a fast dev build would miss<br>• Development: individual testing on a developer's own build<br>• Staging: a production-like copy for final validation<br>• Promote to production only after staging validation and required approvals | **Infographic: sequence → `ig-chain` (road)**, the TR's guidance: a road with four stations, `Dev` (laptop), `Staging` (test server), `Production` (live server with users), `Decommission` (archive box), a small gate icon between each; the build rides the road. Point 1 lights Dev; point 2 Staging; point 3 the gate between Staging and Production with a tick and an approval stamp. Loop: the build token travels the road, pausing at each gate. |
| 39 | T18-B | points | 18 | Environment Pipeline<br>Dev To Production<br>• Production: live traffic, so changes here cost the most if wrong<br>• Decommissioning: planned retirement of an environment or its resources | Same road. Point 4 lights Production with many user icons and a coin stack (the cost of a wrong change); point 5 lights Decommission, the station's server folding into the archive box. Loop as T18. |
| 40 | T19 | points | 19 | Promotion Gates<br>Moving Forward Stages<br>lead: Moving a build from one environment to the next is called promotion, and it happens only after the build clears a defined checkpoint, never blindly<br>• Automated tests must pass before staging promotion is allowed<br>• Manual approval gate often guards the staging-to-production step | **Infographic: sequence with gates → `ig-barriers` (original: boom barriers)**, the TR's guidance zoomed in: the road of T18 between Dev, Staging and Production, with a boom barrier before Staging and one before Production tagged `Approval Gate` (tick). Point 1: test ticks fill a checklist and the first barrier lifts; point 2: a reviewer person stamps approval and the second barrier lifts. Loop: the build token waits at each barrier, then passes. |
| 41 | T19-B | points | 19 | Promotion Gates<br>Moving Forward Stages<br>• AWS CodePipeline approval actions pause a stage until approved<br>• Smoke tests on staging confirm the build behaves as expected | Same barriers. Point 3: the CodePipeline mark over the second barrier with a pause icon, the token held until the stamp; point 4: a smoke-test puff over Staging with a green tick. Loop as T19. |
| 42 | T19-AN | analogy | 19 | Promotion Gates<br>Moving Forward Stages<br>Analogy: a product passing quality checks before the stores | everyday 3D: a factory line, an inspector checks a boxed product and stamps it, then the box rolls on to a delivery van to the store; concept 3D: a build package passing a scanning gate and an approval stamp before entering a production server room. No text. |
| 43 | T20 | points | 20 | Per-Environment Config<br>Config Without Rebuild<br>lead: The same build behaves differently per environment because configuration values, not the code itself, change between development, staging and production<br>• Database endpoints, API keys and hostnames vary by environment<br>• AWS Systems Manager Parameter Store holds environment-specific values | **Infographic: hub and spokes → `ig-fanout`**, the TR's guidance: one artifact box at the top fanning out (elbow wires) to three environment boxes `Dev`, `Staging`, `Production`, each pulling its own config card from a store tile at the side. Point 1: each config card shows three rows (database, key, globe icons) with different blurred values; point 2: the Parameter Store mark lights as the store and its wires carry a card to each environment. Loop: tokens ride artifact → environments. |
| 44 | T20-B | points | 20 | Per-Environment Config<br>Config Without Rebuild<br>• AWS Secrets Manager stores credentials separately from configuration<br>• Environment variables inject these values at container or instance startup | Same fan-out. Point 3: the Secrets Manager mark beside the Parameter Store, the key row now coming from it under a padlock; point 4: at each environment a container icon starts (power ring) and the values drop in as env-var tokens. Loop as T20. |
| 45 | T21 | points | 21 | Versioning For Promotion<br>Same Artifact Tagged<br>lead: Promotion must carry forward the exact artifact validated in staging, so it is versioned once and that same artifact is deployed to the next environment rather than rebuilt<br>• Immutable image tag identifies the exact validated build<br>• Amazon ECR retains that tag across every environment promotion | **Infographic: sequence of one object → `ig-conveyor` (original: a sealed crate on a conveyor)**, the TR's guidance: one sealed crate carrying one tag (`app:2.4.0`, the TR's release, with a padlock) riding a conveyor through `Dev`, `Staging`, `Production`, the same crate in each. Point 1 lights the tag and its padlock; point 2: the ECR mark above the belt, wired to the crate at each station, the tag unchanged. Loop: the crate rides the belt. |
| 46 | T21-B | points | 21 | Versioning For Promotion<br>Same Artifact Tagged<br>• Rebuilding per environment risks promoting an unvalidated artifact<br>• Rollback redeploys the previous immutable version with no rebuild | Same belt. Point 3: a dashed side path where the crate is rebuilt into a different crate (an untagged box) with an orange stop; point 4: the previous crate (tag as an icon, no invented version) slides back onto the belt into Production, no build icon. Loop as T21. |
| 47 | T22 | points | 22 | Decommissioning Environments<br>Retiring Safely<br>lead: An environment that no longer serves a purpose keeps consuming billed resources, so it is retired through a deliberate decommissioning step rather than left running idle<br>• Terraform destroy or CloudFormation stack deletion removes provisioned resources<br>• Back up data first, then remove routing and delete resources | **Infographic: sequence in reverse → `ig-staircase` (descending)**, the TR's guidance: a reverse arrow from the `Staging` box down three steps into a `Decommissioned` box whose compute and storage icons carry a strike-through. Point 1: the Terraform and CloudFormation marks over the arrow; point 2: the three steps light in order: backup (vault), routing (signpost removed), delete (bin). Loop: a token walks down the steps. |
| 48 | T22-B | points | 22 | Decommissioning Environments<br>Retiring Safely<br>• Data is backed up or migrated before resources are deleted<br>• Forgotten staging stacks are a recurring, avoidable monthly cost leak | Same staircase. Point 3: a database tile's data rides into a backup vault before the bin step lights; point 4: an idle staging stack beside the stairs leaks coins under a monthly calendar (orange warning). Loop as T22. |
| 49 | S-QUIZ | quiz | | Quiz Time! (closing quiz, user's answer 2026-12-02) | |
| 50 | S-TAKEAWAYS | takeaways | | the five agenda titles | |
| 51 | S-NEXT | next | | Multi-Cloud Deployment | |
| 52 | S-THANKS | thanks | | Thank You | |
| 53 | S-BEST | thanks | | All the Best | |

## Build

`gen.py` (beside this plan) writes `deck.json` from this table, as on Session 24. Engine first: the 13 `ig-` patterns
and the table heat tone, on an engine branch, each checked in the dev server on its own slide. Then custom work
in parallel builders on private engine + deck copies (scratchpad `s26/b-<x>/`, brief `s26/BRIEF.md`): the seven 3D
analogies (two builders) and any per-slide extras the patterns do not cover. Merge, `build`, `check` 0 FAIL, `perf`
0 FAIL, Firefox PASS, every slide screenshotted from the built file (held and mid-build) and read before reporting,
plus the infographics checklist (shape true, TR words only, proportional sizes, our palette, one lit at a time,
`critique-composition` on the screenshots).

## Open questions for sign-off

1. **Plan and infographics:** sign off as written, or mark any slide that should stay plain.
2. **Quiz frames:** the TR names none. Sessions 16-22 had a mid quiz before D4 plus a closing quiz; Session 24 had
   both deleted in review. Proposed: none, as Session 24 ended.
3. **T04 heat colours:** the TR asks for green (best) to red (worst) per column. Proposed: a four-step green → gold
   → orange → red tint behind the TR's cell text, legend under the table.

## Build notes (2026-12-02, as built)

- 53 slides, 6.79 MB. `check` 0 FAIL, 1 WARN (R8.4 title-case reads two sentence-case heat-table cells on T04 as
  chips: the TR's table cells, left as they are). `perf` 0 FAIL, 5 WARN (idle 7 / 12 / 17 % of a core on T03 / T07 /
  T08-B against a 6 % budget, FAIL at 20 %; T03-AN arrival 283 ms worst frame, 96 of 150 frames at 4x). Pristine OK.
  Firefox 158 PASS (14 3D canvases).
- Builders a-f built the 13 `ig-` patterns on private copies (scratchpad `s26/b-<x>/`, brief `s26/BRIEF.md`); props
  per slide in the deck's `props/<x>.json`, merged by `gen.py`. Builders h and i built the 3D analogies (`custom/h.tsx`
  generated from `s26/b-h/` parts, `custom/i.tsx`).
- Engine changes (shared, uncommitted): `src/engine/infographics/` (13 patterns + `common.tsx` + `index.ts`), KIT
  spread + `litAt` passed to kit figures (`figures.tsx`), `igCss` (`render.tsx`), table heat tones + `heat` legend +
  `compact` passed through (`vtable.tsx`, `types.ts`, `figures.tsx`, `render.tsx`).
- Judgement calls flagged by builders: T12-B canary "small share" drawn at about a fifth of traffic (no number shown,
  TR gives none); T11 strip shares are shape only (no numbers on the slide); T13-B stale switch stays in its slot,
  greyed, with the warn mark and a bin.
- Lead fixes after the first merge: T18-B floating server and stamp on the lane rim (chain.tsx), T13-B empty slot
  (switchboard.tsx), T20-B `Container` tags (fanout.tsx), T15-AN guard's hand behind the desk (i.tsx).
- Known, left: T15's lead wraps to four lines (the figure still fits, bottom at y ~698); T03-AN's technician brushes
  a typist's shoulder at two moments of the loop.

## Review round 1 (2026-12-02, user)

- Highlight duration 2.5 s across the deck (was 4 s per lit point, 3 s first hold, 0.9-1.0 s sub-walks, 1.1 s table row):
  gen.py `LOOP` 2.5 + `firstHold` 2.5 on every points frame (overrides standing correction 20's 3 s on this deck
  only), sub-walks one pass per 2.5 s (`HL_MS`, infographics/common.tsx), T04 `freshMs` 2500 (new VisualTable prop,
  default 1100 unchanged for other decks).
- Slide 9 (T02-AN): painter's pole off his face, right planter to x 1.85, blue awning revealed with the roller, loop
  reset dissolves instead of rewinding, request dots clear of the phone user's face.
- Slide 16 (T07-AN): boards on turned mobile stands at each room's left, students' heads turned fully to them,
  teacher beside the board; the everyday card has its own wider camera. Concept card unchanged.
- check 0 FAIL 1 WARN (unchanged); perf 0 FAIL 4 WARN; pristine OK; Firefox PASS.
