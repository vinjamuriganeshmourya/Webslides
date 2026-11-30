# Kubernetes Fundamentals · slide-wise plan

STATUS: signed off by the user, 2026-11-23 ("Sign off, build it"); question 2: water tank, notes verbatim; question 3: official Kubernetes component icons

- **Session:** cloud computing session 20. Deck project at
  `/home/nxtwave/Desktop/webslides/Outputdecks/cloudcomputing/kubernetes_fundamentals/` (the whole project outside the
  repo, rule of 2026-11-13; this plan stays here). Built with `deck-engine/`
  (`node deck.mjs build|check|perf /home/nxtwave/Desktop/webslides/Outputdecks/cloudcomputing/kubernetes_fundamentals`)
  from a private engine copy in the scratchpad (the S18 lesson: `dev` and `validate` rewrite the shared
  `deck-engine/deck.config.json`). Dev port 5290, builder forks 5381-5389. The `Kubernetes Fundamentals` row of
  `Outputdecks/cloudcomputing/course.json` gets its folder when built; nothing committed or pushed there unless asked.
- **Series match:** Sessions 14-18 as corrected in their review rounds: `deck.json` + `custom/*.tsx` merged in
  `custom/index.tsx` (stubs first) + `images/`. Same opening and closing frames, breaker, points / table / analogy
  layouts, glossy 3D icons on white plinth tiles (`@/engine/icons3d` + `@/engine/figkit`), 3D analogies on
  `@/engine/three-stage` with Character Lab people and Session 16's shared `clock.tsx`.
- **Source:** `Reference ppt's/20. Kubernetes Fundamentals.pdf`, extracted to `tr.txt` beside this plan.
  **TR numbering as printed:** slides 1-7, 9-12, 14-22. There is no Slide 8 and no Slide 13; nothing is missing, only
  the numbers. TR N below is the TR's own number. **No screenshots** in the TR (`pdfimages` lists none); TR 17's
  "screenshot-style mock" of the EKS console is drawn, not captured.
- **Official marks (rule 54), each in the white tile.** In `slide-kit/assets/` already: Kubernetes, containerd, Docker
  (`tech/`); Amazon EKS, Elastic Load Balancing, EC2, Users, Client, Server, Internet (`aws/`).
  **To add** (question 3): the Kubernetes project's own component icons (`kubernetes/community` repo, `icons/svg`,
  unlabeled): API server, scheduler, controller manager, etcd, kubelet, kube-proxy, node, control plane, pod,
  deployment, ReplicaSet, service, endpoints; and the CoreDNS and etcd project marks (CNCF artwork repo), into
  `slide-kit/assets/tech/k8s/` with their licence recorded. Generic things (engineer's terminal, YAML file, network
  rules, logs, clock) stay engine `i3d:` icons; names the module lacks go into the ENGINE module first.

## Mistakes from Sessions 13-18, built out from the first draft

Generate-slides standing corrections 1-17, content rules 53-61 and cloud course R1-R14 all hold. What came back as
review feedback on the last decks, and how this deck has it from the start:

| Earlier decks had | Built here from the first draft |
|---|---|
| Flat icons, bare icons on the stage (S13) | Glossy `Ico3D` / `Tile3D` icons and official marks, all on white plinth tiles, ≥ 20 design px equal padding |
| Point icon different from the figure's icon for the same thing (S14, S16) | **Each point's icon is the icon its figure draws for that thing** (the K8s component mark on both) |
| A visual and a table on one slide (S14, S15) | A table slide holds the table only; TR 11's flow diagram gets its own frame (T11-B) |
| No quiz until the end (S14-S16) | **Mid quiz `S-QUIZ-1` before D4**, plus the closing quiz |
| Diagonal connectors, heads by eye (S13, S15) | Orthogonal elbow `Wire`s from the box constants, tip on the target edge |
| A blocked path drawn as a normal arrow (S15) | A path that never arrives is dashed and faded with an orange cross (TR 19 "never routable from outside") |
| Crowded slides split only after review (S14, S16) | **Splits planned up front** at the TR's own bullet boundary: TR 1 (also at its sentence boundary), 2, 3, 5, 9, 14, 15, 16, 17, 22 |
| Last press lit the first item (S18 `useHot`) | Builders start the walk on the last item (S18 `c.tsx` `useBuild`) |
| Red failure marks (engine `cross` red) | Template orange for failure (rule 51), one meaning per slide |
| Highlighted rows nobody asked for (rule 60) | Only where the TR asks: TR 12's `Policy` column (`ringCol`) |
| Lag on classroom PCs | Loops on the compositor only, `castSprite` with fixed `px`, `perf` 0 FAIL, Firefox PASS |

