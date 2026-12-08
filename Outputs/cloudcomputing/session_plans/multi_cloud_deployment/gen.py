"""Session 27 Multi-Cloud Deployment: writes deck.json from the TR (typed by hand, verbatim).
python3 gen.py <deckDir>
Figure props per slide come from <deckDir>/props/*.json ({"<slide id>": {...props, "_slide": {...slide keys}}}),
written by the builders of each infographic pattern. The WORDS stay here: on a full-width infographic the TR's points
are passed to the pattern as `items` (and `lanes`, `rows`, ...), so this file stays the one source of the text."""
import glob, json, os, sys

DECK = sys.argv[1]
PW = 520  # one pointsW on every points frame (standing correction 18)
LOOP = 4  # pointsLoop: one lit point at a time, the figure follows (standing correction 20); point 1 holds 3 s (engine)

# Review round 1 (user, 2026-12-07), per slide, applied last:
#  slides 6 (T01) and 12 (T04): the whole visual builds in about 2.5 s, evenly spaced (engine `buildS`, seconds a step);
#  deck-wide audit: the point/figure sync stays only where each point is its own part of the picture (10 T03,
#  18 T07-B, 26 T11); on 8, 9, 17, 29, 30 no point lights and the figure lights nothing (`litSync: false`), its parts
#  still build, at the same even pace (standing correction 20 as amended that day).
NO_SYNC = {'litSync': False, 'buildS': 0.65}
# review round 2 (user, 2026-12-07): slides 23 and 32-34 (T09, T14, T15, T16) "appear under 2.5 s", slide 25 (T10) "under 3 seconds", the same even pace as T04
REVIEW = {'T01': {'buildS': 0.65}, 'T04': {'buildS': 0.5}, 'T09': {'buildS': 0.45}, 'T10': {'buildS': 0.55}, 'T14': {'buildS': 0.5}, 'T15': {'buildS': 0.45}, 'T16': {'buildS': 0.38},
          'T02': NO_SYNC, 'T02-B': NO_SYNC, 'T07': NO_SYNC, 'T13': NO_SYNC, 'T13-B': NO_SYNC}


def review(s):
    r = REVIEW.get(s['id'], {})
    if r.get('litSync') is False:
        s.pop('pointsLoop', None)
    notes = s.pop('notes', None)
    s.update(r)
    if notes is not None:
        s['notes'] = notes
    return s


PROPS = {}
for f in sorted(glob.glob(os.path.join(DECK, 'props', '*.json'))):
    PROPS.update(json.load(open(f)))

IMG = lambda n: f'img:images/{n}'
# provider marks
AWS, AZ, GC = IMG('aws.png'), IMG('azure.svg'), IMG('google-cloud.svg')
EC2, LAM, S3, RDS, DDB, VPC, ELB, IAM = (IMG(f'aws-{n}.svg') for n in ['ec2', 'lambda', 's3', 'rds', 'dynamodb', 'vpc', 'elastic-load-balancing', 'iam'])
ECS, EKS, ECR, R53 = (IMG(f'aws-{n}.svg') for n in ['ecs', 'eks', 'ecr', 'route-53'])
AVM, AFN, ABLOB, ASQL, ACOS, AVNET, ALB, ENTRA, AKS, ACR = (IMG(f'azure-{n}.svg') for n in [
    'virtual-machine', 'function-apps', 'blob-block', 'sql-database', 'cosmos-db', 'virtual-networks', 'load-balancers',
    'entra-id', 'kubernetes-services', 'container-registries'])
GCE, GFN, GCS, GSQL, GFS, GVPC, GLB, GIAM, GKE, GAR = (IMG(f'gcp-{n}.svg') for n in [
    'compute-engine', 'cloud-functions', 'cloud-storage', 'cloud-sql', 'firestore', 'vpc-network', 'cloud-load-balancing',
    'cloud-iam', 'google-kubernetes-engine', 'artifact-registry'])
K8S, PG, MY, TF, GRPC = (IMG(f'tech-{n}.svg') for n in ['kubernetes', 'postgresql', 'mysql', 'terraform', 'grpc'])


def P(text, icon, at):
    return {'text': text, 'icon': icon, 'at': at}


