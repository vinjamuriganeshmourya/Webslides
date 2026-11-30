# DevOps & CI/CD Fundamentals · slide-wise plan

STATUS: signed off by the user's standing word, 2026-11-24 ("don't wait for my decision, proceed with the plan"); built the same day without a separate sign-off round

- **Session:** cloud computing session 22. Deck project at
  `/home/nxtwave/Desktop/webslides/Outputdecks/cloudcomputing/devops_and_ci_cd_fundamentals/` (the whole project
  outside the repo, rule of 2026-11-13; this plan stays here). Built with `deck-engine/`
  (`node deck.mjs build|check|perf /home/nxtwave/Desktop/webslides/Outputdecks/cloudcomputing/devops_and_ci_cd_fundamentals`)
  from a private engine copy in the scratchpad (`dev` rewrites the shared `deck-engine/deck.config.json`). Dev port
  5292, builder forks 5401-5410. The `DevOps & CI/CD` row of `Outputdecks/cloudcomputing/course.json` gets its folder
  when built; nothing committed or pushed there unless asked.
- **Series match:** Sessions 14-21: `deck.json` + `custom/*.tsx` merged in `custom/index.tsx` (stubs first) +
  `images/`. Same opening and closing frames, breaker, points / table / analogy layouts, glossy 3D icons on white
  plinth tiles (`@/engine/icons3d` + `@/engine/figkit`), 3D analogies on `@/engine/three-stage` with Character Lab
  people (`castSprite`).
- **Source:** `Reference ppt's/22. DevOps & CI_CD.pdf`, extracted to `tr.txt` beside this plan. **TR numbering as
  printed:** slides 1-9, 11-15, 17-21, 23-24. There are no Slides 10, 16 and 22; nothing is missing, only the
  numbers. TR N below is the TR's own number. **No screenshots** in the TR (`pdfimages` lists none); the consoles the
  notes mention (CodePipeline, GitHub Pull Requests, GitHub Actions, branch switcher) are drawn, not captured.
- **Official marks (rule 54), each in the white tile.** In `slide-kit/assets/` already: Git, GitHub, Jenkins, Docker
  (`tech/`); Amazon ECR, Amazon S3, Amazon CloudWatch, Amazon EC2, Amazon ECS, AWS Lambda (`aws/service/`).
  **Added 2026-11-24:** AWS CodePipeline, AWS CodeBuild, AWS CodeDeploy (`aws/service/`, AWS Architecture Icons
  release 07312026, the official package); GitLab, Bitbucket, Jira, GitHub Actions (`tech/`, devicon v2.16.0
  `-original` colour marks, as GitHub and Jenkins were). Generic things (team, laptop, server, gear, checklist, doc,
  tag, clock, dashboard, bell, branch, merge, package, bug, rocket, gate, wall) stay engine `i3d:` icons; a name the
  module lacks goes into the ENGINE module first.

## Mistakes from Sessions 13-21, built out from the first draft

Generate-slides standing corrections 1-17, content rules 53-61 and cloud course R1-R14 all hold. What came back as
review feedback on the last decks, and how this deck has it from the start:

| Earlier decks had | Built here from the first draft |
|---|---|
| Flat icons, bare icons on the stage (S13) | Glossy `Ico3D` / `Tile3D` icons and official marks, all on white plinth tiles, ≥ 20 design px equal padding |
| Point icon different from the figure's icon for the same thing (S14, S16) | **Each point's icon is the icon its figure draws for that thing** (CodeBuild mark on both, etc.) |
| A visual and a table on one slide (S14, S15) | A table slide holds the table only; TR 5 and TR 15's visuals get their own frame |
| No quiz until the end (S14-S16) | **Mid quiz `S-QUIZ-1` before D4**, plus the closing quiz |
| Diagonal connectors, heads by eye (S13, S15) | Orthogonal elbow `Wire`s from the box constants, tip on the target edge |
| A blocked path drawn as a normal arrow (S15) | A refused path is dashed and faded with an orange cross (TR 7 failing test, TR 19 blocked merges) |
| Crowded slides split only after review (S14, S16) | **Splits planned up front** at the TR's own bullet boundary |
| Last press lit the first item (S18 `useHot`) | Builders start the walk on the last item (S21 `useBuild`) |
| Red failure marks (engine `cross` red) | Template orange for failure (rule 51), one meaning per slide; TR 19's "red broken main" drawn orange |
| Highlighted rows nobody asked for (rule 60) | No table ring or highlight: none of this TR's tables asks for one |
| A figure taller than `figH` clipped (S20, S21 lesson) | Figures drawn at the frame size the slide gives; widen `pointsW`, never lower `figH` under the drawing |
| A forearm hidden behind a held prop (S21 33) | Props held in front of the body, hands drawn over them |
| Lag on classroom PCs | Loops on the compositor only, `castSprite` with fixed `px`, `perf` 0 FAIL, Firefox PASS |

## Text policy (binding, same as Sessions 14-21)

1. Kicker = the TR `Heading`, title = the TR `Subheading`, in the TR's own case. The TR `Content` paragraph is the
   `lead`; bullets are points; a TR line after the bullets is the `note`; tables are tables.
2. Allowed edits are punctuation, letter case and layout only. A spaced em dash becomes a colon, or a comma where a
   colon would misread; quotes round `'my part was fine'` stay; PDF line-break hyphens rejoined
   (`development-operations`); the TR's stray final full stop on TR 13 bullet 3 dropped (rule 36); no mark ends a
   line; figure tags capitalise every word (rule 56). Names and values keep their form: `HEAD`, `main`, `feature`,
   `app:a1b2c3d`, GitHub Actions, Jenkins, GitLab CI, AWS CodeBuild, CodePipeline, CodeDeploy, Amazon ECR, Amazon S3,
   CloudWatch, Jira. Every word stays.
3. Too long → split at the TR's own bullet boundary into a second frame with the same kicker and title.
4. Speaker Notes → `notes`, verbatim, on every frame of a split. Visual Guidance → the figure spec. Analogy → its own
   analogy slide, the TR sentence in `notes`.
