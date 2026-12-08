# Multi-Cloud Deployment · slide-wise plan

STATUS: signed off by the user, 2026-12-07 ("Sign off, build it"); question 1: `Multi-Cloud Deployment`; question 2: Next = `Cost Optimization Strategies` (the TR's Upcoming Session); question 3: closing quiz only. Infographics ON for this deck (user, 2026-12-07: "you can use
infographics where it is relevant ... try create different infographic layouts if it is necessary"), so every content
frame carries an `Infographic:` line, and the content area changes composition where the content's shape asks for it
(`.claude/skills/infographics/SKILL.md`, "The content area may change layout").

- **Session:** cloud computing session 27. Deck project at
  `/home/nxtwave/Desktop/webslides/Outputdecks/cloudcomputing/multi_cloud_deployment/` (the whole project outside the
  repo, rule of 2026-11-13; this plan stays here). Built with `deck-engine/`
  (`node deck.mjs build|check|perf /home/nxtwave/Desktop/webslides/Outputdecks/cloudcomputing/multi_cloud_deployment`).
  Dev port 5297. The `Multi-Cloud Deployment` row of `Outputdecks/cloudcomputing/course.json` gets its folder; nothing
  committed or pushed there.
- **Series match:** Sessions 14-26: `deck.json` written by `gen.py` (beside this plan) + `props/*.json` +
  `custom/*.tsx` merged in `custom/index.tsx` + `images/`. Same opening and closing frames, breaker, points / lead /
  table / analogy layouts, glossy 3D icons on white plinth tiles (`@/engine/icons3d` + `@/engine/figkit`), 3D
  analogies on `@/engine/three-stage` with Character Lab people.
- **Source:** `Reference ppt's/27. Multi-Cloud Deployment.pdf`, extracted to `tr.txt` beside this plan. 16 TR slides
  numbered 1-16, five sections, five analogies (TR 1, 4, 7, 8, 13). No screenshots (`pdfimages` lists none), no
  practical. Recap = Session 26 Deployment Strategies & Rollback (from the TR's own lines).
- **Two names to confirm (questions 1 and 2 below):** the TR's first line reads `Session 27 : Multi-Platform
  Deployment`, while the file name, the course site and Session 26's Next Session frame say `Multi-Cloud Deployment`
  (this plan uses Multi-Cloud). The TR's Upcoming Session is `Cost Optimization Strategies`, while `course.json` puts
  `Cloud Monitoring & Observability` next and `Cloud Cost Optimization` four sessions later (rule 61).
- **TR slide 1's three bullets are labels with nothing after the colon** (`Negotiating position:`, `Regulatory
  drivers:`, `Technical layer:`). They become the three labels of T01's picture, colon dropped (rule 36); nothing is
  written after them.
- **Official marks (rule 54), each on the white tile.** Already in `slide-kit/assets/`: AWS EC2, Lambda, S3, RDS,
  DynamoDB, VPC, Elastic Load Balancing, IAM, ECS, EKS, ECR, Route 53; Azure Virtual Machines, SQL Database, Cosmos
  DB, Virtual Networks, Load Balancers, Kubernetes Services (AKS), the Azure mark; Google Compute Engine, Cloud Storage,
  Cloud SQL, Firestore, VPC Network, Cloud Load Balancing, GKE, the Google Cloud mark; Kubernetes, PostgreSQL, MySQL,
  Terraform. **To fetch from the official packages:** Azure Functions, Blob Storage, Microsoft Entra ID, Azure
  Container Registry (Azure Public Service Icons, into `slide-kit/assets/azure/`); Cloud Run functions, Cloud IAM,
  Artifact Registry (Google Cloud icons, into `slide-kit/assets/gcp/`); gRPC (CNCF artwork, into `tech/`).

## Mistakes from Sessions 13-26, built out from the first draft

Generate-slides standing corrections 1-20, content rules 53-61 and cloud course R1-R17 all hold: glossy 3D icons and
official marks on white plinths, >= 20 px equal padding; a point's icon is the figure's icon for the same thing; one
lit point at a time, the figure's lit element from `litAt`, `pointsLoop` 4 s, point 1 holds 3 s (correction 20, never
two points on one `at`); note boxes all blue (correction 19); orthogonal elbow wires from box constants; refused or
broken paths dashed with an orange stop (red only for the TR's own "red break icon" on T09); splits at the TR's
bullet boundaries with one `pointsW` on every split (correction 18); no table highlights except the two rows the TR
asks for on T05 and the warm column it asks for on T12; loops on the compositor only, `castSprite` people, `perf` 0
FAIL, Firefox PASS; hands in front of the props people hold. Session 26's infographic lessons: icon props carry the
`i3d:` prefix, never a prop named `steps`, an svg wire under a `Panel` is hidden by its z-index, a kit figure sized
from its canvas box (`Fit`) so entrance lifts never rescale it, builders' briefs name the installed skills.

## Text policy (binding, same as Sessions 14-26)

1. Kicker = the TR `Heading`, title = the TR `Subheading`, in the TR's own case. The TR `Content` paragraph is the
   `lead`; bullets are points (or, on a full-width infographic, the words inside its items); tables are tables.
2. Allowed edits are punctuation, letter case and layout only. A spaced em dash becomes a colon (TR 2 lead, TR 13
   lead); the sentences of a lead go on their own lines; no line ends on a punctuation mark (rule 36); table cells
   start with a capital (R8.4); the TR's quoted names `orders-api:1.3.0`, `aws_eks_cluster`,
   `azurerm_kubernetes_cluster`, `aws`, `azurerm`, `google`, `aws_instance`, `azurerm_linux_virtual_machine`,
   `google_compute_instance` are code spans, quotes dropped. Every word stays.
3. Too long → split at the TR's own bullet boundary into a second frame with the same kicker and title (T02, T07,
   T08, T13: four long bullets, two per frame). If a lead runs past three lines at build, it is measured and the
   frame split there, and this plan updated.
4. Speaker Notes → `notes`, verbatim, on every frame of a split. Visual Guidance → the figure spec. Analogy → its own
   analogy slide, the TR sentence in `notes`.
5. Figure tags are one-word (or product-name) Title Case TR words (correction 16). No invented numbers: TR 2's bars
   and TR 13's split carry no values, because the TR gives none. Provider A / Provider B are the TR's own guidance
   words on T13 and T14.
6. Recap, agenda and takeaways carry the five titles only (R5); breakers the title only; sub-lines in `notes`.

## Infographics: content shape → picture, and the composition of each slide

The user asked for different layouts where it helps, so this deck uses four compositions, never two of the same
pattern in a row:

| Composition | Slides |
|---|---|
| **Full-width infographic** (`lead` layout: the lead centred on top, the picture across the content area with the TR's points written into its items, each item lit in turn) | T01, T04, T06, T08 / T08-B, T09, T10, T14, T15, T16 |
| **Points left, figure right** (the points read as a list, the figure explains them beside) | T02 / T02-B, T03, T07 / T07-B, T11, T13 / T13-B |
| **Table** (a real many-way mapping, or the TR's own table with its asked-for shading) | T05, T12 |
| **Analogy** (two 3D scenes, no text) | T01-AN, T04-AN, T07-AN, T08-AN, T13-AN |

New engine patterns, each built once in `deck-engine/src/engine/infographics/`, registered as `ig-<name>` and added
to the skill's registry. The shape library (`slide-kit/assets/infographics/`) is used where the content fits:
`drafts/progress-tracks-4` (T10), `brand/donut-swirl-2` (T06), `brand/tab-badges-4` (T09), `brand/infinity-loop-2`
(T13).

| Pattern (`ig-`) | Shape | Slides | What it is |
|---|---|---|---|
| `converge` (original) | three into one | T01 | three driver tiles on a ring, each sending a stream into a large Portability medallion at the centre; when all three arrive, a Lock-In padlock beside it springs open |
| `price-bars` | two-way quantity | T02 | two tall renewal-price bars on one baseline, Locked-In and Portable, the second noticeably lower; around them the exit-price stack and provider marks |
| `region-map` | geography | T03 (`zones`), T15 (`routes`) | a soft continent plate (no map lines) with region zones, pins, and routed pieces |
| `trident` (original) | three into one, column form | T04 | three provider columns (mark + its point inside) whose wires drop into one Access Decision gate at the foot |
| `split-streams` (original) | two parts of one whole | T06 | a two-part workload ring (donut-swirl-2) on the left splitting into two lanes: one flows across three cloud marks, one hits a wall inside one cloud |
| `fanout` (existing, S26) | hub and spokes | T07, T07-B | one container image fanning out to three clusters, each with its registry under it |
| `code-compare` (original) | same and different | T08, T08-B | two HCL cards side by side, same structure in blue, the differing parts in orange; a shared workflow strip under both |
| `bridges` (original) | sequence across two sides | T09 | an AWS column and an Azure column joined by four numbered bridges, one per step, the fourth broken |
| `spectrum` | quantity on one axis | T10 | a long Low → High lock-in bar with four criterion tracks (progress-tracks-4) under it |
| `fan-rows` | parallel items, each one to many | T11 | three rows aligned with the three points: a source mark fanning to three generic clouds |
| `twin-cloud` | two live sides | T13, T13-B, and the small diagrams on T14 | users → one router → Provider A and Provider B panels, a sync loop (infinity-loop-2) between their data |
| `mirror` (original) | two-way comparison on four aspects | T14 | Active-Active and Active-Passive panels mirrored on a central spine of four aspect tiles |
| `checklist` (original) | parallel items | T16 | a clipboard of five criterion rows beside the three provider marks |

## Narrative and pedagogy

The TR's order is the deck's order.

- **Section 1, SCQA.** Situation: a workload runs on one provider. Complication: the more it depends on that provider,
  the costlier leaving becomes (lock-in). Question: how does a team keep the ability to leave? Answer: portability,
  and the two reasons it pays: price leverage (T02) and regulation (T03). T01 + T01-AN open it.
- **Section 2, STAR.** Situation: the same services exist under different names on AWS, Azure and GCP. Task: know the
  equivalent of each. Action: identity first, the control point every workload shares (T04, T04-AN). Result: one full
  map of eight rows (T05).
- **Section 3, Merrill.** Problem: move one workload to another cloud. Activation: which parts travel and which do
  not (T06). Demonstration: containers (T07, T07-AN) and IaC (T08, T08-AN) as the portability layers. Application: the
  traced move of `orders-api:1.3.0` from EKS to AKS (T09).
- **Section 4, 4MAT.** Why: not every dependency costs the same to undo (T10). What: lock-in as a spectrum and its
  four criteria (T10). How: the low end (T11) and the high end (T12). What if: the high end is chosen anyway (T12's
  last row and note).
- **Section 5, STAR.** Situation: a workload can run on more than one provider. Task: decide how they share traffic
  and where each part runs. Action: active-active (T13, T13-AN), active-passive (T14), placement (T15). Result: the
  five criteria for choosing a provider (T16).

Term ledger, in order of arrival: portability, switching cost, negotiating position, regulator, vendor lock-in (T01)
→ multi-sourcing, SLA, migration cost, renewal leverage, open standards (T02) → data residency, sovereignty,
government-certified region, sector rules, multi-region, multi-cloud (T03) → IAM, Microsoft Entra ID, Azure RBAC,
Cloud IAM, deny by default (T04) → serverless compute, the eight equivalents (T05) → portable, provider-specific,
managed triggers, proprietary APIs, platform identity models (T06) → OCI image spec, container runtime, ECS / EKS /
AKS / GKE, ECR / Azure Container Registry / Artifact Registry, Kubernetes manifests, ECS task definitions, storage
class (T07) → declarative, provider block, resource types, HCL, variables, outputs, init / plan / apply, wrapper
modules (T08) → Cosmos DB, SDK calls, data model (T09) → API surface, data format, substitutability (T10) → core
Kubernetes API, self-managed open-source engines, HTTP, gRPC (T11) → egress fees, undifferentiated work (T12) →
active-active, DNS, global load balancer, live sync (T13) → active-passive, standby, failover (T14) → workload
placement, latency, Route 53 (T15) → discount tiers, disaster-recovery zones, certification coverage (T16).
`Containers`, `IaC`, `Terraform`, `Kubernetes`, `Lambda`, `DynamoDB` and `Route 53` were taught in Sessions 10-26 and
are used as known.

Analogies (5), each two real-time 3D scenes with no text (R3, R10, correction 14):

| | everyday (3D, Character Lab people) | concept (3D) |
|---|---|---|
| T01-AN | one document file opened on a laptop, a tablet and a phone, each showing the same page | one workload block lifted from one cloud platform and set down on two others, running on each |
| T04-AN | a gym member taps one card at two branch gates (both open), then at a row of lockers where only her own locker opens | one identity badge that opens two resource doors and is refused at a third, a lock staying shut |
| T07-AN | the same SIM card slid into three phones of different shapes, each lighting with signal bars | the same container image set into three different cluster platforms, each starting it |
| T08-AN | a teacher at a board where the sentence's slot pattern stays fixed while the word tiles in the slots are swapped for another set (shapes and colours only, no letters) | one resource block whose frame stays while the type plate in it swaps between three provider shapes |
| T13-AN | a railway station with two ticket counters open together, a clerk at each, two queues served at the same time | two cloud server stations both receiving request beams at once, a sync light running between their data |

## Coverage check (every TR item → slide)

| TR | item | slide(s) |
|---|---|---|
| Recap / Agenda | 5 titles each (sub-lines in notes, R5) | S-RECAP, S-AGENDA, D1-D5 |
| 1 | Content; 3 labels; analogy; guidance; notes | T01 / T01-AN |
| 2 | Content; 4 bullets; guidance; notes | T02 / T02-B |
| 3 | Content; 4 bullets; guidance; notes | T03 |
| 4 | Content; 4 bullets; analogy; guidance; notes | T04 / T04-AN |
| 5 | Content; 8-row table; guidance (two rows highlighted); notes | T05 |
| 6 | Content; 2 bullets; guidance; notes | T06 |
| 7 | Content; 4 bullets; analogy; guidance; notes | T07 / T07-B / T07-AN |
| 8 | Content; 4 bullets; analogy; guidance; notes | T08 / T08-B / T08-AN |
| 9 | Content; 4 bullets; guidance; notes | T09 |
| 10 | Content; 4 bullets; guidance; notes | T10 |
| 11 | Content; 3 bullets; guidance; notes | T11 |
| 12 | Content; 4-row table; closing line; guidance (warm column); notes | T12 |
| 13 | Content; 4 bullets; analogy; guidance; notes | T13 / T13-B / T13-AN |
| 14 | Content; 4-row table; guidance; notes | T14 |
| 15 | Content; 4 bullets; guidance; notes | T15 |
| 16 | Content; 5-row table; guidance; notes | T16 |
| Key Takeaways / Upcoming | 5 titles / next session | S-TAKEAWAYS / S-NEXT |

No feedback slide (content rule 41 retired). One closing quiz (S-QUIZ), as Session 26 (question 3).

## Deck (39 frames)

Every `points` frame and every full-width `lead` infographic: `pointsLoop` 4, point 1 holds 3 s, the lit element from
`litAt`, one step per point. Every visual keeps a quiet loop once built (icon micro-loops, flow dots on wires). Held
frames (`?still`) show the whole infographic built, nothing lit.

| # | id | layout | TR | on-slide content | figure |
|---|---|---|---|---|---|
| 1 | S-WELCOME | brand | | | |
| 2 | S-TITLE | title | | Multi-Cloud Deployment | |
| 3 | S-RECAP | recap | | Session 26 : Deployment Strategies & Rollback · Deployment Strategies / Blue-Green Deployment / Canary & Progressive Delivery / Rollback & Recovery / Environments & Lifecycle | presenter art (R6) |
| 4 | S-AGENDA | agenda | | Portability & Lock-In / Service Mapping Across Providers / Deploying the Same Workload Elsewhere / Degrees of Lock-In / Multi-Cloud Patterns & Provider Choice | |
| 5 | D1 | breaker | | Portability & Lock-In | |
| 6 | T01 | lead (full width) | 1 | Portability Vs Lock-In<br>Setting The Map<br>lead: Portability is the deliberate design choice that keeps switching cost low enough to negotiate from strength or satisfy a regulator's demand (legal requirement) / Vendor lock-in (being so tied to one provider that leaving is costly) is the problem it counters<br>labels: Negotiating Position · Regulatory Drivers · Technical Layer | **Infographic: three into one → `ig-converge` (original)** · Layout: full width. The TR's guidance: three labelled tiles (handshake-and-contract icon, gavel, layers / container icon) on a wide arc, each sending a stream of flow dots along an elbow wire into one large centre medallion `Portability`. Steps 1-3 light one tile and its stream each; after step 3 a `Lock-In` padlock tile beside the medallion springs open (the problem it counters). Loop: dots ride the three streams, the padlock rests open. |
| 7 | T01-AN | analogy | 1 | Portability Vs Lock-In<br>Setting The Map | everyday / concept per the analogy table. Notes: the TR analogy sentence + the speaker notes (the mobile-number-porting hook stays in the notes, as the TR has it). |
| 8 | T02 | points | 2 | Negotiating Leverage<br>Exit Threat Value<br>lead: A credible ability to leave changes contract terms before signing, not after: a customer who cannot leave loses pricing power at renewal<br>• Multi-sourcing (using more than one provider) wins better discounts and stronger SLA (uptime promise) terms<br>• Migration cost (rebuild effort, data transfer and retraining) sets the exit price | **Infographic: two-way quantity → `ig-price-bars`** · Layout: points + figure. The TR's guidance: two renewal-price bars side by side on one baseline, `Locked-In` (tall, padlock) and `Portable` (noticeably lower, open lock), a contract icon on the baseline. Point 1: the AWS, Azure and Google Cloud marks line up behind the Portable bar (competing), a discount tag and an SLA shield drop onto it. Point 2: beside the Locked-In bar an exit-price stack builds from three tiles (rebuild wrench, data-transfer upload, retraining book). No numbers. |
| 9 | T02-B | points | 2 | Negotiating Leverage<br>Exit Threat Value<br>• Renewal leverage shrinks once migration cost exceeds the price hike<br>• Open standards keep this leverage credible, not just theoretical | Same bars. Point 3: a price-hike arrow lifts the Locked-In bar; the exit-price stack grows past the hike's height and the customer's leverage meter beside it drops (orange). Point 4: an open-standards badge (container + Kubernetes marks) rests under the Portable bar and holds it low. Loop as T02. |
| 10 | T03 | points | 3 | Regulatory Drivers<br>Compliance Forces Choice<br>lead: Certain workloads cannot sit wherever compute is cheapest, because data residency and sovereignty rules (residency: where data is stored; sovereignty: whose laws govern it) name the exact country or region a provider must operate in<br>• Some residency laws keep certain data in-country<br>• Government workloads often mandate a government-certified cloud region<br>• Sector rules in finance and healthcare add extra hosting constraints<br>• Multi-region or multi-cloud design satisfies overlapping regulations together | **Infographic: geography → `ig-region-map` (`zones`)** · Layout: points + figure. The TR's guidance: a soft continent plate (rounded land shapes, no map lines, rule 59) with two bordered zones; database pins with padlocks sit inside each, and a data dot that tries to leave a zone stops at its border. Point 1 lights zone 1 (in-country pin); point 2 a government-building pin with a certificate in zone 2; point 3 a bank and a hospital icon add a second ring to their pins; point 4 both zones light, each holding its own copy, joined over one cloud. |
| 11 | D2 | breaker | | Service Mapping Across Providers | |
| 12 | T04 | lead (full width) | 4 | Identity Equivalents<br>Who Can Access What<br>lead: Identity and access management (IAM) is the service that decides which user or application may act on which resource; AWS IAM, Microsoft Entra ID (formerly Azure Active Directory) and Google Cloud IAM are the three providers' versions of this same control point<br>columns: AWS IAM: policies attached to users, groups and roles · Microsoft Entra ID: users, groups and sign-in; Azure role-based access control (RBAC) assigns what they may do · Cloud IAM: roles bound to accounts on specific resources<br>gate: All three deny access by default (no access unless granted) | **Infographic: three into one, columns → `ig-trident` (original)** · Layout: full width. The TR's guidance: three provider columns, each its official mark (AWS IAM, Microsoft Entra ID, Cloud IAM) above its point's words, their elbow wires dropping into one central `Access Decision` gate at the foot. Steps 1-3 light one column and its wire (a policy doc, a group + RBAC badge, a role bound to a resource cube); step 4 lights the gate: a request dot arrives and stops at a closed lock until a grant key turns it. |
| 13 | T04-AN | analogy | 4 | Identity Equivalents<br>Who Can Access What | everyday / concept per the analogy table. Notes: TR analogy + notes. |
| 14 | T05 | table | 5 | Full Service Map<br>AWS Azure GCP Table<br>lead: Without a single reference naming every equivalent, a team cannot tell whether a workload built on one provider's console can even be rebuilt on another<br>table: Category / AWS / Azure / GCP, 8 rows, the TR's cells verbatim | **Infographic: many-way comparison → table** (the skill keeps a real mapping as a table) · Layout: table. Every provider cell carries its official mark before the name (`logo: true`, 24 marks); the category cell a 3D icon; `compact`. `highlight` on the Serverless compute and Identity service rows (the TR's guidance asks for them; rule 60 allows it when asked). |
| 15 | D3 | breaker | | Deploying the Same Workload Elsewhere | |
| 16 | T06 | lead (full width) | 6 | Portability Landscape<br>Portable Vs Locked Parts<br>lead: A workload built entirely on one provider's proprietary services cannot simply be copied elsewhere; only the parts built on open standards travel with it<br>lanes: Portable: container images, open-source databases, IaC workflow · Provider-specific: managed triggers (auto-start events), proprietary APIs (provider-only interfaces), platform identity models | **Infographic: two parts of one whole → `ig-split-streams` (original, shape `brand/donut-swirl-2`)** · Layout: full width. The TR's guidance: a workload ring of two parts on the left splits into two lanes. Upper lane (step 1): container, database and IaC tiles ride right across the AWS, Azure and Google Cloud marks. Lower lane (step 2): trigger, API and identity tiles ride into the AWS cloud and stop at its wall (padlock, dashed orange stop). The lane words are the two TR bullets. |
| 17 | T07 | points | 7 | Containers Portability<br>Same Image Anywhere<br>lead: A container image built to the Open Container Initiative (OCI) image spec (shared image rules) can run on any cloud's container service that supports a compatible runtime, OS, and CPU architecture<br>• Same OCI image runs on Amazon ECS/EKS, Azure AKS and Google GKE<br>• Each provider keeps its own registry: ECR, Azure Container Registry, Artifact Registry | **Infographic: hub and spokes → `ig-fanout` (S26 pattern, extended)** · Layout: points + figure. The TR's guidance: one container image tile at the top, elbow wires fanning to three cluster tiles (ECS / EKS, AKS, GKE marks), each with its registry mark under it (ECR, Azure Container Registry, Artifact Registry). Point 1 lights the fan (the same image rides all three wires); point 2 lights the three registry tiles. |
| 18 | T07-B | points | 7 | Containers Portability<br>Same Image Anywhere<br>• Kubernetes manifests (files describing how the app runs) also stay provider-neutral, unlike AWS-only ECS task definitions<br>• Cluster networking, load balancer, storage-class (disk type) and identity settings stay provider-specific | Same fan. Point 3: a manifest file (Kubernetes mark) rides beside the image to all three clusters, while an ECS task-definition file stops at ECS (dashed orange stop). Point 4: under each cluster four small settings tiles (network, load balancer, disk, identity) light in each provider's own tint, different per cluster. |
| 19 | T07-AN | analogy | 7 | Containers Portability<br>Same Image Anywhere | everyday / concept per the analogy table. |
| 20 | T08 | lead (full width) | 8 | IaC Portability<br>Workflow Across Providers<br>lead: Terraform is declarative (describes the end state, not the steps) / Its language and workflow work on any cloud, but resource types differ per provider, so templates are rewritten, not just retargeted<br>callouts: Provider block changes: `aws` becomes `azurerm` or `google` · Resource types change too: `aws_instance` becomes `azurerm_linux_virtual_machine` or `google_compute_instance`, with different arguments | **Infographic: same and different → `ig-code-compare` (original)** · Layout: full width. The TR's guidance: two code cards side by side (Terraform mark on each), real HCL: `provider "aws"` + `resource "aws_instance" "web"` with `ami`, `instance_type`; `provider "azurerm"` + `resource "azurerm_linux_virtual_machine" "web"` with `name`, `resource_group_name`, `location`, `size` and a comment line naming its other required arguments. The shared structure in blue, the provider names, resource types and arguments in orange. Two callout cards under the code carry the two points, each wired to the lines it names; step 1 lights the provider lines, step 2 the resource lines. Values are `var.` references (no invented IDs). |
| 21 | T08-B | lead (full width) | 8 | IaC Portability<br>Workflow Across Providers<br>callouts: What carries over: the HCL language, variables, outputs and the init, plan and apply workflow · Wrapper modules can hide some differences, but each cloud still needs its own implementation underneath | Same two cards. Step 3: a shared strip under both lights (`variable`, `output`, then `terraform init` → `plan` → `apply` with a flow dot), the same for both clouds. Step 4: one wrapper-module frame closes over the top of both cards while each card stays visible underneath as its own implementation. |
| 22 | T08-AN | analogy | 8 | IaC Portability<br>Workflow Across Providers | everyday / concept per the analogy table. |
| 23 | T09 | lead (full width) | 9 | Redeploy Traced<br>AWS To Azure Case<br>lead: A containerised order-processing service, image `orders-api:1.3.0`, is moved from an AWS EKS cluster to Azure AKS to show exactly where the portability layers hold and where they break<br>bridges: Image `orders-api:1.3.0` pulled from ECR, pushed unchanged to Azure Container Registry · Terraform block `aws_eks_cluster` is replaced by `azurerm_kubernetes_cluster` · Existing Kubernetes manifests apply to AKS with little or no rewrite · DynamoDB SDK calls, queries and data model must be rewritten for Cosmos DB | **Infographic: sequence across two sides → `ig-bridges` (original, number tabs from `brand/tab-badges-4`)** · Layout: full width. The TR's guidance: an AWS column (ECR, Terraform, Kubernetes, DynamoDB marks) and an Azure column (Azure Container Registry, Terraform, AKS, Cosmos DB marks) joined by four numbered bridges, each carrying its point's words. Steps 1-3: the image crate, the swapped Terraform block and the manifest file each cross their bridge whole. Step 4: the DynamoDB-to-Cosmos DB bridge is broken in the middle, a red break icon on it (the TR's own red), the data tile stopping at the gap. |
| 24 | D4 | breaker | | Degrees of Lock-In | |
| 25 | T10 | lead (full width) | 10 | Lock-In Spectrum<br>Low To High Ends<br>lead: Not every provider dependency costs the same to undo / Lock-in runs on a spectrum, judged by how hard a workload is to move to another provider<br>criteria: Application programming interface (API) surface: how much code calls provider-only methods · Data format: open, portable format versus a provider-specific structure · Substitutability: an open-source or multi-provider equivalent exists elsewhere · Switching cost: rework effort, downtime and exit fees combined | **Infographic: quantity on one axis → `ig-spectrum` (shape `drafts/progress-tracks-4`)** · Layout: full width. The TR's guidance: one long spectrum bar, light blue at `Low Lock-In` (container + open-standards tiles) deepening to a warm end at `High Lock-In` (proprietary managed service + API tiles); under it the four criteria as four tracks of the same length, each with its icon and its TR words. Steps 1-4 light one track each, a marker sliding along it from the low end to the high end and back (loop). |
| 26 | T11 | points | 11 | Low Lock-In End<br>Containers Open Standards<br>lead: At the low end, a workload is built on specifications no single provider owns, so the same artifact or configuration moves to another cloud with minimal changes<br>• The core Kubernetes API is the same on EKS, AKS and GKE<br>• Open-source database engines (PostgreSQL, MySQL) run self-managed on any provider<br>• Standard protocols (HTTP, gRPC) keep application code independent of the host cloud | **Infographic: parallel items, each one to many → `ig-fan-rows`** · Layout: points + figure, each row at its point's height. The TR's guidance: row 1 a container image tile and the Kubernetes mark; row 2 the PostgreSQL and MySQL marks; row 3 an HTTP globe tile and the gRPC mark; from each row three short arrows fan to three generic cloud tiles (light, mid, deep blue). Each point lights its row and sends one dot along all three arrows. |
| 27 | T12 | table | 12 | High Lock-In End<br>Proprietary Managed APIs<br>lead: At the high end, a workload calls a provider's own API or data model with no direct equivalent elsewhere, so leaving means rewriting, not redeploying / Egress fees (data-out charges) add to the migration bill, though some providers waive them for customers leaving entirely<br>table: Dimension / Low Lock-In / High Lock-In, 4 rows verbatim<br>note: This spectrum decides which workloads suit a multi-provider strategy | **Infographic: two-way comparison → table with the TR's shading** · Layout: table. The High Lock-In column shaded warm (cell tone), the Low column plain; row icons (examples cube, rework wrench, exit door + coin, reason question). Note in blue (correction 19). |
| 28 | D5 | breaker | | Multi-Cloud Patterns & Provider Choice | |
| 29 | T13 | points | 13 | Active-Active Pattern<br>Simultaneous Live Traffic<br>lead: Running identical copies of a workload on two providers at once, with both serving users continuously, is called active-active deployment: neither side sits idle waiting for a failure<br>• Traffic split by DNS or a global load balancer across providers<br>• Both environments handle real user requests at all times | **Infographic: two live sides → `ig-twin-cloud`** · Layout: points + figure. The TR's guidance: users tile → a DNS / global load balancer tile (globe) → arrows split evenly into `Provider A` and `Provider B` panels, both tagged `Live`, their database tiles joined by a sync loop (infinity-loop-2 shape). Point 1 lights the router and its even split; point 2 lights both panels, request dots landing in each. |
| 30 | T13-B | points | 13 | Active-Active Pattern<br>Simultaneous Live Traffic<br>• One provider's failure reduces capacity, but the service stays up if the other can carry the load<br>• Requires data kept synchronised live across both providers | Same panels. Point 3: Provider A greys with an orange failure mark, all dots route to B, B's capacity meter rises and holds. Point 4: the sync loop lights, a dot circling both databases. Loop as T13. |
| 31 | T13-AN | analogy | 13 | Active-Active Pattern<br>Simultaneous Live Traffic | everyday / concept per the analogy table. |
| 32 | T14 | lead (full width) | 14 | Active Vs Passive<br>Standby Vs Live<br>lead: Active-passive keeps a secondary provider on standby, only taking over traffic when the primary fails, trading failover speed for lower running cost<br>rows: Traffic · Cost · Failover time · Complexity, the TR's two cells each | **Infographic: two-way comparison on four aspects → `ig-mirror` (original)** · Layout: full width. Two panels mirrored on a central spine: left `Active-Active` (small `twin-cloud`: both Provider A and B live), right `Active-Passive` (the TR's guidance: Provider A active with traffic, Provider B greyed as standby with a dashed arrow tagged `Activates On Failure`). The spine holds the four aspect tiles (route, coin, stopwatch, gear icons); each step lights one aspect and its two cells, left and right. |
| 33 | T15 | lead (full width) | 15 | Workload Placement<br>Where Workloads Run<br>lead: Choosing a pattern decides how failover happens; workload placement decides which provider or region actually runs each part of an application<br>callouts: Latency-sensitive services placed nearest to user regions · Compliance-bound data kept within a mandated country's region · Specialised workloads placed where a provider's managed service excels · Traffic routed globally using DNS, for example AWS Route 53 | **Infographic: geography → `ig-region-map` (`routes`)** · Layout: full width, the map in the middle and the four callout cards around it. The TR's guidance: a continent plate with AWS, Azure and Google Cloud region pins; workload pieces (a stopwatch service, a locked database, an AI / analytics cube) routed by elbow arrows into different providers' regions. Each step lights one callout and its routed piece; step 4 lights the Route 53 mark at the centre with routes to all three. |
| 34 | T16 | lead (full width) | 16 | Choosing A Provider<br>Five Decision Criteria<br>lead: Placing a workload with a specific provider rests on a small set of factors that change its cost, risk and delivery speed<br>rows: Services / Price / Regions / Compliance / Skills, each with its TR "What It Decides" text | **Infographic: parallel items → `ig-checklist` (original)** · Layout: full width. The TR's guidance: a clipboard of five rows (criterion icon, criterion, what it decides) beside the AWS, Azure and Google Cloud marks standing as the candidates; each step ticks one row. No scores per provider (the TR gives none). |
| 35 | S-QUIZ | quiz | | Quiz Time! (closing quiz, question 3) | |
| 36 | S-TAKEAWAYS | takeaways | | the five agenda titles | |
| 37 | S-NEXT | next | | Cost Optimization Strategies (the TR's Upcoming Session; question 2) | |
| 38 | S-THANKS | thanks | | Thank You | |
| 39 | S-BEST | thanks | | All the Best | |

## Build

`gen.py` (beside this plan) writes `deck.json` from this table, as on Session 26; figure props per slide come from
`<deck>/props/*.json`. Engine first: the new `ig-` patterns (plus the `fanout` extension), each checked in the dev
server on its own slide, on private engine + deck copies (scratchpad `s27/b-<x>/`, brief `s27/BRIEF.md`, ports
5471-5478), the brief naming the installed skills (`diagram-design`, `infographic-design`, `antv-infographic`,
`canvas-design`, `graphic-design`, `illustration-style`, `svg-animations`, `visual-hierarchy`,
`critique-composition`). The five 3D analogies by their own builders. Merge, `build`, `check` 0 FAIL, `perf` 0 FAIL,
Firefox PASS, every slide screenshotted from the built file (held and mid-build) and read before reporting, plus the
infographics checklist (shape true, TR words only, our palette, one lit at a time, `critique-composition` on the
screenshots).

## Open questions for sign-off

1. **Session name:** `Multi-Cloud Deployment` (file name, course site, Session 26's Next frame) or the TR's first
   line `Multi-Platform Deployment`.
2. **Next Session frame:** the TR's `Cost Optimization Strategies`, or the course order's `Cloud Monitoring &
   Observability`.
3. **Quiz frames:** closing quiz only (as Session 26), none, or a mid quiz before D4 as well.
4. **Plan and infographics:** sign off as written, or mark any slide that should stay plain or change composition.

## Build notes (2026-12-07, as built)

- 39 slides, 7.28 MB. `check` 0 FAIL, 0 WARN (info: T05 rows 2 and 8 highlighted, as the TR asks). `perf` 0 FAIL,
  2 WARN (idle 13 % of a core on T05, the 36 animated table marks; 7 % on T07; budget 6 %, FAIL 20 %). Pristine OK.
  Firefox 158 PASS (38 presses, 10 3D canvases).
- Nine builders on private copies (scratchpad `s27/b-<x>/`, brief `s27/BRIEF.md`); 13 new `ig-` patterns + the
  `fanout` `form: 'columns'` (Session 26's rows form unchanged); five 3D analogies in `custom/h.tsx`, `custom/i.tsx`.
- Engine changes (shared, uncommitted): the patterns + index; icons `bank`, `hospital`, `unlink`, `cloud-sky`,
  `cloud-navy`; table `dense` option and the table layout's blue note (`bg`), header marks `object-contain`; a
  TR-asked highlight on a table's last row is marked `data-hl="asked"` and no longer fails R8.3 (checks/tables.mjs).
- Deviations from the table above, decided at build: full-width figures are ~320-360 px tall (a 2-3 line lead
  leaves no more); T02 / T02-B and T07 / T07-B use `pointsW` 580; T07-B's first TR bullet is split at its comma
  into two points (3 steps); T08's code is 13 px with the callouts between the cards; T04's wires drop straight;
  T10's end icons carry the end label, no per-icon tag; the agenda uses `agendaLabels` / `agendaWeights` so
  "Lock-In" never breaks at its hyphen. One-word figure tags live in `props/*.json` beside gen.py.