def kit(pattern, id, steps, **words):
    pr = {k: v for k, v in PROPS.get(id, {}).items() if k != '_slide'}
    return {'type': 'kit', 'name': 'ig-' + pattern, 'props': {**pr, **words, 'steps': steps, 'variant': id}}  # the press count is the slide's, never a prop


def points(id, kicker, title, pts, pattern, notes, lead=None):
    steps = len({p['at'] for p in pts})
    s = {'id': id, 'layout': 'points', 'kicker': kicker, 'title': title}
    if lead:
        s['lead'] = lead
    s['points'] = pts
    s['figure'] = kit(pattern, id, steps)
    s['figH'] = 380
    s['pointsW'] = PW
    s['pointsLoop'] = LOOP
    s['notes'] = notes
    s.update(PROPS.get(id, {}).get('_slide', {}))
    return review(s)


def wide(id, kicker, title, pattern, steps, notes, lead=None, **words):
    """a full-width infographic (the content area's composition changes, infographics skill): the lead centred on top,
    the picture across the content area with the TR's points written into its items, one lit at a time"""
    s = {'id': id, 'layout': 'lead', 'kicker': kicker, 'title': title}
    if lead:
        s['lead'] = lead
        s['leadW'] = 1040
    s['figure'] = kit(pattern, id, steps, **words)
    s['figW'] = 1110
    s['figH'] = 400 if lead else 470
    s['pointsLoop'] = LOOP
    s['notes'] = notes
    s.update(PROPS.get(id, {}).get('_slide', {}))
    return review(s)


def analogy(id, kicker, title, label, base, notes):
    return {'id': id, 'layout': 'analogy', 'label': label, 'kicker': kicker, 'title': title, 'h': 390,
            'everyday': {'type': 'custom', 'name': base + 'Everyday', 'props': {'steps': 0}},
            'concept': {'type': 'custom', 'name': base + 'Concept', 'props': {'steps': 0}}, 'notes': notes}


AGENDA = ['Portability & Lock-In', 'Service Mapping Across Providers', 'Deploying the Same Workload Elsewhere',
          'Degrees of Lock-In', 'Multi-Cloud Patterns & Provider Choice']
AGENDA_TR = [
    'Portability & Lock-In: Vendor lock-in; negotiating position; regulatory drivers',
    'Service Mapping Across Providers: Compute, storage, networking, database & identity equivalents in AWS, Azure & GCP',
    'Deploying the Same Workload Elsewhere: Portable vs provider-specific components; containers & IaC as portability layers',
    'Degrees of Lock-In: Low: containers & open standards; high: proprietary managed services & provider APIs',
    'Multi-Cloud Patterns & Provider Choice: Active-active & active-passive; workload placement; criteria: services, price, regions, compliance & skills',
]
RECAP = ['Deployment Strategies', 'Blue-Green Deployment', 'Canary & Progressive Delivery', 'Rollback & Recovery',
         'Environments & Lifecycle']
RECAP_TR = [
    'Deployment Strategies: Recreate, rolling, blue-green & canary; trade-offs: risk, cost, complexity & rollback speed',
    'Blue-Green Deployment: Parallel environments; traffic switching; instant rollback',
    'Canary & Progressive Delivery: Gradual traffic shift; metrics-based promotion; feature flags',
    'Rollback & Recovery: Detecting a bad release; automated rollback triggers',
    'Environments & Lifecycle: Dev to staging to production promotion; per-environment configuration; versioning & decommissioning',
]
S = []
add = S.append

# ───────────────────────── opening
add({'id': 'S-WELCOME', 'layout': 'brand'})
add({'id': 'S-TITLE', 'layout': 'title', 'notes': 'TR title line: Session 27 : Multi-Platform Deployment (deck named Multi-Cloud Deployment, user 2026-12-07)'})
add({'id': 'S-RECAP', 'layout': 'recap', 'notes': 'RECAP: Session 26 : Deployment Strategies & Rollback\n' + '\n'.join(f'{i+1}. {t}' for i, t in enumerate(RECAP_TR))})
add({'id': 'S-AGENDA', 'layout': 'agenda', 'notes': "Agenda for Today's Session\n" + '\n'.join(f'{i+1}. {t}' for i, t in enumerate(AGENDA_TR))})