## Text policy (binding, same as Sessions 14-18)

1. Kicker = the TR `Heading`, title = the TR `Subheading`, in the TR's own case. The TR `Content` paragraph is the
   `lead`; bullets are points; a TR line after the bullets is the `note`; tables are tables.
2. Allowed edits are punctuation, letter case and layout only. A spaced em dash becomes a colon (TR 4 `first lands on
   the API server: the only direct entry point`, TR 9 `That wrapper is the Pod: the smallest deployable unit`), or a
   comma where a colon would misread (TR 1 `reconnects them as they move, without a human issuing each command`); the
   TR's typing slips are mended (`6 seconds,then` → `6 seconds, then`; `success(default)` → `success (default)`;
   PDF line-break hyphens rejoined: `self-healing`, `web-deployment-7d9f8c7b67-q8z1n`, `kube-proxy`); no mark ends a
   line (rule 36); figure tags capitalise every word (rule 56). Code, names and values keep their form: `kubectl`,
   `etcd`, `containerd`, `kube-proxy`, `deployment.yaml`, `6443`, `2379`, `2380`, `30000–32767`,
   `service-name.namespace.svc.cluster.local`, `iptables`, `IPVS`, the pod names. Every word stays.
3. Too long → split at the TR's own bullet boundary into a second frame with the same kicker and title.
4. Speaker Notes → `notes`, verbatim, on every frame of a split. Visual Guidance → the figure spec. Analogy → its own
   analogy slide, the TR sentence in `notes`.
5. Figure tags use only TR words and product names. No invented numbers, names or values.
6. Recap, agenda and takeaways carry the five titles only (R5); breakers the title only; sub-lines in `notes`.

## Deck (52 frames)

Opening
| id | layout | content |
|---|---|---|
| S-WELCOME | brand | |
| S-TITLE | title | Kubernetes Fundamentals (R9) |
| S-RECAP | recap | previous: Building with Containers; Writing a Dockerfile · Layers & Caching · Image Optimization · Container Configuration · Multi-Container Apps & Registries; presenter illustration (R6) |
| S-AGENDA | agenda | Need for Orchestration · Kubernetes Architecture · Pods · Deployments & ReplicaSets · Services |