5. Figure tags use only TR words and product names. No invented numbers, names or values (TR 23's `app:a1b2c3d` is
   the one version tag drawn; TR 18's "minutes" is a clock, no number).
6. Recap, agenda and takeaways carry the five titles only (R5); breakers the title only; sub-lines in `notes`.

## Deck (60 frames)

Opening
| id | layout | content |
|---|---|---|
| S-WELCOME | brand | |
| S-TITLE | title | DevOps & CI/CD Fundamentals (R9) |
| S-RECAP | recap | previous: Kubernetes in Practice; Configuration & Secrets · Ingress & Namespaces · Health & Self-Healing · Rolling Updates & Rollback · Managed Kubernetes; presenter illustration (R6) |
| S-AGENDA | agenda | DevOps Principles · The Cloud SDLC · Version Control & Git Workflows · Continuous Integration · Delivery & Artifacts |

Section 1 · DevOps Principles
| id | layout | TR | content and figure |
|---|---|---|---|
| D1 | breaker 1 | | |
| T01 | points | 1 | lead; bullets 1-2; figure (Visual Guidance): two overlapping circles `Dev` (laptop icon, a developer) and `Ops` (server icon, operations), the overlap one shared `DevOps` zone; point 1 a two-way `Collaboration` elbow wire between the two figures with a calendar/plan tile in the overlap; point 2 the production server tile sits inside the overlap, owned by both (shield + both figures lit); loop: the overlap glows, tokens cross both ways |
| T01-B | points | 1 | same kicker and title; bullets 3-4; same figure: point 3 a `Feedback` wire from the production tile back to the developer (alert token riding it); point 4 the handoff gap filled by one pipeline tile (CodePipeline-style `i3d:pipeline`) in the overlap; loop: feedback rides back, the pipeline pulses |
| T01-AN | analogy | 1 | **group project, one shared grade**, 3D: four students round one table finishing one poster model together, a teacher placing a single grade card on it, all four cheer ↔ concept, 3D: a developer at a laptop and an operations engineer at a server rack round one running app, one shared green status light; no text |
| T02 | points | 2 | lead; bullets 1-2; figure (Visual Guidance): a developer figure (laptop) left, an operations figure (server) right, a brick wall between them; a code package stuck mid-throw on top of the wall, its tag `No Context Passed`; point 1 two pulling arrows, a speed gauge on the developer side and a stability shield on the ops side; point 2 the wall lights (`Wall Of Confusion` tag) and the package wobbles on it; loop: the package is thrown, stalls on the wall |
| T02-B | points | 2 | same kicker and title; bullets 3-4; same figure: point 3 two blame arrows pointing across the wall (code icon and server icon, each with an orange alert); point 4 a manual approval queue of documents with a clock piling up at the wall; loop: the queue grows, the clock turns |
| T03 | points | 3 | lead; 4 points; figure (Visual Guidance): one shared dashboard screen (chart, gauge, alert bell) with a developer (laptop) and an operations engineer (server) both facing it; point 1 a postmortem doc with a checklist (process, not a person) beside the screen; point 2 an on-call rotation (phone + calendar, the two figures swapping); point 3 the screen's charts light for both; point 4 the CodePipeline and CodeDeploy marks on the screen's header strip; loop: the chart lines move, the bell rings once a cycle |
| T04 | points | 4 | lead; 3 points; figure (Visual Guidance): the `Shared Ownership` circle (the T01 overlap, both figures) with an arrow leading into a faint outline of lifecycle stage boxes (eight outline boxes, no words beyond `Plan` … `Monitor` tags faint); point 1 the circle lights (one team); point 2 the outline boxes fill in left to right; point 3 a handoff gap between two boxes closes as each fills; loop: a token rides from the circle along the stages |

Section 2 · The Cloud SDLC
| id | layout | TR | content and figure |
|---|---|---|---|
| D2 | breaker 2 | | |
| T05 | lead | 5 | lead; figure (Visual Guidance) full width: horizontal pipeline of eight stage tiles `Plan` → `Code` → `Build` → `Test` → `Release` → `Deploy` → `Operate` → `Monitor`, each a 3D icon on a plinth (doc, code, gear, checklist, tag, rocket, server, dashboard), elbow wires between, and one loop wire from Monitor back under the row to Plan; build: the stages arrive left to right, then the loop wire; loop: a token walks the eight stages and returns along the loop, the lit stage walks first → last → first |
| T05-B | table | 5 | same kicker and title; no lead (it is on T05); Stage / What Happens, 8 rows; row icons the eight stage icons of T05 |
| T06 | points | 6 | lead; bullets 1-2; figure (Visual Guidance): a blueprint document tile tagged `Plan` beside a code-editor window tagged `Code`, an arrow between them; point 1 the blueprint opens to a backlog list (three cards, a check for acceptance criteria, a target for the sprint goal); point 2 the editor's lines type in and a commit token rides into a repository tile (Git mark); loop: a backlog card rides into the editor, a commit rides out |
| T06-B | points | 6 | same kicker and title; bullets 3-4; same figure: point 3 the Jira mark on the backlog with a link wire to a commit dot; point 4 the repository tile becomes the GitHub mark; loop as T06 |
| T06-AN | analogy | 6 | **architect's blueprint before the bricks**, 3D: a construction site, an architect unrolling a blueprint on a table, then two workers laying bricks of a wall that matches it ↔ concept, 3D: a plan card handed to a developer at a laptop whose code blocks stack up like the wall; no text |
| T07 | points | 7 | lead; bullets 1-2; figure (Visual Guidance): flow `Code` (code icon) → `Build` (gear) → `Test` (checklist) → a pass/fail fork; pass goes on to an artifact package, fail loops back to Code (dashed, orange cross); point 1 sources and dependency packages enter the gear and one packaged artifact leaves it; point 2 the checklist shows two rows `Unit` and `Integration`; loop: a commit rides the flow, alternately passing and failing |
| T07-B | points | 7 | same kicker and title; bullets 3-4; same flow: point 3 the fail branch lights, the artifact stopped before a `Release` tile (orange cross); point 4 the CodeBuild mark wraps the Build and Test tiles; loop as T07 |
| T08 | points | 8 | lead; bullets 1-2; figure (Visual Guidance): two-step arrow `Artifact` (package) → `Release` (tag icon) → `Deploy` (server icon) → three environment boxes `Dev`, `Staging`, `Production`; point 1 the tag stamps a version on the package and it drops into the Amazon ECR mark; point 2 the deploy arrow lands the package on a server and a container; loop: the package walks release → deploy |
| T08-B | points | 8 | same kicker and title; bullets 3-4; same figure: point 3 the three environment boxes light in order Dev → Staging → Production; point 4 the CodeDeploy mark on the deploy step, wires to the EC2, ECS and Lambda marks; loop: the package moves through the environments |
| T09 | points | 9 | lead; bullets 1-2; figure (Visual Guidance): a production server box with operate tiles (wrench patch, scaling plus, on-call phone) and a Monitor dashboard tile beside it; point 1 the operate tiles light (patching, capacity, incident); point 2 the dashboard draws metrics, logs and an alert bell; loop: the chart moves, the bell rings |
| T09-B | points | 9 | same kicker and title; bullets 3-4; same figure plus the faint pipeline row from T05: point 3 the CloudWatch mark on the dashboard, an alarm firing; point 4 a `Feedback` loop wire from Monitor back to Plan closes the pipeline diagram; loop: the token rides the feedback loop |

Section 3 · Version Control & Git Workflows
| id | layout | TR | content and figure |
|---|---|---|---|
| D3 | breaker 3 | | |
| T11 | points | 11 | lead; bullets 1-2; figure (Visual Guidance): a repository box (Git mark) holding two lines `main` and `feature` with commit dots, the feature line converging back through a pull-request arrow; point 1 the repository box lights with a history stack (folder + clock); point 2 the `feature` line branches off; loop: commit dots appear along both lines |
| T11-B | points | 11 | same kicker and title; bullets 3-4; same figure: point 3 the commit dots light one by one (each a snapshot camera flash); point 4 the pull-request arrow (merge icon) draws the feature line back into main; footer row of GitHub, GitLab and Bitbucket marks (the notes' hosting services) |
| T12 | points | 12 | lead; 3 points; figure (Visual Guidance): a timeline of commit dots on `main`, a parallel `feature` timeline branching off and later rejoining; each dot carries a short hash tag shape (no invented hash text); point 1 a `HEAD` pointer tag above the current commit, moving when the line switches; point 2 the `main` line lit; point 3 a new branch appears instantly as only a pointer tag (no files copied); loop: HEAD walks, commits add |
| T12-AN | analogy | 12 | **photographs and a second album**, 3D: a person taking a photograph with a camera, each photo slotting into the main album on a table; the person starts a second album beside it for a new idea, then moves one photo back into the main album ↔ concept, 3D: commit dots on a main line, a branch line diverging and rejoining; no text |
| T13 | points | 13 | lead; 3 points; figure (Visual Guidance): two diagrams stacked (fast-forward on top, three-way merge below): top a straight line where the `main` pointer slides forward to the feature tip; below two diverging lines joined by a new diamond-shaped merge commit; point 1 the fast-forward pointer slides; point 2 a conflict marker on two clashing lines (orange) with a person icon resolving it; point 3 the diamond merge commit appears; loop: pointer slides, diamond pulses |
| T14 | points | 14 | lead; bullets 1-2; figure (Visual Guidance): a drawn GitHub Pull Requests page (GitHub mark in the header): a diff panel on the left with removed and added lines (orange and green tints, no invented code text: line bars), a reviewer comment and an Approve / Request Changes button pair on the right; point 1 the diff lines light line by line; point 2 a reviewer comment bubble pins to a line; loop: the diff scan line moves, the comment pulses |
| T14-B | points | 14 | same kicker and title; bullets 3-4; same page: point 3 the merge button locked (padlock) until the approval tick lands; point 4 status check rows with ticks (GitHub Actions mark) on the request; loop: the checks run (spinner → tick) |
| T15 | table | 15 | lead; Aspect / Trunk-Based / Feature-Branch, 4 rows; header icons branch icons; row icons clock, refresh, alert, target |
| T15-B | points | 15 | same kicker and title; 3 points; figure (Visual Guidance): two timelines stacked: top `Trunk-Based`, many short branches merging into main almost daily; bottom `Feature-Branch`, one long branch merging once at the end; point 1 a feature-flag toggle on an unfinished short branch (work hidden); point 2 the long branch's merge lights a growing conflict size; point 3 a short-lived feature branch drawn on the bottom line; loop: the short branches pop in and merge, the long one grows |

Mid-deck
| id | layout | content |
|---|---|---|
| S-QUIZ-1 | quiz | mid-deck quiz (questions in notes, drawn from sections 1-3) |

Section 4 · Continuous Integration
| id | layout | TR | content and figure |
|---|---|---|---|
| D4 | breaker 4 | | |
| T17 | points | 17 | lead; bullets 1-2; figure (Visual Guidance): a developer (laptop) with a push arrow entering a CI server box, which branches into build (gear) and test (checklist) icons, feeding back a check or a cross to the developer; point 1 the push / PR arrow lights (merge icon); point 2 the build gear spins and a package leaves it; loop: push, build, test, a tick returns (every second cycle a cross, orange) |
| T17-B | points | 17 | same kicker and title; bullets 3-4; same figure: point 3 the test checklist ticks its rows; point 4 the CI server box shows the GitHub Actions, Jenkins, GitLab CI (GitLab mark) and AWS CodeBuild marks; loop as T17 |
| T17-AN | analogy | 17 | **a restaurant checks each dish**, 3D: a kitchen pass, a cook plating one dish at a time, the head chef tasting and checking each plate before a waiter carries it out, a plate sent back once ↔ concept, 3D: commits arriving one by one at a CI check, each passed through or sent back; no text |
| T18 | points | 18 | lead; bullets 1-3; figure (Visual Guidance): linear flow `Checkout` → `Build` → `Test` → a pass/fail badge on a pull request card, a clock icon marking minutes over the flow; point 1 a commit dot pulled from the repository (GitHub mark) into the checkout tile; point 2 the gear builds, dependency packages drop in fresh; point 3 the test tile runs `Unit` first (fast stopwatch); loop: the commit walks the flow, the clock hand turns |
| T18-B | points | 18 | same kicker and title; bullets 4-5; same flow: point 4 the pass/fail badge lands on the pull request card; point 5 the clock lights (minutes, not hours: a short arc beside a long greyed arc) and the developer receives the result; loop as T18 |
| T19 | points | 19 | lead; bullets 1-3; figure (Visual Guidance): a broken `main` bar (orange, cracked) across the middle, three developer branches above it blocked from merging (dashed, orange crosses), a cross CI badge beside it; point 1 the three developers' pulls inherit the crack; point 2 a deploy rocket held at a gate; point 3 two repair routes: fix-forward (a wrench commit) and revert (an undo arrow), the crack closing; loop: the crack spreads to each branch, then is repaired |
| T19-B | points | 19 | same kicker and title; bullets 4-5; note `A passing build only confirms …` (the TR's closing line, whole); same figure: point 4 a padlock on the merge into main until the CI badge turns to a tick (branch protection); point 5 the GitHub Actions mark with a failing status check row; loop: badge cross → fix → tick |

Section 5 · Delivery & Artifacts
| id | layout | TR | content and figure |
|---|---|---|---|
| D5 | breaker 5 | | |
| T20 | points | 20 | lead; bullets 1-2; figure (Visual Guidance): one artifact box moving left to right through `Dev`, `Staging`, `Production`, a gate icon between Staging and Production; point 1 the gate closed with a person's hand on a release button (manual trigger); point 2 the gate open, the artifact passing on its own; loop: the artifact walks the row |
| T20-B | points | 20 | same kicker and title; bullets 3-4; same figure: point 3 one build gear producing one artifact (no second gear, a struck-out rebuild); point 4 the same artifact box, unchanged, in all three environments; loop as T20 |
| T21 | points | 21 | lead; bullets 1-2; figure (Visual Guidance): two parallel pipelines stacked: top `Continuous Delivery` with a manual approval icon (person + check) before a production server, bottom `Continuous Deployment` flowing straight into production; point 1 the top gate waits for a press; point 2 the bottom flows through with no person; loop: two tokens race, the top one waits at its gate |
| T21-B | points | 21 | same kicker and title; bullets 3-4; same figure: point 3 one shared test checklist feeding both pipelines; point 4 a full test-coverage meter on the bottom pipeline |
| T21-C | points | 21 | same kicker and title; bullets 5-6; same figure: point 5 release counters: the top pipeline releases on a button press, the bottom several releases in one day (calendar with several rocket marks); point 6 the manual approval stage tile present on top, absent below |
| T21-AN | analogy | 21 | **a software update, approved or automatic**, 3D: a person holding a phone that shows an update ready, tapping to approve it before it installs ↔ concept, 3D: the same update arriving on a phone that installs it on its own after the checks pass; no text |
| T23 | points | 23 | lead; bullets 1-2; figure (Visual Guidance): a single artifact box tagged `app:a1b2c3d` with an unbroken arrow passing through `Dev`, `Staging` and `Production`, the tag unchanged throughout; point 1 the build gear stamps the version tag once; point 2 the same box tested (checklist) in Staging, then promoted; loop: the box walks the arrow, tag fixed |
| T23-B | points | 23 | same kicker and title; bullets 3-4; same figure: point 3 a copy arrow (no gear on the way: a struck-out recompile); point 4 the Amazon S3 and Amazon ECR marks as the artifact store under the row |
| T23-C | points | 23 | same kicker and title; bullets 5-6; same figure: point 5 a config file per environment (URL and key icons) plugging into the same box; point 6 a match tick linking the tested box and the released box |
| T24 | points | 24 | lead; bullets 1-2; figure (Visual Guidance): three connected boxes `Dev`, `Staging`, `Production` with arrows and a promotion-gate icon between Staging and Production; point 1 Dev lit with frequent deploy ticks; point 2 Staging lit, a mirror icon pairing its configuration with Production |
| T24-B | points | 24 | same kicker and title; bullets 3-4; same figure: point 3 Production lit with users (people) and the gate (approval or tests); point 4 the CodePipeline mark over the row, each box a pipeline stage; loop: the artifact walks Dev → Staging → gate → Production |

Closing
| id | layout | content |
|---|---|---|
| S-QUIZ | quiz | the closing quiz frame (questions in notes, whole session) |
| S-TAKEAWAYS | takeaways | the five agenda titles |
| S-NEXT | next | CI/CD Pipelines in Practice (the TR's `Upcoming Session`, a theory session, rule 61) |
| S-THANKS / S-BEST | thanks | Thank You · All the Best |

No feedback slide (content rule 41 retired; Session 21's closing).

## Coverage check (every TR item → slide)

| TR | item | slide(s) |
|---|---|---|
| Recap / Agenda | 5 titles each (sub-lines in notes, R5) | S-RECAP, S-AGENDA, D1-D5 |
| 1 | Content; 4 bullets; analogy; guidance; notes | T01 / T01-B / T01-AN |
| 2 | Content; 4 bullets; guidance; notes | T02 / T02-B |
| 3 | Content; 4 bullets; guidance; notes | T03 |
| 4 | Content; 3 bullets; guidance; notes | T04 |
| 5 | Content; table; guidance; notes | T05 / T05-B |
| 6 | Content; 4 bullets; analogy; guidance; notes | T06 / T06-B / T06-AN |
| 7 | Content; 4 bullets; guidance; notes | T07 / T07-B |
| 8 | Content; 4 bullets; guidance; notes | T08 / T08-B |
| 9 | Content; 4 bullets; guidance; notes | T09 / T09-B |
| 11 | Content; 4 bullets; guidance; notes | T11 / T11-B |
| 12 | Content; 3 bullets; analogy; guidance; notes | T12 / T12-AN |
| 13 | Content; 3 bullets; guidance; notes | T13 |
| 14 | Content; 4 bullets; guidance; notes | T14 / T14-B |
| 15 | Content; table; 3 bullets; guidance; notes | T15 / T15-B |
| 17 | Content; 4 bullets; analogy; guidance; notes | T17 / T17-B / T17-AN |
| 18 | Content; 5 bullets; guidance; notes | T18 / T18-B |
| 19 | Content; 5 bullets; closing line; guidance; notes | T19 / T19-B |
| 20 | Content; 4 bullets; guidance; notes | T20 / T20-B |
| 21 | Content; 6 bullets; analogy; guidance; notes | T21 / T21-B / T21-C / T21-AN |
| 23 | Content; 6 bullets; guidance; notes | T23 / T23-B / T23-C |
| 24 | Content; 4 bullets; guidance; notes | T24 / T24-B |
| Key Takeaways / Upcoming | 5 titles / CI/CD Pipelines in Practice | S-TAKEAWAYS / S-NEXT |

## Narrative and pedagogy

The TR's order is the deck's order. Section 1 opens on the definition (one team writes and runs the code), then the
cost it removes (the divide, incentives pulling apart), what shared ownership looks like in practice, and a bridge to
the lifecycle (culture is the why, the lifecycle the how). Section 2 shows all eight stages as one loop, then walks
them in pairs (plan and code, build and test, release and deploy, operate and monitor), closing the loop back to
plan. Section 3 opens on the overwritten-work problem before naming Git, then commits and branches, merging,
pull requests as the review checkpoint, and the two branching workflows (trunk-based flagged as the one CI
assumes). Section 4 names CI against the unchecked merge, the loop it runs on every change, and the cost of a broken
main; its closing line hands over to delivery. Section 5 is the stage after CI: delivery versus deployment (the
interview trap: both are CD), build once and promote, and the three environments.

Framework per concept (PEDAGOGY 2): DevOps culture SCQA (situation: two teams; complication: the divide; question:
how to share it; answer: shared ownership); SDLC 4MAT (why a fixed sequence, what the stages are, how each pair works,
what if: the feedback loop); Git STAR (situation: many developers, one codebase; task: no lost work; action: commits,
branches, merges, PRs; result: traceable history); CI SCQA (an unchecked merge breaks main → build and test every
change); delivery Merrill (problem: rebuilds differ per environment → activation: CI's passing build → demonstration:
promotion → application: the environments).

Term ledger, in order of arrival: DevOps, shared ownership, feedback loop, automation (T01) → development-operations
divide, wall of confusion (T02) → blameless postmortem, on-call, CodePipeline, CodeDeploy (T03) → software delivery
lifecycle (T04) → the eight SDLC stages, artifact (T05) → backlog, user story, commit, repository, Jira, GitHub (T06)
→ unit and integration tests, CodeBuild (T07) → release, registry, Amazon ECR, environments (T08) → CloudWatch (T09)
→ Git, branch, pull request (T11) → hash, HEAD, main (T12) → fast-forward, merge conflict, merge commit (T13) → code
review, diff, required approvals, status checks (T14) → trunk-based, feature-branch, feature flags (T15) → CI, GitHub
Actions, Jenkins, GitLab CI (T17) → checkout, fast feedback (T18) → branch protection, fix-forward, revert (T19) →
continuous delivery, continuous deployment, build once, promotion (T20) → manual approval gate (T21) → version tag,
external configuration (T23) → staging mirrors production (T24). Three TR words arrive before their own slide, in the
TR's own text, and are kept: `pipelines` (TR 1 bullet 4, named fully in section 5), `artifact` (TR 5's table, defined
in its own row) and `pull request` (TR 11, a forward reference TR 14 explains). Nothing is reordered.

Analogies (5), each two real-time 3D scenes with no text: group project with one grade (T01), architect's blueprint
(T06), photographs and a second album (T12), restaurant checking each dish (T17), software update approved or
automatic (T21).

## Build notes (2026-11-24, as built)

- T05-B's eight rows ran under the player bar: engine table option `compact` added (types.ts + render.tsx, py-2
  rows), T05-B at size 15. Additive; other decks unchanged.
- Engine `LitPoints` (fx.tsx): a lit point whose icon is an official mark keeps a white tile with a brand ring (the
  blue GitHub Actions / Jira marks vanished on the solid blue fill). Shows on any deck's lit `img:` point next build.
- Engine icons added: `stop` (the ban in template orange, T07-B point; the engine `ban` is red, rule 51) and `photo`
  (a photo camera, builder d; T11-B's figure and point, since `snapshot` is a disk copy and `camera` a CCTV).
- T11 shows the GitHub / GitLab / Bitbucket row on T11 as well as T11-B (fills T11's empty foot, the TR 11 notes).
- T24 / T24-B tags read `Configuration` (TR word), the tile set above `Tests` / `Users`.
- Builder-chosen tags, all TR words or product names: Speed, Stability, Bad Code, Bad Infra, Approvals, Delayed,
  Postmortem, On-Call, Health, Alerts, Backlog, Criteria, Goals, Source, Dependencies, Artifact, Unit, Integration,
  Patching, Capacity, Incident, Metrics, Logs, Gate, Manual, Automatic, Rebuild, Promotion, Same Tests, Coverage,
  None, Frequency, Set-Up, Copy, URL, Credentials, Tested, Released, Deploys, Users, Teammate, Fix-Forward, Revert,
  Minutes, Hours. Drawn UI words on the PR page: Pull Request, Approve, Request Changes, Merge.
- Analogies, 9 s (h) / 8.4 s and 6 s (i) loops: classroom poster + one gold star ↔ operations room, one app, one green
  lamp; architect's blueprint + two bricklayers ↔ planner's card + stacking code blocks; photographer and two albums
  ↔ commits on main and a branch; kitchen pass (cook, head chef, waiter, one plate sent back) ↔ CI belt and tower
  into the Git repository; young man approving a phone update ↔ the docked phone installing after three test lights.

## Build

All text into `deck.json` (generated once from `tr.txt` by a scratchpad script, then `deck.json` is the source) and a
`stubs.tsx` placeholder for every custom figure. New icon names go into the engine module and new marks into
`slide-kit/assets/` FIRST. Technical figures on `@/engine/icons3d` + `@/engine/figkit` (references: Session 21
`custom/a.tsx`-`f.tsx`). Forked builders on private copies (`deck.mjs dev` on their own ports, never `build`), each
owning one custom file: `a` section 1; `b` T05-T07-B; `c` T08-T09-B; `d` T11, T11-B, T12, T13, T15-B; `e` T14, T14-B,
T17, T17-B; `f` T18-T19-B; `g` T20-T21-C; `k` T23-T24-B; analogies `h` (T01, T06, T12) and `i` (T17, T21). Merge,
`build`, `check` 0 FAIL, `perf` 0 FAIL, Firefox PASS, every slide screenshotted from the built file at step 0,
mid-build and held, and read for padding, overlaps, overflow, arrow ends, crowding and plain spots before reporting.