def breaker(n):
    add({'id': f'D{n}', 'layout': 'breaker', 'index': n, 'notes': f'SECTION {n}: {n}. ' + AGENDA_TR[n - 1]})


# ───────────────────────── section 1 · Portability & Lock-In
breaker(1)
n1 = '"Frame portability as the counterweight to lock-in\'s switching cost. Use the mobile-number-porting hook to make the idea concrete. Exam angle: ask what design choice reduces switching cost before a contract is signed."'
add(wide('T01', 'Portability Vs Lock-In', 'Setting The Map', 'converge', 3, n1,
         lead="Portability is the deliberate design choice that keeps switching cost low enough to negotiate from strength or satisfy a regulator's demand (legal requirement)\nVendor lock-in (being so tied to one provider that leaving is costly) is the problem it counters",
         items=[{'label': 'Negotiating Position', 'icon': 'i3d:receipt'}, {'label': 'Regulatory Drivers', 'icon': 'i3d:gavel'},
                {'label': 'Technical Layer', 'icon': 'i3d:layers'}],
         centre={'label': 'Portability', 'icon': 'i3d:container'}, lockin={'label': 'Lock-In', 'icon': 'i3d:lock'}))
add(analogy('T01-AN', 'Portability Vs Lock-In', 'Setting The Map', 'Analogy: one document opening in different applications', 'H_T01',
            'Analogy: A document saved in a standard format like PDF can be opened using different applications. Similarly, a workload built using open standards can be moved between cloud providers with less rework. ' + n1))

n2 = '"Explain negotiating position as the business payoff of technical portability. Point to the two bars to show why providers compete harder for a customer who can leave. Interview hook: ask why CIOs insist on multi-cloud-capable contracts even while running single-cloud today."'
add(points('T02', 'Negotiating Leverage', 'Exit Threat Value', [
    P('Multi-sourcing (using more than one provider) wins better discounts and stronger SLA (uptime promise) terms', 'i3d:tag', 1),
    P('Migration cost (rebuild effort, data transfer and retraining) sets the exit price', 'i3d:coin', 2),
], 'price-bars', n2,
    lead='A credible ability to leave changes contract terms before signing, not after: a customer who cannot leave loses pricing power at renewal'))
add(points('T02-B', 'Negotiating Leverage', 'Exit Threat Value', [
    P('Renewal leverage shrinks once migration cost exceeds the price hike', 'i3d:gauge', 1),
    P('Open standards keep this leverage credible, not just theoretical', 'i3d:container', 2),
], 'price-bars', n2))

n3 = '"Name regulations such as GDPR and the DPDP Act as the source of these residency rules without re-explaining them. Give the example of a bank required to keep customer records inside the country. Exam hook: ask why a firm might run multi-cloud purely for compliance, not resilience."'
add(points('T03', 'Regulatory Drivers', 'Compliance Forces Choice', [
    P('Some residency laws keep certain data in-country', 'i3d:pin', 1),
    P('Government workloads often mandate a government-certified cloud region', 'i3d:building', 2),
    P('Sector rules in finance and healthcare add extra hosting constraints', 'i3d:policy', 3),
    P('Multi-region or multi-cloud design satisfies overlapping regulations together', 'i3d:globe', 4),
], 'region-map', n3,
    lead='Certain workloads cannot sit wherever compute is cheapest, because data residency and sovereignty rules (residency: where data is stored; sovereignty: whose laws govern it) name the exact country or region a provider must operate in'))