Section 1 · Need for Orchestration
| id | layout | TR | content and figure |
|---|---|---|---|
| D1 | breaker 1 | | |
| T01 | lead | 1 | lead = the TR Content's first sentence (the problem); figure (Visual Guidance), 1080 wide: left, one engineer (laptop) typing docker commands at one host tile with a terminal, a couple of containers on it; right, the same engineer facing a grid of many host tiles with containers, overwhelmed (alert badges, stopped containers); step 2 an elbow wire from the grid to one automated controller tile (Kubernetes mark); loop: the left side calm, the right side piling up until the controller takes over |
| T01-B | points | 1 | lead = the Content's second sentence (the definition); bullets 1-2; figure: the controller (Kubernetes mark) over a row of host tiles; point 1 a container drops onto the least-loaded host, point 2 a stopped container (orange cross) is replaced; loop: containers land and restart without the engineer |
| T01-C | points | 1 | same kicker and title; bullets 3-4; the same hosts with the controller: point 3 hosts gain and lose containers as a demand gauge rises and falls; point 4 a container moves host and its network wire re-attaches; loop: scale and move |
| T01-AN | analogy | 1 | **traffic constable vs city signals**, 3D: one constable directing cars by hand at one junction ↔ a city grid of junctions whose signals change in sync, cars flowing through each; no text |
| T02 | points | 2 | lead; bullets 1-3; figure (Visual Guidance): a timeline strip, a traffic spike rising across the top; lane 1 `Manual`: an orange delay bar before the engineer notices and launches containers; lane 2 `Automated`: containers launch at the spike; point N lights the failure point it names (placement, health, scaling) on the manual lane; loop: the spike replays, the automated lane answers at once |
| T02-B | points | 2 | same kicker and title; bullets 4-5; note `Kubernetes (K8s) is the orchestration platform …` (the TR's closing line, whole); figure: point 4 a new image rolling across several hosts with a gap (downtime) on the manual path; point 5 a container moves host and a static link to its old address breaks (dashed, orange cross); the note lights the Kubernetes mark inside the Amazon EKS mark; loop: the rollout and the broken link |

Section 2 · Kubernetes Architecture
| id | layout | TR | content and figure |
|---|---|---|---|
| D2 | breaker 2 | | |
| T03 | points | 3 | lead; bullets 1-2; figure (Visual Guidance): two side-by-side boxes, `Control Plane` with four stacked component tiles (API server, scheduler, controller manager, etcd marks), `Node` with three (kubelet, container runtime / containerd, kube-proxy); elbow wires from the control-plane box into the node box; point N lights its component; loop: a lit component walks |
| T03-B | points | 3 | same kicker and title; bullets 3-5; the same figure fully drawn; point 3 the controller manager, point 4 etcd, point 5 the three node tiles together; loop as T03 |
| T03-AN | analogy | 3 | **school principal and teachers**, 3D: a principal at an office desk with a timetable board assigning classes ↔ teachers walking into classrooms and teaching students; no text |
| T04 | points | 4 | lead; 4 points; figure (Visual Guidance): the control-plane box zoomed, API server tile at the centre with elbow wires out to etcd, scheduler and kubelet; an operator's `kubectl` request arriving on `HTTPS` `6443` (tag from the TR); point 2 a lock check (authenticate, authorize), point 3 the spec written into etcd, point 4 every other component's wire passes through the API server; loop: a request rides in and out |
| T05 | points | 5 | lead; bullets 1-2; figure (Visual Guidance): a new pod saved via the API server, the scheduler watching it and assigning a node; point 2 three node tiles scored (resource bars, affinity, taint marks) and the best one chosen (tick); loop: pods placed one after another |
| T05-B | points | 5 | same kicker and title; bullets 3-4; figure: the controller manager tile with a circular reconcile arrow beside it, `Desired` vs `Actual`; point 4 a node fails (orange cross), its pods leave and reappear on the healthy nodes; loop: the reconcile arrow turns |
| T06 | points | 6 | lead; 4 points; figure (Visual Guidance): the etcd database mark at the centre of the control-plane box, a two-way wire to the API server only; point 1 object rows (pods, services, configs, secrets) inside it; point 2 three etcd members replicating (Raft); point 3 the ports `2379` client and `2380` peer on the wires; point 4 the store emptied and the cluster greyed (orange cross); loop: writes ride in and replicate |
| T07 | points | 7 | lead; 4 points; figure (Visual Guidance): the node box expanded: kubelet wired upward to the API server, the container runtime (containerd mark) launching container icons, kube-proxy beside a network-rules icon; point 4 a health heartbeat riding up to the API server; loop: containers start, heartbeats ride up |

Section 3 · Pods
| id | layout | TR | content and figure |
|---|---|---|---|
| D3 | breaker 3 | | |
| T09 | points | 9 | lead (two sentences); bullets 1-2; figure (Visual Guidance): one `Pod` box with two container boxes inside, a shared network interface (one IP tag) crossing both; point 1 the pod wraps the containers, point 2 the shared IP lights |
| T09-B | points | 9 | same kicker and title; bullets 3-4; same figure: point 3 a shared volume crossing both containers; point 4 the scheduler moves the whole pod, a bare container on its own is refused (orange cross); loop: data rides the shared volume |
| T09-AN | analogy | 9 | **PG room shared by flatmates**, 3D: one PG room with one door number, two flatmates sharing the same kitchen, cooking side by side ↔ concept, 3D: one pod with two containers sharing one IP and one volume; no text |
| T10 | points | 10 | lead; 3 points; figure (Visual Guidance): a pod box with the main app container and a smaller sidecar (log shipper) beside it, an arrow through the shared volume; point 2 an init container runs and finishes (tick) before the app starts; point 3 an ambassador container proxying the app's outbound calls; loop: log lines ride to the sidecar |
| T11 | table | 11 | lead; Phase / Meaning, 5 rows, row icons |
| T11-B | lead | 11 | lead = the TR's closing line (`Pod myapp-7f9c6d8b45-k2p9q pulls a 180 MB image in about 6 seconds, then moves to Running once its container starts`); figure (Visual Guidance): left-to-right flow, `Pending` → `Running` → `Succeeded` / `Failed`, `Unknown` as a side branch from `Running`; the pod named on a tile rides the flow, its image pull filling a bar in `Pending`; loop: the pod walks the phases |
| T12 | table | 12 | lead; Policy / Behaviour / Typical Use, 3 rows; row icons server, gear, flask (the TR's); **`Policy` column ringed** (the TR asks) |

Mid-deck
| id | layout | content |
|---|---|---|
| S-QUIZ-1 | quiz | mid-deck quiz (questions in notes, drawn from sections 1-3) |

Section 4 · Deployments & ReplicaSets
| id | layout | TR | content and figure |
|---|---|---|---|
| D4 | breaker 4 | | |
| T14 | points | 14 | lead; bullets 1-2; figure (Visual Guidance): a `deployment.yaml` file tile feeding a Deployment box (K8s deployment mark), a row of pod icons, a looping arrow `Continuously Enforced` from the pods back to the Deployment; point 1 the file's replica and image lines light; point 2 a `kubectl apply` terminal submits it; loop: the enforce arrow turns |
| T14-B | points | 14 | same kicker and title; bullets 3-4; same figure: point 3 a one-time command fades while the declared state stays; point 4 the Deployment creates its ReplicaSet box (owner link); loop as T14 |
| T14-AN | analogy | 14 | **water tank with an automatic motor switch** (question 2), 3D: a rooftop tank, the level drops as taps run, the switch trips the motor and the tank refills to full ↔ concept, 3D: a row of pods, one disappears, the controller restores the count; no text |
| T15 | points | 15 | lead; bullets 1-3; figure (Visual Guidance): the architecture picture reused small, with a ReplicaSet box overlaid between the Deployment and three pod icons, a looping `Reconcile` arrow; point 1 the label selector matching the three pods (tag chips on the pods), point 2 the loop compares counts, point 3 a missing pod is created from the pod template |
| T15-B | points | 15 | same kicker and title; bullets 4-5; same figure: point 4 an extra matching pod is terminated; point 5 the Deployment → ReplicaSet → pods chain, the Deployment never wired to pods directly; loop: reconcile |
| T16 | points | 16 | lead; bullets 1-3; figure (Visual Guidance): timeline strip `T0` → `T3` with the TR's pod names; three pod tiles under `web-deployment`; T0 `web-deployment-7d9f8c7b67-x4k2p` deleted at `42 Seconds`; T1 the ReplicaSet sees `2` against `3`; loop: the gap appears and is seen |
| T16-B | points | 16 | same kicker and title; bullets 4-5; note `Within seconds the count returns to three …` (the TR line, whole); same strip: T2 the scheduler places the new pod on a healthy node `Within 5 Seconds`; T3 the kubelet pulls the image and `web-deployment-7d9f8c7b67-q8z1n` runs; the count back at `3` (tick) |
| T17 | points | 17 | lead; bullets 1-2; figure (Visual Guidance): a drawn EKS console Workloads tab (EKS mark, a table with `web-deployment`, `Desired` and `Current` columns); point 1 a `kubectl scale … --replicas=5` terminal sends the command and the counts climb to `5` and `5`; point 2 the two columns lit |
| T17-B | points | 17 | same kicker and title; bullets 3-4; note `Pods kept alive this way …` (the TR line, whole); figure: two ReplicaSet rows, old and new image tags; pods swap gradually, old row scaling down as the new one scales up; loop: the rolling swap |

Section 5 · Services
| id | layout | TR | content and figure |
|---|---|---|---|
| D5 | breaker 5 | | |
| T18 | points | 18 | lead (two sentences); 4 points; figure (Visual Guidance): pods whose IP tags are crossed out and replaced as they restart, a stable `Service` box in front with a selector wire to the pod set; point N lights its type or the selector (ClusterIP inside, NodePort on a node edge, LoadBalancer with the ELB mark outside); loop: pod IPs churn, the Service address stays |
| T19 | points | 19 | lead; 4 points; figure (Visual Guidance): one ClusterIP box with a fixed virtual IP tag, wires fanning out to three pod icons; point 3 a database and a cache pod calling it from inside; point 4 an outside client's dashed path ends at the cluster edge with an orange cross; loop: pods swap behind the fixed IP |
| T19-AN | analogy | 19 | **office internal landline extension**, 3D: one office desk with a desk phone; different employees rotate through the desk and answer the same extension ↔ concept, 3D: one service address while the pods answering it change; no text |
| T20 | points | 20 | lead; 4 points; figure (Visual Guidance): an external client wire hitting `NodeIP:Port` on two node boxes, both forwarding inward to the same Service (ClusterIP inside); point 3 no balancing between the nodes, point 4 one node down (orange cross) and the client's path to it dashed |
| T21 | points | 21 | lead; 4 points; figure (Visual Guidance): internet icon wire into a cloud load balancer (Elastic Load Balancing mark, EKS mark beside), fanning into the NodePort doors on each node, down to the Service; point 4 a health check marks one node unhealthy and traffic stops going to it; loop: requests ride in |
| T22 | points | 22 | lead; bullets 1-2; figure (Visual Guidance): a pod querying CoreDNS (mark) with `service-name.namespace.svc.cluster.local`, CoreDNS returning the Service's ClusterIP; point 2 an EndpointSlice list of the pod IPs behind the selector |
| T22-B | points | 22 | same kicker and title; bullets 3-4; same figure: point 3 the kube-proxy rule on the node routing the ClusterIP to one pod endpoint; point 4 environment variables injected at pod start; loop: lookup → rule → pod |

Closing
| id | layout | content |
|---|---|---|
| S-QUIZ | quiz | the closing quiz frame (questions in notes, whole session) |
| S-TAKEAWAYS | takeaways | the five agenda titles |
| S-NEXT | next | Kubernetes in Practice (the TR's `Upcoming Session`, a theory session, rule 61) |
| S-THANKS / S-BEST | thanks | Thank You · All the Best |

## Coverage check (every TR item → slide)

| TR | item | slide(s) |
|---|---|---|
| Recap / Agenda | 5 titles each (sub-lines in notes, R5) | S-RECAP, S-AGENDA, D1-D5 |
| 1 | Content (2 sentences, split at the sentence); 4 bullets; analogy; guidance; notes | T01 / T01-B / T01-C / T01-AN |
| 2 | Content; 5 bullets; closing line; guidance; notes | T02 / T02-B |
| 3 | Content; 5 bullets; analogy; guidance; notes | T03 / T03-B / T03-AN |
| 4 | Content; 4 bullets; guidance; notes | T04 |
| 5 | Content; 4 bullets; guidance; notes | T05 / T05-B |
| 6 | Content; 4 bullets; guidance; notes | T06 |
| 7 | Content; 4 bullets; guidance; notes | T07 |
| 9 | Content; 4 bullets; analogy; guidance; notes | T09 / T09-B / T09-AN |
| 10 | Content; 3 bullets; guidance; notes | T10 |
| 11 | Content; table; closing line; guidance; notes | T11 / T11-B |
| 12 | Content; table; guidance (column ring, row icons); notes | T12 |
| 14 | Content; 4 bullets; analogy; guidance; notes | T14 / T14-B / T14-AN |
| 15 | Content; 5 bullets; guidance; notes | T15 / T15-B |
| 16 | Content; 5 bullets; closing line; guidance; notes | T16 / T16-B |
| 17 | Content; 4 bullets; closing line; guidance; notes | T17 / T17-B |
| 18 | Content; 4 bullets; guidance; notes | T18 |
| 19 | Content; 4 bullets; analogy; guidance; notes | T19 / T19-AN |
| 20 | Content; 4 bullets; guidance; notes | T20 |
| 21 | Content; 4 bullets; guidance; notes | T21 |
| 22 | Content; 4 bullets; guidance; notes | T22 / T22-B |
| Key Takeaways / Upcoming | 5 titles / Kubernetes in Practice | S-TAKEAWAYS / S-NEXT |

## Narrative and pedagogy

The TR's order is the deck's order. Section 1 is the cost beat: what breaks when containers are run by hand at scale,
closing on Kubernetes and Amazon EKS as the answer. Section 2 opens the architecture as one map (control plane decides,
nodes execute) before any single piece, then each piece in the order a request meets it: API server, scheduler and
controller manager, etcd, the node. Section 3 names the unit those pieces schedule (the pod), what can share one, and
the life a pod lives (phases, restart policy). Section 4 moves from one pod to a declared count of them: the Deployment
declares, the ReplicaSet enforces, self-healing traced with real pod names, then scaling and rollouts. Section 5 asks
how anything reaches pods that keep moving: the Service, its three types in the order each builds on the last, and
discovery by DNS.

Term ledger, in order of arrival: container (S19) → orchestration (T01) → Kubernetes, Amazon EKS (T02-B) → control
plane, node, API server, scheduler, pod (defined in passing by the TR's own bracket, T03), controller manager, etcd,
kubelet, container runtime, kube-proxy (T03-B) → pod in full (T09) → sidecar, init, ambassador (T10) → phases (T11),
restart policy (T12) → Deployment, desired state (T14) → ReplicaSet, label selector (T14-B, T15) → Service (T18) →
ClusterIP, NodePort, LoadBalancer (T18-T21) → CoreDNS, EndpointSlice (T22). Two TR words arrive before their own
section, in the TR's own text, and are kept: `Deployment-managed pods` (TR 5) and `service traffic` (TR 7). Their
notes already frame them as forward references; nothing is reordered.

Analogies (5), each two real-time 3D scenes with no text: traffic constable vs city signals (T01), school principal
and teachers (T03), PG room flatmates (T09), water tank motor switch (T14), office landline extension (T19).

## Build

All text into `deck.json` (generated once from `tr.txt` by a scratchpad script, then `deck.json` is the source) and a
`stubs.tsx` placeholder for every custom figure. New icon names and the Kubernetes marks go into the engine module and
`slide-kit/assets/` FIRST, before any figure is drawn. Technical figures on `@/engine/icons3d` + `@/engine/figkit`
(references: Session 18 `custom/a.tsx`-`f.tsx`). Forked builders on private copies (`deck.mjs dev` on their own ports,
never `build`), each owning one custom file: section 1 (`a`), section 2 (`b`), section 3 (`c`), section 4 (`d`),
section 5 (`e`), and the five 3D analogies over three files (`h` T01 + T03, `i` T09 + T14, `j` T19). Merge, `build`,
`check` 0 FAIL, `perf` 0 FAIL, Firefox PASS, every slide screenshotted from the built file at step 0, mid-build and held,
and read for padding, overlaps, overflow, arrow ends, crowding and plain spots before reporting.

## Questions at sign-off

1. Sign off the plan as written?
2. TR 14's speaker notes say "using the thermostat picture", but the TR's analogy is the water tank with an automatic
   motor switch. Proposed: the analogy slide shows the water tank (the TR's analogy text), and the notes stay verbatim.
3. Kubernetes parts (API server, scheduler, etcd, kubelet, pod, Deployment, Service …): proposed as the Kubernetes
   project's own component icons (rule 54, official marks on the white tile), with the generic things as glossy 3D
   icons. The alternative is glossy 3D icons for every part, the Kubernetes mark only where the TR names Kubernetes.

## As built (2026-11-23)

52 frames. `/home/nxtwave/Desktop/webslides/Outputdecks/cloudcomputing/kubernetes_fundamentals/dist-single/kubernetes-fundamentals.html`
(6.99 MB, self-contained). `check` 0 FAIL, 1 WARN (slide 3: the previous session's own title `Building with Containers`,
same as Session 18's next slide). `perf` 0 FAIL, 3 WARN (slide 9's 3D city held one frame 267 ms and drew 96 of 150
frames on arrival at x4 CPU; slide 18's turning reconcile ring idles at 7% of a core); pristine OK; Firefox 0 FAIL 0
WARN, all 10 3D canvases draw. Every slide screenshotted held from the built file and read; builders shot step 0, every
press and the loop of their own slides.
- **Changes from the plan:** TR 1 split at its sentence boundary (T01 lead layout / T01-B / T01-C), figure drawn
  1080 x 380 and scaled to the 330 stage so it clears the player bar. T05-B bullet 4 and T16 bullet 2 split at their
  own clause (shared `at`). Figure values not in the TR, kept as illustrations: pod and Service IPs on slides 41-47
  (`10.0.1.x`, `10.100.0.10`) because TR 18's point is an IP that changes; `replicas: 3` / `image: web:v1` in the
  drawn `deployment.yaml` (slides 31-32); `{SVCNAME}_SERVICE_HOST` / `_PORT` (Kubernetes' own placeholder, slide 47);
  door plate `204` in the PG room. Slide 22's IP tag is `Shared IP`; slide 39's rows `Old Image` / `New Image`;
  slide 19 holds the healthy cluster (the loss shows only while point 4 is lit).
- **Engine changes (uncommitted, shared):** `flask` icon in `src/engine/icons3d.tsx`; `checks/text.mjs` keeps
  `etcd`, `containerd`, `iptables` (and `kubectl` in title case) in their own lower case.
- **Assets:** `slide-kit/assets/tech/k8s/` (Kubernetes icon set, README with licence) and `tech/coredns.svg`.
- **Custom files:** `a.tsx` (S1), `b.tsx` (S2), `c.tsx` (S3), `d.tsx` (S4), `e.tsx` (S5), `h.tsx` (traffic constable
  vs city signals, school principal), `i.tsx` (PG room, water tank), `j.tsx` (office extension), `clock.tsx`.
