# Kubernetes in Practice · slide-wise plan

STATUS: signed off by the user, 2026-11-23 ("Sign off, build it"); TR 16 and TR 22: table frame then picture frame; new official marks: fetch all

- **Session:** cloud computing session 21. Deck project at
  `/home/nxtwave/Desktop/webslides/Outputdecks/cloudcomputing/kubernetes_in_practice/` (the whole project outside the
  repo, rule of 2026-11-13; this plan stays here). Built with `deck-engine/`
  (`node deck.mjs build|check|perf /home/nxtwave/Desktop/webslides/Outputdecks/cloudcomputing/kubernetes_in_practice`)
  from a private engine copy in the scratchpad (the S18 lesson: `dev` and `validate` rewrite the shared
  `deck-engine/deck.config.json`; Session 20's builders are running from the same checkout today). Dev port 5291,
  builder forks 5391-5399. The `Kubernetes in Practice` row of `Outputdecks/cloudcomputing/course.json` gets its folder
  when built; nothing committed or pushed there unless asked.
- **Series match:** Sessions 14-20: `deck.json` + `custom/*.tsx` merged in `custom/index.tsx` (stubs first) +
  `images/`. Same opening and closing frames, breaker, points / table / analogy layouts, glossy 3D icons on white
  plinth tiles (`@/engine/icons3d` + `@/engine/figkit`), 3D analogies on `@/engine/three-stage` with Character Lab
  people and Session 16's shared `clock.tsx`.
- **Source:** `Reference ppt's/21. Kubernetes in Practice.docx.pdf`, extracted to `tr.txt` beside this plan.
  **TR numbering as printed:** slides 1-17, 19-22. There is no Slide 18; nothing is missing, only the number. TR N
  below is the TR's own number. **No screenshots** in the TR (`pdfimages` lists none); the console views the notes
  mention stay in the notes.
- **Official marks (rule 54), each in the white tile.** In `slide-kit/assets/` already: Kubernetes, HAProxy, Docker
  (`tech/`); the Kubernetes component icons from Session 20 (`tech/k8s/`: API server, scheduler, controller manager,
  etcd, kubelet, node, control plane, pod, Deployment, ReplicaSet, Service, endpoints, volume); Amazon EKS, AWS Secrets
  Manager, Parameter Store, Elastic Load Balancing, Application Load Balancer (`aws/`); Azure, Google Cloud.
  **To add** (question 2): from the same `kubernetes/community` icon set, ConfigMap, Secret, Ingress, Namespace,
  ResourceQuota, LimitRange; Azure Kubernetes Service (Microsoft's Azure architecture icons) and Google Kubernetes
  Engine (Google Cloud's product icons); the Traefik mark (Traefik Labs' own logo); AWS Fargate (AWS architecture
  icons). Generic things (padlock, file, folder, gauge, clock, phone, team, terminal, code) stay engine `i3d:` icons;
  names the module lacks go into the ENGINE module first.

## Mistakes from Sessions 13-20, built out from the first draft

Generate-slides standing corrections 1-17, content rules 53-61 and cloud course R1-R14 all hold. What came back as
review feedback on the last decks, and how this deck has it from the start:

| Earlier decks had | Built here from the first draft |
|---|---|
| Flat icons, bare icons on the stage (S13) | Glossy `Ico3D` / `Tile3D` icons and official marks, all on white plinth tiles, ≥ 20 design px equal padding |
| Point icon different from the figure's icon for the same thing (S14, S16) | **Each point's icon is the icon its figure draws for that thing** (the K8s component mark on both) |
| A visual and a table on one slide (S14, S15) | A table slide holds the table only; TR 2, 11, 13, 16 and 22's visuals get their own frame |
| No quiz until the end (S14-S16) | **Mid quiz `S-QUIZ-1` before D3**, plus the closing quiz |
| Diagonal connectors, heads by eye (S13, S15) | Orthogonal elbow `Wire`s from the box constants, tip on the target edge |
| A blocked path drawn as a normal arrow (S15) | A path that is refused is dashed and faded with an orange cross (TR 10 OOMKilled, TR 14 endpoint removal) |
| Crowded slides split only after review (S14, S16) | **Splits planned up front** at the TR's own bullet boundary: TR 1, 3, 4, 7, 8, 10, 13, 14, 15, 17, 20 |
| Last press lit the first item (S18 `useHot`) | Builders start the walk on the last item (S18 `c.tsx` `useBuild`) |
| Red failure marks (engine `cross` red) | Template orange for failure (rule 51), one meaning per slide |
| Highlighted rows nobody asked for (rule 60) | No table ring or highlight: none of this TR's tables asks for one |
| Lag on classroom PCs | Loops on the compositor only, `castSprite` with fixed `px`, `perf` 0 FAIL, Firefox PASS |

## Text policy (binding, same as Sessions 14-20)

1. Kicker = the TR `Heading`, title = the TR `Subheading`, in the TR's own case. The TR `Content` paragraph is the
   `lead`; bullets are points; a TR line after the bullets is the `note`; tables are tables.
2. Allowed edits are punctuation, letter case and layout only. A spaced em dash becomes a colon (TR 8 `Distinct from
   Linux kernel namespaces: groups objects, not processes`), or a comma where a colon would misread; the TR's typing
   slips are mended (`Analogy:A frozen` → `Analogy: A frozen`; `Log  level` → `Log level`; the doubled `a a padlock`
   in TR 2's guidance; PDF line-break hyphens rejoined: `control-plane`, `self-managed`); no mark ends a line (rule 36);
   figure tags capitalise every word (rule 56). Code, names and values keep their form: `kubectl`, `envFrom`,
   `valueFrom`, `etcd`, `kube-system`, `kube-public`, `default`, `shop.example.com`, `api.example.com`, `/orders`,
   `/cart`, `name.namespace.svc.cluster.local`, `500m`, `256Mi`, `OOMKilled`, `httpGet`, `tcpSocket`, `exec`,
   `periodSeconds`, `failureThreshold`, `initialDelaySeconds`, `http://pod-ip:8080/healthz`, `t=0s`, `maxSurge`,
   `maxUnavailable`, `rollout undo --to-revision=N`, `1 MiB`. Every word stays.
3. Too long → split at the TR's own bullet boundary into a second frame with the same kicker and title.
4. Speaker Notes → `notes`, verbatim, on every frame of a split. Visual Guidance → the figure spec. Analogy → its own
   analogy slide, the TR sentence in `notes`.
5. Figure tags use only TR words and product names. No invented numbers, names or values.
6. Recap, agenda and takeaways carry the five titles only (R5); breakers the title only; sub-lines in `notes`.

## Deck (58 frames)

Opening
| id | layout | content |
|---|---|---|
| S-WELCOME | brand | |
| S-TITLE | title | Kubernetes in Practice (R9) |
| S-RECAP | recap | previous: Kubernetes Fundamentals; Need for Orchestration · Kubernetes Architecture · Pods · Deployments & ReplicaSets · Services; presenter illustration (R6) |
| S-AGENDA | agenda | Configuration & Secrets · Ingress & Namespaces · Health & Self-Healing · Rolling Updates & Rollback · Managed Kubernetes |

Section 1 · Configuration & Secrets
| id | layout | TR | content and figure |
|---|---|---|---|
| D1 | breaker 1 | | |
| T01 | points | 1 | lead; bullets 1-2; figure (Visual Guidance): a container image tile (Docker mark on a sealed image box) and, separate, a ConfigMap tile and a Secret tile (K8s marks), elbow wires from all three into one Pod box; point 1 the ConfigMap opens to key rows (`Log Level`, `API URL` tags), point 2 the Secret opens to a padlocked row set (`Passwords`, `Tokens`, `Certificates`); loop: values ride into the pod |
| T01-B | points | 1 | same kicker and title; bullets 3-4; same figure: point 3 three source icons (literal, file, YAML manifest) feeding the ConfigMap and Secret; point 4 the pod's wire carries a name tag (`By Name`) while a value typed into the image is struck out (orange cross); loop as T01 |
| T01-AN | analogy | 1 | **common question paper with a centre slip**, 3D: one stack of identical printed papers on a table, an invigilator at each of two exam centres pasting a room-number slip on the same paper ↔ concept, 3D: one image box going to two environments, a different settings card clipped to each; no text |
| T02 | table | 2 | lead; Aspect / ConfigMap / Secret, 4 rows; header icons ConfigMap and Secret marks, row icons |
| T02-B | points | 2 | same kicker and title; bullets 1-3; figure (Visual Guidance): two-column icon strip: ConfigMap with an open padlock, Secret with a padlock tagged `Base64, Not Encrypted`; point 1 an etcd mark with an encryption shield switching the Secret's padlock to closed, point 2 a `kubectl describe` terminal showing the Secret's values hidden, point 3 the ConfigMap padlock staying open; loop: the padlocks pulse |
| T03 | points | 3 | lead; bullets 1-2; figure (Visual Guidance): split: a ConfigMap/Secret tile at the top; left wire into an env var list inside a container, right wire into a mounted folder of files; point 1 lights the left path, point 2 the right; loop: keys ride both wires |
| T03-B | points | 3 | same kicker and title; bullets 3-4; same figure: point 3 the source value changes, the env list stays on the old value (frozen padlock) until the container restarts; point 4 the mounted file updates at once (kubelet sync arrow); loop: change, sync, restart |
| T04 | points | 4 | lead; bullets 1-2; figure (Visual Guidance): flow: AWS Secrets Manager mark (Parameter Store mark below it) → CSI Driver tile → mounted volume inside a Pod box; point 1 a rotation clock and an audit log on the Secrets Manager side, point 2 the SecretProviderClass inside a namespace box, a pod in another namespace refused (orange cross); loop: a secret rides the flow |
| T04-B | points | 4 | same kicker and title; bullet 3; note `With configuration externalized safely …` (the TR's closing line, whole); same figure: rotation on, a poll clock on the CSI driver refreshes the mounted file while the pod keeps running (no restart); loop: rotate, poll, refresh |

Section 2 · Ingress & Namespaces
| id | layout | TR | content and figure |
|---|---|---|---|
| D2 | breaker 2 | | |
| T05 | points | 5 | lead; 3 points; figure (Visual Guidance): three plinth tiles in a row: Ingress (K8s Ingress mark with a funnel), Namespaces (fenced partitions), Requests/Limits (gauge), each with its one-word tag; point N lights its tile; loop: traffic drops into the funnel, the fences hold, the gauge needle moves |
| T06 | points | 6 | lead; 3 points; figure (Visual Guidance): external traffic (Internet mark) arrow into one Ingress box, splitting by rules into three Service boxes (K8s Service marks) behind it; point 1 rule rows (host, path) light; point 2 three separate balancer tiles (ELB marks) collapse to one; point 3 a controller tile switches the Ingress on (without it the wires stay dashed); loop: requests split across the services |
| T06-AN | analogy | 6 | **office receptionist**, 3D: a lobby with a reception desk, visitors arriving one after another, the receptionist pointing each to a different lift / floor ↔ concept, 3D: requests arriving at one Ingress gate and leaving to three services; no text |
| T07 | points | 7 | lead; bullets 1-3; figure (Visual Guidance): flow: client → Ingress controller pod (AWS Load Balancer Controller, HAProxy and Traefik marks as the options) → routing table (host and path rows) → matched Service → Pod; point 2 `shop.example.com` and `api.example.com` routed to two services; point 3 `/orders` and `/cart` on one domain to two services; loop: requests walk the table |
| T07-B | points | 7 | same kicker and title; bullets 4-5; same flow: point 4 a padlocked HTTPS request unlocked at the controller and plain HTTP onward to the pods; point 5 the Ingress object on EKS turning into an Application Load Balancer (ALB mark) at the front; loop as T07 |
| T08 | points | 8 | lead; bullets 1-2; figure (Visual Guidance): a cluster boundary box holding three namespace boxes `dev`, `staging`, `prod`, each with its own pod and service icons, the same pod name in two of them; point 1 the Linux-process namespace (a process icon) set aside, point 2 the three built-in namespaces `default`, `kube-system`, `kube-public` shown as tabs; loop: pods breathe inside their namespaces |
| T08-B | points | 8 | same kicker and title; bullets 3-4; same figure: point 3 pods and services light inside the namespaces; point 4 node and persistent volume tiles (K8s node and volume marks) sit outside every namespace, on the cluster edge |
| T08-AN | analogy | 8 | **school classrooms with their own registers**, 3D: one school building, three classrooms side by side, a teacher in each marking an attendance register, two students with the same name in different rooms ↔ concept, 3D: one cluster with three namespaces holding same-named pods; no text |
| T09 | points | 9 | lead; 3 points; figure (Visual Guidance): two namespace boxes `dev` and `prod`, each with pods and a team icon; a dashed elbow wire between them tagged `name.namespace.svc.cluster.local`; point 1 each team inside its own box; point 2 the DNS wire lights and a request rides it; point 3 a quota gauge on each box |
| T10 | points | 10 | lead; bullets 1-2; figure (Visual Guidance): a node-capacity bar; two pods stacked on it, the request part dark (guaranteed) and the limit part light (ceiling); point 1 the scheduler places a third pod only where free requested capacity remains, a full node refused (orange cross); point 2 a pod's CPU reaches its ceiling and is throttled (a squeezed bar, still running); loop: usage rises and falls under the ceiling |
| T10-B | points | 10 | same kicker and title; bullets 3-4; same figure: point 3 a container's memory crosses its limit, `OOMKilled` (orange cross) and restarted; point 4 the units `500m` and `256Mi` tag the bars |
| T10-AN | analogy | 10 | **hostel mess plates**, 3D: a mess counter where a server gives each student one full plate and stops a student reaching for a third plate ↔ concept, 3D: a pod's bar filling to its request, then stopped at its limit; no text |
| T11 | table | 11 | lead; Control / Scope / Effect, 3 rows; row icons Request, Limit, ResourceQuota (K8s quota mark) |
| T11-B | lead | 11 | lead = the TR's closing line (`Ingress decides who can reach the cluster …`, whole); figure: the section's three controls as one picture: Ingress at the cluster door, namespaces inside the cluster, a quota gauge on each namespace; the line's three clauses light in turn (reach, share, use); loop: the walk repeats |

Mid-deck
| id | layout | content |
|---|---|---|
| S-QUIZ-1 | quiz | mid-deck quiz (questions in notes, drawn from sections 1-2) |

Section 3 · Health & Self-Healing
| id | layout | TR | content and figure |
|---|---|---|---|
| D3 | breaker 3 | | |
| T12 | points | 12 | lead; 3 points; figure (Visual Guidance): a timeline with three probe tiles, Startup first, then Liveness and Readiness gated behind it; point 1 a hung container (frozen) restarted by liveness; point 2 a not-ready pod with its traffic held back (dashed wire, orange cross); point 3 the startup gate holding the other two; loop: the timeline replays |
| T12-AN | analogy | 12 | **frozen phone screen**, 3D: a person holding a phone whose screen is lit but frozen, taps it, nothing responds ↔ concept, 3D: a container that looks running, a probe tap returns nothing; no text |
| T13 | table | 13 | lead; Probe Mechanism / How It Checks / Manifest Field, 3 rows; row icons HTTP, socket, terminal |
| T13-B | points | 13 | same kicker and title; bullets 1-3; figure (Visual Guidance): a pod manifest snippet (code panel, real YAML: `livenessProbe` with `httpGet`, `periodSeconds`, `failureThreshold`, `initialDelaySeconds`); point N highlights its own field (blue); loop: a check pulse ticks beside the snippet every period |
| T14 | points | 14 | lead; bullets 1-3; figure (Visual Guidance): a horizontal timeline `t=0s` → `t=40s` marking each probe check; point 1 the start and the startup gate; point 2 three timed-out checks at `10s`, `20s`, `30s` (orange marks); point 3 the restart event of the container only |
| T14-B | points | 14 | same kicker and title; bullets 4-5; note `The readiness gate seen here …` (the TR line, whole); same timeline with a Service endpoints lane: point 4 the pod leaves the endpoints (dashed, orange cross), no restart; point 5 the container passes and the pod rejoins (tick) |

Section 4 · Rolling Updates & Rollback
| id | layout | TR | content and figure |
|---|---|---|---|
| D4 | breaker 4 | | |
| T15 | points | 15 | lead; bullets 1-2; figure (Visual Guidance): traffic-split bar chart, an `Old` bar and a `New` bar; point 1 Recreate: the old bar drops to zero before the new rises (a gap, orange); point 2 RollingUpdate: the old bar shrinks while the new grows, no gap; loop: the rollout replays |
| T15-B | points | 15 | same kicker and title; bullets 3-4; same chart: point 3 a drawn Deployment rollout panel (EKS mark) showing the progress; point 4 a client request line kept green across the whole rollout |
| T15-AN | analogy | 15 | **highway repaving one lane at a time**, 3D: a road crew with a paver resurfacing one lane, cones closing it, cars flowing in the other lanes, then the next lane ↔ concept, 3D: pods replaced lane by lane while requests keep flowing; no text |
| T16 | table | 16 | lead; Setting / Meaning / 6 replicas, 25% example, 2 rows |
| T16-B | figure | 16 | same kicker and title; no new text (the TR has no bullets here); figure (Visual Guidance) full width: 6 pod icons; 2 extra new pods appear briefly (8 total) while 1 old pod is taken down at a time, the old pods blue and the new ones green per the TR; tags `maxSurge` and `maxUnavailable` from the table; loop: the walk until all 6 are new |
| T17 | points | 17 | lead; bullets 1-2; figure (Visual Guidance): the T15 chart in reverse: the new bar shrinking back to zero while the old bar grows; point 1 a `kubectl rollout history` terminal listing revision numbers, point 2 `kubectl rollout undo` sending it back one revision |
| T17-B | points | 17 | same kicker and title; bullets 3-4; same figure: point 3 `--to-revision=N` jumping to an older revision; point 4 the old ReplicaSet (K8s rs mark) scaling up as the bad one scales down; loop: the reversal |

Section 5 · Managed Kubernetes
| id | layout | TR | content and figure |
|---|---|---|---|
| D5 | breaker 5 | | |
| T19 | points | 19 | lead; 4 points; figure (Visual Guidance): two columns: self-managed stack with a team icon over every Kubernetes component, managed stack with a provider icon over only the control plane; point 3 the EKS, AKS and GKE marks; point 4 the node rows with workloads in both columns |
| T20 | points | 20 | lead; bullets 1-2; figure (Visual Guidance): a control-plane box (API server, etcd, scheduler, controller manager marks) tagged `Provider-Managed`, wired to a worker-node box tagged `Customer-Managed`; point 1 a patch and HA badge on the control plane; point 2 manifests and add-ons on the customer side, the Fargate mark as the serverless option |
| T20-B | points | 20 | same kicker and title; bullets 3-4; same figure: point 3 a `kubectl` terminal wired to the single API server endpoint; point 4 a drawn EKS cluster panel with the endpoint field |
| T20-AN | analogy | 20 | **rented flat**, 3D: a building whose owner tends the lift and water tank, a tenant inside arranging their own furniture ↔ concept, 3D: the provider tending the control plane, the team placing its apps on the nodes; no text |
| T21 | table | 21 | lead; Service / Provider / Node Provisioning, 3 rows; row icons the EKS, AKS and GKE marks (the Visual Guidance's logo row, set on the table's own rows) |
| T22 | table | 22 | lead; Factor / Self-Managed / Managed (EKS/AKS/GKE), 4 rows |
| T22-B | figure | 22 | same kicker and title; no new text; figure (Visual Guidance) full width: two stacked bars side by side, self-managed tall on the effort axis, managed tall on the cost axis; loop: the bars grow and settle |

Closing
| id | layout | content |
|---|---|---|
| S-QUIZ | quiz | the closing quiz frame (questions in notes, whole session) |
| S-TAKEAWAYS | takeaways | the five agenda titles |
| S-NEXT | next | DevOps & CI/CD Fundamentals (the TR's `Upcoming Session`, a theory session, rule 61) |
| S-THANKS / S-BEST | thanks | Thank You · All the Best |

## Coverage check (every TR item → slide)

| TR | item | slide(s) |
|---|---|---|
| Recap / Agenda | 5 titles each (sub-lines in notes, R5) | S-RECAP, S-AGENDA, D1-D5 |
| 1 | Content; 4 bullets; analogy; guidance; notes | T01 / T01-B / T01-AN |
| 2 | Content; table; 3 bullets; guidance; notes | T02 / T02-B |
| 3 | Content; 4 bullets; guidance; notes | T03 / T03-B |
| 4 | Content; 3 bullets; closing line; guidance; notes | T04 / T04-B |
| 5 | Content; 3 bullets; guidance; notes | T05 |
| 6 | Content; 3 bullets; analogy; guidance; notes | T06 / T06-AN |
| 7 | Content; 5 bullets; guidance; notes | T07 / T07-B |
| 8 | Content; 4 bullets; analogy; guidance; notes | T08 / T08-B / T08-AN |
| 9 | Content; 3 bullets; guidance; notes | T09 |
| 10 | Content; 4 bullets; analogy; guidance; notes | T10 / T10-B / T10-AN |
| 11 | Content; table; closing line; guidance; notes | T11 / T11-B |
| 12 | Content; 3 bullets; analogy; guidance; notes | T12 / T12-AN |
| 13 | Content; table; 3 bullets; guidance; notes | T13 / T13-B |
| 14 | Content; 5 bullets; closing line; guidance; notes | T14 / T14-B |
| 15 | Content; 4 bullets; analogy; guidance; notes | T15 / T15-B / T15-AN |
| 16 | Content; table; guidance; notes | T16 / T16-B |
| 17 | Content; 4 bullets; guidance; notes | T17 / T17-B |
| 19 | Content; 4 bullets; guidance; notes | T19 |
| 20 | Content; 4 bullets; analogy; guidance; notes | T20 / T20-B / T20-AN |
| 21 | Content; table; guidance; notes | T21 |
| 22 | Content; table; guidance; notes | T22 / T22-B |
| Key Takeaways / Upcoming | 5 titles / DevOps & CI/CD Fundamentals | S-TAKEAWAYS / S-NEXT |

## Narrative and pedagogy

The TR's order is the deck's order. Section 1 opens on the cost (one fixed image, many environments) and gives the two
objects that hold settings outside it, how they differ in storage, how a pod reads them, and the EKS bridge to Secrets
Manager. Section 2 frames three controls a multi-service cluster needs (T05), then takes them in that order: Ingress
(why, then how a controller makes it real), namespaces (what, then why), requests and limits, quotas, closing on the
TR's one-line summary of all three. Section 3 starts from the gap in Session 20's restart policy (a hung process does
not exit), names the three probes, how they run, and traces one failure on a timeline. Section 4 shows the two update
strategies, the two fields that pace a rolling update, and rollback as the same mechanism reversed. Section 5 moves the
control plane to a provider: what moves, what stays, the three services, and the trade-off.

Term ledger, in order of arrival: pod, Deployment, ReplicaSet, Service, LoadBalancer, etcd, kubelet, restart policy
(S20) → ConfigMap, Secret (T01) → base64, etcd encryption (T02) → env var, volume mount (T03) → CSI Driver,
SecretProviderClass, namespace-scoped (T04) → Ingress, namespace, request, limit, quota (T05, named in one line each) →
Ingress controller, host / path routing, TLS termination, Application Load Balancer (T06-T07) → namespace in full (T08)
→ cross-namespace DNS (T09) → millicores, mebibytes, OOMKilled (T10) → ResourceQuota (T11) → liveness, readiness,
startup probe (T12) → probe mechanisms and thresholds (T13) → Recreate, RollingUpdate (T15) → maxSurge,
maxUnavailable (T16) → revision history, rollout undo (T17) → self-managed, managed (T19) → EKS, AKS, GKE, Fargate
(T19-T21). Two TR words arrive before their own slide, in the TR's own text, and are kept: `namespace-scoped` (TR 4,
a forward reference its own closing line points at) and `rolling update` (TR 14's closing line, a bridge to section 4).
Nothing is reordered.

Analogies (7), each two real-time 3D scenes with no text: exam paper and centre slip (T01), office receptionist (T06),
school classrooms and registers (T08), hostel mess plates (T10), frozen phone screen (T12), highway repaving (T15),
rented flat (T20).

## Build notes (2026-11-23, as built)

- T20 bullet 2 split at the TR's own comma into two points lighting together (`at` 2): `Customer still manages workload
  manifests and add-ons` / `Plus worker nodes unless a serverless option such as Fargate is chosen` (R7 two-line limit).
- T07, T07-B and T09 points column widened to 600 (R7); T21 table draws its marks as logo tiles.
- T13-B's snippet shows `initialDelaySeconds:` with no value: the TR gives no number, none invented.
- New engine icon `folder` (builder a, TR 3's mounted directory); R8.4 exemption extended with kubelet, kubectl, rollout.
- Result: 58 slides, `check` 0 FAIL (1 WARN: the single word `exec`), `perf` 0 FAIL (2 WARN: T07/T07-B idle 8% / 6%
  of a core against 6%), pristine OK, Firefox PASS.

## Build

All text into `deck.json` (generated once from `tr.txt` by a scratchpad script, then `deck.json` is the source) and a
`stubs.tsx` placeholder for every custom figure. New icon names and the Kubernetes marks go into the engine module and
`slide-kit/assets/` FIRST, before any figure is drawn. Technical figures on `@/engine/icons3d` + `@/engine/figkit`
(references: Session 18 `custom/a.tsx`-`f.tsx`). Forked builders on private copies (`deck.mjs dev` on their own ports,
never `build`), each owning one custom file: section 1 (`a`), section 2 Ingress + namespaces T05-T09 (`b`), section 2
compute T10-T11-B (`c`), section 3 (`d`), section 4 (`e`), section 5 (`f`), and the seven 3D analogies over three files
(`h` T01 + T06 + T08, `i` T10 + T12, `j` T15 + T20). Merge, `build`, `check` 0 FAIL, `perf` 0 FAIL, Firefox PASS,
every slide screenshotted from the built file at step 0, mid-build and held, and read for padding, overlaps,
overflow, arrow ends, crowding and plain spots before reporting.