# ───────────────────────── section 2 · Service Mapping Across Providers
breaker(2)
n4 = '"Mention that Entra ID is simply the renamed Azure Active Directory, so the concept is not new, only the label is. Point to the central access-decision box to show all three ask the same question. Interviewers often ask to map an AWS IAM role to its Azure or GCP equivalent."'
add(wide('T04', 'Identity Equivalents', 'Who Can Access What', 'trident', 4, n4,
         lead="Identity and access management (IAM) is the service that decides which user or application may act on which resource; AWS IAM, Microsoft Entra ID (formerly Azure Active Directory) and Google Cloud IAM are the three providers' versions of this same control point",
         items=[{'mark': IAM, 'name': 'AWS IAM', 'text': 'Policies attached to users, groups and roles', 'icon': 'i3d:policy'},
                {'mark': ENTRA, 'name': 'Microsoft Entra ID', 'text': 'Users, groups and sign-in; Azure role-based access control (RBAC) assigns what they may do', 'icon': 'i3d:users'},
                {'mark': GIAM, 'name': 'Cloud IAM', 'text': 'Roles bound to accounts on specific resources', 'icon': 'i3d:cube'}],
         gate={'label': 'Access Decision', 'text': 'All three deny access by default (no access unless granted)', 'icon': 'i3d:lock'}))
add(analogy('T04-AN', 'Identity Equivalents', 'Who Can Access What', 'Analogy: one gym card, every branch gate, only paid lockers', 'H_T04',
            'Analogy: A multi-branch gym issues one membership card that opens every branch gate but only the lockers that member paid for: just as a cloud identity service grants one credential rights scoped to specific resources, not blanket access. ' + n4))

n5 = '"Treat this as the single reference row set worth screenshotting for revision; most rows confirm names already seen in Session 11; only the serverless and identity rows are new. Expect an interview question naming one cell and asking for the other two providers\' equivalents."'
M = lambda text, mark: {'text': text, 'icons': [mark]}
add({'id': 'T05', 'layout': 'table', 'kicker': 'Full Service Map', 'title': 'AWS Azure GCP Table',
     'lead': "Without a single reference naming every equivalent, a team cannot tell whether a workload built on one provider's console can even be rebuilt on another",
     'table': {'type': 'table', 'compact': True, 'highlight': [1, 7], **PROPS.get('T05', {}).get('_table', {}), 'columns': [
         {'label': 'Category', 'icon': 'i3d:list', 'weight': 0.95}, {'label': 'AWS', 'icon': AWS, 'weight': 1},
         {'label': 'Azure', 'icon': AZ, 'weight': 1.1}, {'label': 'GCP', 'icon': GC, 'weight': 1.1}],
         'rows': [
             {'icon': 'i3d:server', 'cells': ['Virtual machine', M('EC2', EC2), M('Virtual Machines', AVM), M('Compute Engine', GCE)]},
             {'icon': 'i3d:bolt', 'cells': ['Serverless compute', M('Lambda', LAM), M('Azure Functions', AFN), M('Cloud Run functions', GFN)]},
             {'icon': 'i3d:bucket', 'cells': ['Object storage', M('S3', S3), M('Blob Storage', ABLOB), M('Cloud Storage', GCS)]},
             {'icon': 'i3d:database', 'cells': ['Relational database', M('RDS', RDS), M('Azure SQL Database', ASQL), M('Cloud SQL', GSQL)]},
             {'icon': 'i3d:doc', 'cells': ['NoSQL database', M('DynamoDB', DDB), M('Cosmos DB', ACOS), M('Firestore', GFS)]},
             {'icon': 'i3d:cloud', 'cells': ['Virtual network', M('VPC', VPC), M('Virtual Network (VNet)', AVNET), M('VPC', GVPC)]},
             {'icon': 'i3d:router', 'cells': ['Load balancer', M('Elastic Load Balancing', ELB), M('Azure Load Balancer', ALB), M('Cloud Load Balancing', GLB)]},
             {'icon': 'i3d:idcard', 'cells': ['Identity service', M('IAM', IAM), M('Microsoft Entra ID', ENTRA), M('Cloud IAM', GIAM)]},
         ]},
     'notes': n5})

# ───────────────────────── section 3 · Deploying the Same Workload Elsewhere
breaker(3)
n6 = '"Frame this as the map before the detail: two kinds of pieces, one that moves and one that does not. Ask which category a Lambda trigger falls into. Point to the diagram\'s locked API icon."'
add(wide('T06', 'Portability Landscape', 'Portable Vs Locked Parts', 'split-streams', 2, n6,
         lead="A workload built entirely on one provider's proprietary services cannot simply be copied elsewhere; only the parts built on open standards travel with it",
         lanes=[{'head': 'Portable', 'text': 'Container images, open-source databases, IaC workflow',
                 'icons': ['i3d:container', 'i3d:database', 'i3d:code'], 'marks': [AWS, AZ, GC]},
                {'head': 'Provider-specific', 'text': 'Managed triggers (auto-start events), proprietary APIs (provider-only interfaces), platform identity models',
                 'icons': ['i3d:bolt', 'i3d:api', 'i3d:idcard'], 'marks': [AWS]}],
         source={'label': 'Workload', 'icon': 'i3d:cubes'}))

n7 = '"Stress that the new point is cross-provider portability, not image building. Point to the fan-out arrows when naming each provider\'s registry. Interview hook: ask why the registry name changes but the image format does not."'
add(points('T07', 'Containers Portability', 'Same Image Anywhere', [
    P('Same OCI image runs on Amazon ECS/EKS, Azure AKS and Google GKE', 'i3d:container', 1),
    P('Each provider keeps its own registry: ECR, Azure Container Registry, Artifact Registry', 'i3d:package', 2),
], 'fanout', n7,
    lead="A container image built to the Open Container Initiative (OCI) image spec (shared image rules) can run on any cloud's container service that supports a compatible runtime, OS, and CPU architecture"))
add(points('T07-B', 'Containers Portability', 'Same Image Anywhere', [
    # TR bullet 3 split at its own comma (two steps, the manifest then the task definition; points beside a figure take two lines at most)
    P('Kubernetes manifests (files describing how the app runs) also stay provider-neutral', K8S, 1),
    P('Unlike AWS-only ECS task definitions', 'i3d:doc', 2),
    P('Cluster networking, load balancer, storage-class (disk type) and identity settings stay provider-specific', 'i3d:gear', 3),
], 'fanout', n7))
add(analogy('T07-AN', 'Containers Portability', 'Same Image Anywhere', 'Analogy: one SIM card in any phone', 'H_T07',
            "Analogy: A SIM card built to a common network standard works in any phone that supports it, regardless of brand: just as an OCI-standard container image runs on any provider's container runtime. " + n7))

n8 = '"Stress that the new angle is what carries over to another cloud: the language and workflow, not the resource blocks. Point to the highlighted differences. Exam hook: ask which parts of a Terraform configuration can be reused unchanged on another cloud."'
L8 = 'Terraform is declarative (describes the end state, not the steps)\nIts language and workflow work on any cloud, but resource types differ per provider, so templates are rewritten, not just retargeted'
C8 = [{'text': 'Provider block changes: `aws` becomes `azurerm` or `google`', 'icon': 'i3d:plugin'},
      {'text': 'Resource types change too: `aws_instance` becomes `azurerm_linux_virtual_machine` or `google_compute_instance`, with different arguments', 'icon': 'i3d:cube'},
      {'text': 'What carries over: the HCL language, variables, outputs and the init, plan and apply workflow', 'icon': 'i3d:refresh'},
      {'text': 'Wrapper modules can hide some differences, but each cloud still needs its own implementation underneath', 'icon': 'i3d:layers'}]
add(wide('T08', 'IaC Portability', 'Workflow Across Providers', 'code-compare', 2, n8, lead=L8, items=C8[:2], mark=TF))
add(wide('T08-B', 'IaC Portability', 'Workflow Across Providers', 'code-compare', 2, n8, items=C8[2:], mark=TF, base=2))
add(analogy('T08-AN', 'IaC Portability', 'Workflow Across Providers', 'Analogy: the same grammar, local vocabulary', 'I_T08',
            'Analogy: Writing in the same grammar in every country: sentence structure stays the same but the local vocabulary must be learned: just as Terraform keeps its syntax across clouds while each cloud has its own resource names. ' + n8))

n9 = '"Walk the four steps in order and pause on the broken line: that is the provider-specific cost of the move. Point to the red break icon when discussing the database call. Interview hook: ask which of the four steps would still work if the app used RDS PostgreSQL instead."'
add(wide('T09', 'Redeploy Traced', 'AWS To Azure Case', 'bridges', 4, n9,
         lead='A containerised order-processing service, image `orders-api:1.3.0`, is moved from an AWS EKS cluster to Azure AKS to show exactly where the portability layers hold and where they break',
         items=[{'text': 'Image `orders-api:1.3.0` pulled from ECR, pushed unchanged to Azure Container Registry', 'from': ECR, 'to': ACR, 'icon': 'i3d:container'},
                {'text': 'Terraform block `aws_eks_cluster` is replaced by `azurerm_kubernetes_cluster`', 'from': TF, 'to': TF, 'icon': 'i3d:code'},
                {'text': 'Existing Kubernetes manifests apply to AKS with little or no rewrite', 'from': EKS, 'to': AKS, 'icon': 'i3d:doc'},
                {'text': 'DynamoDB SDK calls, queries and data model must be rewritten for Cosmos DB', 'from': DDB, 'to': ACOS, 'icon': 'i3d:database', 'broken': True}],
         sides=[{'label': 'AWS', 'mark': AWS}, {'label': 'Azure', 'mark': AZ}]))

# ───────────────────────── section 4 · Degrees of Lock-In
breaker(4)
n10 = '"Frame lock-in as a spectrum, not a yes/no label, before naming either end. Point to the bar and ask which criterion matters most for a given workload. Interview angle: ask how lock-in risk might be measured before adopting a service."'
add(wide('T10', 'Lock-In Spectrum', 'Low To High Ends', 'spectrum', 4, n10,
         lead='Not every provider dependency costs the same to undo\nLock-in runs on a spectrum, judged by how hard a workload is to move to another provider',
         ends=[{'label': 'Low Lock-In', 'icons': ['i3d:container', 'i3d:book']}, {'label': 'High Lock-In', 'icons': ['i3d:cubes', 'i3d:api']}],
         items=[{'head': 'Application programming interface (API) surface', 'text': 'How much code calls provider-only methods', 'icon': 'i3d:api'},
                {'head': 'Data format', 'text': 'Open, portable format versus a provider-specific structure', 'icon': 'i3d:doc'},
                {'head': 'Substitutability', 'text': 'An open-source or multi-provider equivalent exists elsewhere', 'icon': 'i3d:refresh'},
                {'head': 'Switching cost', 'text': 'Rework effort, downtime and exit fees combined', 'icon': 'i3d:coin'}]))

n11 = '"Explain that low lock-in comes from building on a specification rather than a vendor\'s engine. Point to the Kubernetes icon and note the same cluster definition deploys on any managed Kubernetes service. Exam hook: ask for two examples of open-standard building blocks."'
add(points('T11', 'Low Lock-In End', 'Containers Open Standards', [
    P('The core Kubernetes API is the same on EKS, AKS and GKE', K8S, 1),
    P('Open-source database engines (PostgreSQL, MySQL) run self-managed on any provider', PG, 2),
    P('Standard protocols (HTTP, gRPC) keep application code independent of the host cloud', 'i3d:globe', 3),
], 'fan-rows', n11,
    lead='At the low end, a workload is built on specifications no single provider owns, so the same artifact or configuration moves to another cloud with minimal changes'))

n12 = '"Walk the table row by row, pointing at the Example row first to ground each end in a real AWS service. Stress that data transfer charges, where they apply, add an exit bill on top of the exit effort. Interview hook: ask why a team might still accept high lock-in for a managed service."'
R = lambda text: {'text': text, 'tone': 'risk'}
add({'id': 'T12', 'layout': 'table', 'kicker': 'High Lock-In End', 'title': 'Proprietary Managed APIs',
     'lead': "At the high end, a workload calls a provider's own API or data model with no direct equivalent elsewhere, so leaving means rewriting, not redeploying\nEgress fees (data-out charges) add to the migration bill, though some providers waive them for customers leaving entirely",
     'table': {'type': 'table', **PROPS.get('T12', {}).get('_table', {}), 'columns': [
         {'label': 'Dimension', 'icon': 'i3d:list', 'weight': 0.8}, {'label': 'Low Lock-In', 'icon': 'i3d:unlock', 'weight': 1},
         {'label': 'High Lock-In', 'icon': 'i3d:lock', 'weight': 1}],
         'rows': [
             {'icon': 'i3d:cube', 'cells': ['Example services', 'Containers, Kubernetes, open databases', R("Lambda event triggers, DynamoDB's API")]},
             {'icon': 'i3d:wrench', 'cells': ['Rework to migrate', 'Redeploy same artifact elsewhere', R('Rewrite application logic and data model')]},
             {'icon': 'i3d:coin', 'cells': ['Exit cost', 'Mainly re-testing effort', R('Rewrite cost plus any data transfer fees')]},
             {'icon': 'i3d:scale', 'cells': ['Why chosen anyway', 'Portability valued over convenience', R('Faster delivery, less undifferentiated work')]},
         ]},
     'note': {'text': 'This spectrum decides which workloads suit a multi-provider strategy', 'tone': 'info', 'bg': 'blue'},
     'notes': n12})

# ───────────────────────── section 5 · Multi-Cloud Patterns & Provider Choice
breaker(5)
n13 = '"Stress that both sides carry real traffic, unlike a backup sitting unused. Give AWS Route 53 weighted routing as the mechanism that splits traffic. Likely interview question: what breaks if sync lags between the two sides."'
add(points('T13', 'Active-Active Pattern', 'Simultaneous Live Traffic', [
    P('Traffic split by DNS or a global load balancer across providers', 'i3d:globe', 1),
    P('Both environments handle real user requests at all times', 'i3d:users', 2),
], 'twin-cloud', n13,
    lead='Running identical copies of a workload on two providers at once, with both serving users continuously, is called active-active deployment: neither side sits idle waiting for a failure'))
add(points('T13-B', 'Active-Active Pattern', 'Simultaneous Live Traffic', [
    P("One provider's failure reduces capacity, but the service stays up if the other can carry the load", 'i3d:gauge', 1),
    P('Requires data kept synchronised live across both providers', 'i3d:refresh', 2),
], 'twin-cloud', n13))
add(analogy('T13-AN', 'Active-Active Pattern', 'Simultaneous Live Traffic', 'Analogy: two ticket counters open together', 'I_T13',
            'Analogy: Two railway ticket counters open together, both selling tickets at the same time: just as active-active keeps every provider live and sharing real traffic, not held in reserve. ' + n13))

n14 = '"Point to the failover-time row first since that is the real trade-off being bought. Mention AWS Route 53 failover routing as the concrete mechanism behind the switch. Exam hook: ask which pattern suits a workload that tolerates a few minutes of downtime."'
add(wide('T14', 'Active Vs Passive', 'Standby Vs Live', 'mirror', 4, n14,
         lead='Active-passive keeps a secondary provider on standby, only taking over traffic when the primary fails, trading failover speed for lower running cost',
         sides=[{'label': 'Active-Active'}, {'label': 'Active-Passive', 'arrow': 'Activates On Failure'}],
         rows=[{'aspect': 'Traffic', 'icon': 'i3d:router', 'cells': ['Both providers serve live', 'Standby gets no traffic until failover']},
               {'aspect': 'Cost', 'icon': 'i3d:coin', 'cells': ['Higher, duplicate live capacity', 'Lower, standby scaled down']},
               {'aspect': 'Failover Time', 'icon': 'i3d:stopwatch', 'cells': ['Near-instant, already serving', 'Minutes, standby must activate']},
               {'aspect': 'Complexity', 'icon': 'i3d:gear', 'cells': ['High, needs live data sync', 'Lower, sync can lag slightly']}]))

n15 = '"Make clear placement is per-component, not all-or-nothing across a provider. Point to Route 53 as the actual AWS screen doing the routing. Ask why a compliance rule might override a latency-optimal region choice."'
add(wide('T15', 'Workload Placement', 'Where Workloads Run', 'region-map', 4, n15,
         lead="Choosing a pattern decides how failover happens; workload placement decides which provider or region actually runs each part of an application",
         items=[{'text': 'Latency-sensitive services placed nearest to user regions', 'icon': 'i3d:stopwatch'},
                {'text': "Compliance-bound data kept within a mandated country's region", 'icon': 'i3d:database'},
                {'text': "Specialised workloads placed where a provider's managed service excels", 'icon': 'i3d:chip'},
                {'text': 'Traffic routed globally using DNS, for example AWS Route 53', 'icon': R53}],
         providers=[{'label': 'AWS', 'mark': AWS}, {'label': 'Azure', 'mark': AZ}, {'label': 'Google Cloud', 'mark': GC}]))

n16 = '"Walk the table top to bottom, not all five at once. Cost line: reserved or committed-use discounts (lower prices for committing to steady usage) often tip the price criterion only past sustained utilisation. Interview angle: name one criterion a team underestimates most often: usually skills."'
add(wide('T16', 'Choosing A Provider', 'Five Decision Criteria', 'checklist', 5, n16,
         lead='Placing a workload with a specific provider rests on a small set of factors that change its cost, risk and delivery speed',
         columns=['Criterion', 'What It Decides'],
         rows=[{'head': 'Services', 'text': "Whether the provider's managed services fit the workload", 'icon': 'i3d:cubes'},
               {'head': 'Price', 'text': 'On-demand rates, discount tiers and egress (data-out) fees', 'icon': 'i3d:coin'},
               {'head': 'Regions', 'text': 'Availability near users and disaster-recovery zones', 'icon': 'i3d:globe'},
               {'head': 'Compliance', 'text': 'Data residency and regulatory certification coverage', 'icon': 'i3d:certificate'},
               {'head': 'Skills', 'text': "Team's existing expertise with that provider's tools", 'icon': 'i3d:book'}],
         providers=[{'label': 'AWS', 'mark': AWS}, {'label': 'Azure', 'mark': AZ}, {'label': 'Google Cloud', 'mark': GC}]))

# ───────────────────────── closing
add({'id': 'S-QUIZ', 'layout': 'quiz', 'notes': (
    'Quiz on Multi-Cloud Deployment. '
    'Q1. What problem does portability counter? Answer: Vendor lock-in, being so tied to one provider that leaving is costly. '
    'Q2. What sets the exit price of a cloud contract? Answer: Migration cost: rebuild effort, data transfer and retraining. '
    'Q3. Name the identity service of each provider. Answer: AWS IAM, Microsoft Entra ID, Google Cloud IAM. '
    'Q4. What is the Azure equivalent of AWS Lambda? Answer: Azure Functions (Cloud Run functions on GCP). '
    'Q5. What changes when a Terraform template moves from AWS to Azure? Answer: The provider block and the resource types; the HCL language and the init, plan and apply workflow carry over. '
    'Q6. In the orders-api move, which piece had to be rewritten? Answer: The DynamoDB SDK calls, queries and data model, for Cosmos DB. '
    'Q7. Which pattern keeps both providers serving live traffic? Answer: Active-active. '
    'Q8. Name the five criteria for choosing a provider. Answer: Services, price, regions, compliance and skills.')})
add({'id': 'S-TAKEAWAYS', 'layout': 'takeaways', 'notes': 'Key Takeaways\n' + '\n'.join(f'{i+1}. {t}' for i, t in enumerate(AGENDA_TR))})
add({'id': 'S-NEXT', 'layout': 'next', 'title': 'Cost Optimization Strategies', 'notes': 'Upcoming Session : Cost Optimization Strategies'})
add({'id': 'S-THANKS', 'layout': 'thanks', 'title': 'Thank You'})
add({'id': 'S-BEST', 'layout': 'thanks', 'title': 'All the Best'})

deck = {'engine': 1, 'meta': {
    'title': 'Multi-Cloud Deployment', 'course': 'Cloud Computing', 'htmlName': 'multi-cloud-deployment',
    'previous': {'title': 'Deployment Strategies & Rollback', 'items': RECAP},
    'agenda': AGENDA,
    # the agenda frame's own line breaks: 'Lock-In' must never break at its hyphen (rule 36), Session 18's mechanism
    'agendaLabels': ['Portability &\nLock-In', 'Service Mapping\nAcross Providers', 'Deploying the Same\nWorkload Elsewhere',
                     'Degrees of\nLock-In', 'Multi-Cloud Patterns\n& Provider Choice'],
    'agendaWeights': [0.8, 1, 1.2, 0.8, 1.2],
    'next': 'Cost Optimization Strategies'}, 'slides': S}
json.dump(deck, open(os.path.join(DECK, 'deck.json'), 'w'), indent=1, ensure_ascii=False)
print(len(S), 'slides')
