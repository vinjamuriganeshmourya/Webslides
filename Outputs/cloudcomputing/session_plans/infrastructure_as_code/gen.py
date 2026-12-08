"""Session 24 Infrastructure as Code: writes deck.json and the plan's deck table from tr.txt (by hand, verbatim).
Run once; afterwards deck.json is the source.  python3 gen.py <deckDir> <planTablesOut>"""
import json, sys

DECK, PLAN = sys.argv[1], sys.argv[2]


def P(text, icon, at=None):
    p = {'text': text, 'icon': icon}
    if at is not None:
        p['at'] = at
    return p


def fig(name, steps, **props):
    return {'type': 'custom', 'name': name, 'props': {'steps': steps, **props}}


SPEC = {}  # id -> (TR, figure spec) for the plan
PW = 520   # one pointsW for every points frame (standing correction 18)


def points(id, tr, kicker, title, pts, name, spec, lead=None, notes='', pointsW=PW, figH=380, note=None, loop=None, props=None):
    steps = len({p.get('at', i + 1) for i, p in enumerate(pts)})
    s = {'id': id, 'layout': 'points', 'kicker': kicker, 'title': title}
    if lead:
        s['lead'] = lead.replace('`', '')  # a lead renders no code spans (S19)
    s['points'] = pts
    s['figure'] = fig(name, steps, **(props or {}))
    s['figH'] = figH
    s['pointsW'] = pointsW
    if note:
        # user 2026-11-30 (slide 32): the note box is blue in one colour family (background, rim, glow, side bar)
        s['note'] = {'text': note, 'tone': 'info', 'bg': 'blue'}
    if loop:
        # review 2026-12-01 (slide 47): points light one at a time and the figure follows (`litAt`); point 1 holds 3 s
        s['pointsLoop'] = loop
    s['notes'] = notes
    SPEC[id] = (tr, f'`{name}` ({steps} steps): {spec}')
    return s


def leadfig(id, tr, kicker, title, lead, name, steps, spec, notes, figW=1100, figH=330, leadW=1000):
    SPEC[id] = (tr, f'`{name}` ({steps} steps): {spec}')
    return {'id': id, 'layout': 'lead', 'kicker': kicker, 'title': title, 'lead': lead.replace('`', ''), 'leadW': leadW,
            'figure': fig(name, steps), 'figW': figW, 'figH': figH, 'notes': notes}


def analogy(id, tr, kicker, title, label, base, spec, notes):
    SPEC[id] = (tr, f'`{base}Everyday` / `{base}Concept`: {spec}')
    return {'id': id, 'layout': 'analogy', 'label': label, 'kicker': kicker, 'title': title, 'h': 390,
            'everyday': fig(base + 'Everyday', 0), 'concept': fig(base + 'Concept', 0), 'notes': notes}


def table(id, tr, kicker, title, lead, columns, rows, notes, spec='', note=None, **extra):
    t = {'type': 'table', 'columns': columns, 'rows': rows, **extra}
    s = {'id': id, 'layout': 'table', 'kicker': kicker, 'title': title}
    if lead:
        s['lead'] = lead
    s['table'] = t
    if note:
        s['note'] = {'text': note, 'tone': 'info'}
    s['notes'] = notes
    SPEC[id] = (tr, 'table only' + (f'; {spec}' if spec else ''))
    return s


def col(label, icon, weight=1):
    return {'label': label, 'icon': icon, 'weight': weight}


AGENDA = ['Need for Infrastructure as Code', 'Declarative vs Imperative', 'Providers & Resources',
          'The Core Workflow', 'State, Variables & Outputs']
AGENDA_FULL = [
    'Need for Infrastructure as Code: Problems with manual provisioning: drift, irreproducibility & no audit trail; infrastructure as a versioned artifact',
    'Declarative vs Imperative: Desired state vs scripted steps; IaC tool landscape: Terraform & AWS CloudFormation compared',
    'Providers & Resources: Provider configuration; resource blocks & attributes; dependencies & the dependency graph',
    'The Core Workflow: init, plan, apply & destroy; reading a plan before apply',
    'State, Variables & Outputs: Purpose of state; the state file; input variables; outputs',
]
RECAP_FULL = [
    'Pipeline Anatomy: Triggers, jobs, steps & runners; workflow definition as code',
    'Build & Test Stages: Linting, unit tests & quality gates; fail-fast behaviour',
    'Container Build & Publish: Building images in the pipeline; publishing to a registry',
    'Security in the Pipeline: Dependency, image & secret scanning; shift-left security',
    'Deployment & AI Assistance: Automated deployment; approval gates & environment protection; AI-drafted workflows & verification practices',
]

IMG = lambda n: f'img:images/{n}'
TF, CFN = IMG('tech-terraform.svg'), IMG('aws-cloudformation.svg')
GIT, GITHUB = IMG('tech-git.png'), IMG('tech-github.png')
S3, DDB, TRAIL = IMG('aws-s3.svg'), IMG('aws-dynamodb.svg'), IMG('aws-cloudtrail.svg')
S = []
add = S.append

# ───────────────────────── opening
add({'id': 'S-WELCOME', 'layout': 'brand'})
add({'id': 'S-TITLE', 'layout': 'title', 'notes': 'TR title line: Session 24 : Infrastructure as Code'})
add({'id': 'S-RECAP', 'layout': 'recap', 'notes': 'RECAP: Session 23 : CI/CD Pipelines\n' + '\n'.join(f'{i+1}. {t}' for i, t in enumerate(RECAP_FULL))})
add({'id': 'S-AGENDA', 'layout': 'agenda', 'notes': "Agenda for Today's Session\n" + '\n'.join(f'{i+1}. {t}' for i, t in enumerate(AGENDA_FULL))})

# ───────────────────────── section 1 · Need for Infrastructure as Code
add({'id': 'D1', 'layout': 'breaker', 'index': 1, 'notes': AGENDA_FULL[0]})
n1 = '"Open by asking how a team keeps ten environments identical when each is built by hand. Point to the drift picture and name the three failures: drift, irreproducibility, no audit trail. Interview hook: drift is a common root-cause question for \'why did staging work but production failed\'."'
lead1 = 'Manual console setup becomes inconsistent across environments\nIaC uses code files to create infrastructure consistently and repeatedly'
fig1 = ('Visual Guidance: before/after picture. Left panel `Manual`: a person at a console (laptop) and three server tiles '
        'whose settings differ slightly (one gear turned, one extra port, one older version tag), an orange `Drift` tag. Right '
        'panel `IaC`: one highlighted code file tile (the Terraform mark on its corner) with three elbow wires into three '
        'IDENTICAL server tiles, a green tick on each.')
add(points('T01', 1, 'Manual Provisioning Problem', 'Clicking Through Consoles', [
    P('Config drift: environments slowly diverge from one another', 'i3d:server'),
    P('Irreproducibility: nobody can rebuild the exact same setup twice', 'i3d:replica'),
], 'A_T01', fig1 + ' Point 1: the three left servers each change one setting in turn and the Drift tag lights; point 2: a rebuild arrow from a server to a fresh copy that comes out different (orange cross on the mismatch). Loop: the left settings keep shifting, the right side stays identical, a token rides file → servers.',
    lead=lead1, notes=n1))
add(points('T01-B', 1, 'Manual Provisioning Problem', 'Clicking Through Consoles', [
    P('No audit trail: console changes carry no reviewed record of what was intended or why', 'i3d:log'),
    P('Scaling pain: ten servers mean ten rounds of identical manual work', 'i3d:hourglass'),
], 'A_T01B', 'Same before/after figure as T01. Point 3: console clicks land on the left servers while a log tile beside them stays blank (no lines, a dashed outline); point 4: the left side shows a stack of repeated click rounds with an hourglass, the right side one file fanning out to many identical servers at once. Loop as T01.',
    notes=n1))
add(analogy('T01-AN', 1, 'Manual Provisioning Problem', 'Clicking Through Consoles', 'Analogy: houses from memory and houses from one blueprint', 'H_T01',
    '**houses from memory vs one blueprint**, 3D: everyday card, a building site: on the left two builders putting up three small houses from memory, each house slightly different (roof colour, window count, door side); on the right one builder holding an unrolled blueprint IN FRONT of the body, three identical houses behind; concept card, 3D: one glowing code file on a stand feeding three identical server racks, while three mismatched racks stand faded on the other side; no text.',
    'TR analogy: Builders who put up each house from memory end up with houses that differ in small ways, but builders who follow one blueprint get identical houses every time: just as one IaC file builds every environment the same way. ' + n1))

n2 = '"Explain that CloudTrail records that an API call happened, not the intended desired configuration — that gap is why drift is hard to trace. Ask: why does an unreviewed console change hurt more than a scripted one? Mention this connects directly to the audit-trail gap raised on the previous slide."'
fig2 = ('Visual Guidance: a timeline strip above one running server tile: three dated manual changes made directly on the '
        'server, each an UNLABELLED sticky note (no text, a calendar mark for the date) pinned to the strip with a wire down '
        'to the server, ending in a large question mark over the server (`True State?` is NOT drawn: the question mark alone).')
add(points('T02', 2, 'Drift Mechanism', 'How Gaps Appear', [
    P('One engineer patches a server directly during an incident', 'i3d:wrench'),
    P('Another adjusts a setting through the console with no review or recorded reason', 'i3d:laptop'),
    P('No single file states what the server should look like', 'i3d:doc'),
], 'A_T02', fig2 + ' Point 1: note 1 arrives with a wrench and an alert bell (incident) and the server changes; point 2: note 2 arrives from a laptop (console), no review tick; point 3: a doc tile beside the server drawn empty and dashed (no file), the question mark lights. Loop: the notes pulse in date order, the question mark bobs.',
    lead='Drift builds up because manual changes happen outside any record, so the running system and its intended design quietly stop matching',
    notes=n2))
add(points('T02-B', 2, 'Drift Mechanism', 'How Gaps Appear', [
    P('AWS CloudTrail logs API calls, but not the intended configuration or the reason', TRAIL),
    P('Debugging an outage means comparing servers by hand', 'i3d:search'),
], 'A_T02B', 'Same timeline figure as T02. Point 4: the AWS CloudTrail mark (white tile) under the strip catches each note as a log line (tick for the call) while an empty dashed `Reason` slot stays empty; point 5: two server tiles side by side with a magnifier sweeping between them. Loop: the magnifier sweeps, the CloudTrail lines tick.',
    notes=n2))

n3 = '"Tie this back to the drift problem: a versioned file removes the guesswork about what the server should look like. Note that this is the same commit-review workflow already used for application code. Exam hook: expect a question contrasting configuration drift with a versioned, auditable definition."'
lead3 = "Infrastructure as Code (IaC) treats a server's definition as a file stored in version control, the same system already used for application code, so every change is tracked rather than clicked"
fig3 = ('Visual Guidance: a Git commit history line (Git mark at its start) with three commit dots, each pointing (elbow wire) '
        'to a snapshot card of a server configuration (server icon + three setting bars); the latest commit highlighted with '
        'the tag `Current Infrastructure`.')
add(points('T03', 3, 'Infra As Artifact', 'Code In Git', [
    P('Each change is a Git commit with author and timestamp', GIT),
    P('A pull request review happens before infrastructure changes', 'i3d:merge'),
], 'B_T03', fig3 + ' Point 1: the three commits arrive left to right, each with a person and a clock chip beside it; point 2: a pull-request merge tile with an approval tick sits before the third commit. Loop: a token rides the history line, the latest commit glows.',
    lead=lead3, notes=n3))
add(points('T03-B', 3, 'Infra As Artifact', 'Code In Git', [
    P('Rolling back means reverting to a previous commit and applying it', 'i3d:refresh'),
    P('The committed file is the single source of truth, not memory', 'i3d:target'),
], 'B_T03B', 'Same history figure. Point 3: a curved-free orthogonal rollback wire from the latest commit back to commit 2, whose snapshot then lights as current; point 4: one file tile (doc + Git mark) under the line with a target mark, a faded thought-bubble (memory) crossed out beside it. Loop as T03.',
    notes=n3))

# ───────────────────────── section 2 · Declarative vs Imperative
add({'id': 'D2', 'layout': 'breaker', 'index': 2, 'notes': AGENDA_FULL[1]})
n5 = '"Explain that every IaC tool picks one of two styles for expressing infrastructure, and that Terraform and CloudFormation are the two tools compared in this session. Mention the AWS CloudFormation console\'s Stacks page as where templates actually run. Interviewers often ask which paradigm a given tool follows. Mention OpenTofu as the open-source community fork of Terraform."'
fig5 = ('Visual Guidance: two-box diagram. Left box `Style` holding two cards, `Declarative` (a destination pin) and '
        '`Imperative` (a numbered step list); right box `Tool` holding the Terraform mark and the AWS CloudFormation mark, each '
        'marked with its scope (Terraform: AWS + Azure + GCP marks; CloudFormation: the AWS mark only).')
add(points('T05', 5, 'IaC Approaches Tools', 'Two Styles Two Tools', [
    P('Declarative IaC: describes the desired end state only', 'i3d:pin'),
    P('Imperative IaC: scripts the exact ordered steps to take', 'i3d:list'),
], 'B_T05', fig5 + ' Point 1 lights the Declarative card; point 2 the Imperative card (the Tool box shown faded). Loop: the pin bobs, the step list ticks down.',
    lead='Teams writing infrastructure code choose a style for expressing intent and a tool for executing it; both choices shape how reliably a system reaches its target state',
    notes=n5))
add(points('T05-B', 5, 'IaC Approaches Tools', 'Two Styles Two Tools', [
    P('Terraform: multi-cloud tool from HashiCorp, written in HashiCorp Configuration Language (HCL)', TF),
    P('AWS CloudFormation: native AWS service, templates in JSON or YAML', CFN),
], 'B_T05B', 'Same two-box diagram. Point 3 lights the Terraform card with three scope wires to the AWS, Azure and GCP marks and an `HCL` file chip; point 4 lights the CloudFormation card with one wire to the AWS mark and `JSON` / `YAML` file chips. Loop: tokens ride the scope wires.',
    notes=n5))

n6 = '"Stress that declarative tools converge to the same end state no matter how many times they run, while imperative scripts replay exact commands. Point out that re-running a creation script can create duplicate resources if not scripted carefully. Expect an interview question asking which model Terraform and CloudFormation follow."'
lead6 = ('Stating what the final setup should look like differs from listing each command to build it\n'
         'Declarative Infrastructure as Code (IaC) specifies the desired state and lets the tool work out the steps; imperative IaC is a script of ordered actions the engineer must get right')
fig6 = ('Visual Guidance: side-by-side icons, a destination pin tagged `Declarative` (left lane: a desired-state card with one '
        'server, the tool finds its own path to it) and a numbered step list tagged `Imperative` (right lane: steps 1-2-3 '
        'executed in order onto a server).')
add(leadfig('T06', 6, 'Declarative Vs Imperative', 'Desired State Vs Steps', lead6, 'C_T06', 2,
    fig6 + ' Step 1 the declarative lane (pin, desired-state card, the tool choosing its own path); step 2 the imperative lane (numbered rows executed in order). Loop: a token rides each lane.',
    n6, figH=300))
add(points('T06-B', 6, 'Declarative Vs Imperative', 'Desired State Vs Steps', [
    P('Re-running a declarative configuration gives the same end state, called idempotency', 'i3d:pin'),
    P('Imperative scripts execute line by line with no automatic diffing', 'i3d:list'),
], 'C_T06B', 'The two lanes of T06, side by side. Point 1: the declarative lane runs twice (a refresh mark, a run counter) and the end state stays one server, green tick; point 2: the imperative step rows light one by one, top to bottom, with no compare mark. Loop: both lanes replay.',
    notes=n6))
add(points('T06-C', 6, 'Declarative Vs Imperative', 'Desired State Vs Steps', [
    P('Re-running an imperative script can duplicate resources without careful checks', 'i3d:replica'),
    P('Declarative state drifts visibly when manual changes bypass the tool', 'i3d:eye'),
], 'C_T06C', 'Same two lanes as T06-B. Point 3: the imperative script runs again and a second identical server appears (orange alert on the duplicate); point 4: a hand-change lands on the declarative server and the desired-state card shows the mismatch with an eye mark (visible drift). Loop as T06-B.',
    notes=n6))
add(analogy('T06-AN', 6, 'Declarative Vs Imperative', 'Desired State Vs Steps', 'Analogy: a chef given the result and a cook following a recipe', 'H_T06',
    '**the final taste vs a fixed recipe**, 3D: everyday card, a kitchen: a diner shows a chef a photo-card of the finished dish and the chef freely picks ingredients and cooks it his own way; concept card, 3D: a cook at a second counter following a recipe stand with numbered cards, each step done in order (chop, stir, plate) to reach the same dish; no text on either card.',
    'TR analogy: Cooking a dish by specifying the final taste and result lets the chef decide the steps, while following a fixed recipe requires completing each step in order: just as declarative IaC defines the desired state, while imperative IaC specifies the exact steps to reach it. ' + n6))

n7 = '"Explain that multi-cloud teams often pick Terraform while AWS-only shops lean on CloudFormation\'s native integration. Point to the CloudFormation Stacks page as where templates actually deploy. A common interview question asks why Terraform works across providers while CloudFormation does not."'
AWS, AZ, GCP = IMG('tech-aws.png'), IMG('azure.svg'), IMG('gcp.svg')
add(table('T07', 7, 'Terraform Vs CloudFormation', 'Tool Comparison',
    'Terraform and CloudFormation both follow the declarative model, so the real choice is about scope, language and portability, not paradigm\nWriting any template still requires telling the tool which cloud provider and resources to manage',
    [col('Aspect', 'i3d:list', 0.7), col('Terraform', TF, 1.25), col('AWS CloudFormation', CFN, 1.15)],
    [{'icon': 'i3d:globe', 'cells': ['Scope', {'text': 'Multi-cloud (AWS, Azure, GCP)', 'icons': [AWS, AZ, GCP]}, {'text': 'AWS-only', 'icons': [AWS]}]},
     {'icon': 'i3d:code', 'cells': ['Language', 'HashiCorp Configuration Language (HCL)', 'JSON or YAML template']},
     {'icon': 'i3d:database', 'cells': ['State tracking', 'Separate state file managed by Terraform', 'Managed internally by AWS']},
     {'icon': 'i3d:terminal', 'cells': ['Console/access', 'Command-line driven, HCP Terraform (formerly Terraform Cloud) optional', 'AWS Console: CloudFormation Stacks page']}],
    n7, spec='Visual Guidance: four-row comparison table, one small logo icon beside each tool\'s column header; the closing TR line goes to T07-B',
    logo=True, compact=True, size=15))
add(leadfig('T07-B', 7, 'Terraform Vs CloudFormation', 'Tool Comparison',
    "Multi-cloud estates favour Terraform's portability, while AWS-only shops lean on CloudFormation's native integration; the next step is tracing how either tool actually runs a change",
    'B_T07B', 2, 'The TR table\'s closing line, drawn (the table frame has no room under it). Step 1 `Multi-Cloud Estate`: the Terraform mark on a plinth with orthogonal wires to three cloud tiles carrying the AWS, Azure and GCP marks (one HCL file moving to each); step 2 `AWS-Only Shop`: the AWS CloudFormation mark plugged straight into an AWS cloud tile, a small drawn CloudFormation console card `Stacks` (rows with status ticks, from the speaker notes) inside it. Under both, a faint arrow on to a terminal tile (the next step: how a tool runs a change). Loop: the files ride, the stack rows tick.',
    n7, figH=320))

# ───────────────────────── section 3 · Providers & Resources
add({'id': 'D3', 'layout': 'breaker', 'index': 3, 'notes': AGENDA_FULL[2]})
n8 = '"Set up the three pieces before going deep on each. Mention that the plan/apply loop comes later in the session; first look inside the configuration file itself. Exam angle: ask what a provider block configures versus a resource block."'
add(points('T08', 8, 'Terraform Building Blocks', 'Provider, Resource, Graph', [
    P('Provider: the plugin plus region and credentials that point Terraform at a cloud', 'i3d:plugin'),
    P('Resource block: one infrastructure object and its settings', 'i3d:cube'),
    P("Dependency: one resource needing another's output first", 'i3d:link'),
    P('Dependency graph: the order Terraform builds things in', 'i3d:graph'),
], 'C_T08', 'Visual Guidance: three connected boxes left to right, `Provider` block (plugin icon with a cloud and a region pin), `Resource` block (two resource cards, a cube and a server), `Dependency Graph` (three nodes joined by arrows); orthogonal arrows show provider feeds resource, resources feed the graph. Point 1 the provider box lights (plugin, region, key); point 2 one resource card lights; point 3 a link wire from one resource card to the other lights (output → input token); point 4 the graph box lights and its nodes number themselves in build order (walk, no number badges: the lit node walks). Loop: tokens ride provider → resource → graph.',
    lead='A Terraform configuration is built from three connected pieces: a provider that names the target cloud, resource blocks that describe what to create there, and the links between those blocks',
    notes=n8))

n9 = '"Point out the provider block is configuration, not code logic — just naming the target and its region. Note this is a one-time setup at the top of a Terraform project. Exam hook: ask why multi-cloud Terraform needs multiple provider blocks."'
code9 = ('Visual Guidance: code snippet box showing a short provider block with `aws` and `region` fields highlighted. The '
         'card (HCL, ligatures off, TR values only): `terraform {` / `required_providers {` / `aws = { source = "hashicorp/aws", version = "~> 5.0" }` / `}` / `}` / blank / `provider "aws" {` / `region = "ap-south-1"` / `}`; '
         'beside it, wired to the lit line, the thing it names.')
add(points('T09', 9, 'Provider Configuration', 'Naming The Target', [
    P('Declares the cloud: AWS, Azure, GCP or another target', 'i3d:cloud'),
    P('Sets region: for example, `ap-south-1` for Mumbai', 'i3d:pin'),
    P('Credentials are better read from the environment or an IAM role than written in the file', 'i3d:key'),
], 'D_T09', code9 + ' Point 1 lights `provider "aws"` and a wire to the AWS mark (Azure and GCP marks faint beside it); point 2 lights the `region` line and a map pin tile `Mumbai`; point 3: a key tile outside the code card riding in from an environment tile (terminal) and an IAM role tile (IAM mark), a crossed-out key inside the file. Loop: the lit line glows, a token rides the wire.',
    lead="A provider is the plugin that lets Terraform speak to a specific cloud's API; the provider block tells Terraform which cloud, which account, and which region to act on",
    notes=n9))
add(points('T09-B', 9, 'Provider Configuration', 'Naming The Target', [
    P('`required_providers` pins the provider version so every run behaves the same', 'i3d:lock'),
    P('Multiple providers allowed for multi-cloud configurations', 'i3d:cloud'),
], 'D_T09B', 'Same code card, the file now pinning both providers (review 2026-11-30): `required_providers` holds `aws = { source = "hashicorp/aws", version = "~> 5.0" }` and `azurerm = { source = "hashicorp/azurerm", version = "~> 4.0" }`, then `provider "aws" { region = "ap-south-1" }`; stage 566 x 460. Point 4 lights the `required_providers` lines with a padlock on each version and two runs (two terminal tiles) producing the same result; point 5: a second block `provider "azurerm" {` appears under the first, wires to the AWS and Azure marks. Loop: as T09.',
    notes=n9, figH=460))
add(analogy('T09-AN', 9, 'Provider Configuration', 'Naming The Target', 'Analogy: choosing the courier company for a delivery', 'H_T09',
    '**choosing a courier company**, 3D: everyday card, a person with a parcel at a counter choosing between two courier companies (two vans in different livery, two different label forms on the counter, one with a pickup slot, one with a drop box); concept card, 3D: one resource cube going through two different plugin machines (one AWS-orange, one Azure-blue) that each build it a different way into its own cloud; no text.',
    'TR analogy: A provider is like choosing which courier company handles a delivery: the address format and pickup rules differ by company, exactly as the same resource type is created differently by each provider\'s plugin. ' + n9))

n10 = '"Walk through the type-name-attribute pattern line by line on the sample block. Stress that the local name is only for referencing inside the configuration, never the real cloud resource name. Exam hook: ask what identifies a resource uniquely inside the state."'
add(leadfig('T10', 10, 'Resource Blocks', 'Type, Name, Attributes',
    'Each infrastructure object a configuration manages is written as one resource block, identified by its type and a local name, with attributes describing its desired settings',
    'D_T10', 4, 'Visual Guidance: annotated code box `resource "aws_instance" "web_server" {` / `ami           = "ami-0abcdef1234567890"` / `instance_type = "t3.micro"` / `}` / blank / `resource "aws_eip" "web_ip" {` / `instance = aws_instance.web_server.id` / `}` with arrows labelling the parts: `Type`, `Name`, `Attribute`, `Reference`; to the right, the real things: an EC2 instance (EC2 mark) for the first block, an Elastic IP for the second, a wire from the reference back to the instance. Step 1 type, 2 name, 3 attribute, 4 reference (each step lights its token in the code and its label). Loop: the lit part walks.',
    n10, figH=364))
add(table('T10-B', 10, 'Resource Blocks', 'Type, Name, Attributes', None,
    [col('Part', 'i3d:cubes', 0.8), col('Example', 'i3d:code', 1.25), col('Meaning', 'i3d:doc', 1.25)],
    [{'icon': 'i3d:cube', 'cells': ['Resource type', '`aws_instance`', 'Which object kind Terraform manages']},
     {'icon': 'i3d:tag', 'cells': ['Local name', '`web_server`', 'How this block is referenced elsewhere']},
     {'icon': 'i3d:toggle', 'cells': ['Attribute', '`instance_type = "t3.micro"`', 'A configurable property of the object']},
     {'icon': 'i3d:link', 'cells': ['Reference', '`aws_instance.web_server.id`', "Another block reading this resource's output"]}],
    n10, spec='the TR table, after the annotated code (S22 T05 pattern)'))

n11 = '"Explain that most dependencies need no special keyword — referencing an attribute is enough. Mention depends_on only for the rare case with no attribute link, such as an IAM permission needed before an action runs. Exam hook: ask the difference between implicit and explicit dependency."'
code11 = ('Visual Guidance: two small code blocks side by side, `resource "aws_subnet" "app" {` / `vpc_id = aws_vpc.main.id` / `cidr_block = "10.0.1.0/24"` / `}` and '
          '`resource "aws_instance" "web" {` / `ami           = "ami-0abcdef1234567890"` / `instance_type = "t3.micro"` / `subnet_id     = aws_subnet.app.id` / `}`, an arrow drawn from `aws_subnet.app.id` to the subnet block.')
add(points('T11', 11, 'Resource Dependencies', 'Implicit And Explicit', [
    P("Implicit dependency: one block's attribute references another block", 'i3d:link'),
    P('Explicit dependency: `depends_on` forces an order with no reference', 'i3d:flag'),
], 'D_T11', code11 + ' Point 1 lights the `subnet_id` line and draws the arrow; point 2: the line `depends_on    = [aws_iam_role_policy.app]` appears in the instance block with an IAM mark tile it points to (no attribute link, a flag). Loop: a token rides the reference arrow.',
    lead='A resource often needs a value another resource produces, for instance a server needing the ID of the network it sits in; Terraform tracks this link automatically from the reference in the code',
    notes=n11))
add(points('T11-B', 11, 'Resource Dependencies', 'Implicit And Explicit', [
    P('Terraform infers creation order from these references alone', 'i3d:graph'),
    P('A changed upstream resource triggers recalculation downstream', 'i3d:refresh'),
], 'D_T11B', 'Same two blocks. Point 3: under them a build-order strip, subnet tile first then instance tile, an arrow between (order read from the reference); point 4: the subnet block\'s cidr line changes (value flips) and a refresh mark ripples down the arrow to the instance block. Loop: the change ripples.',
    notes=n11))

n12 = '"Use the graph to explain why Terraform can create unrelated resources at the same time instead of strictly one after another. Point to the independent node as something built in parallel with the chain. Exam hook: ask what happens if two resources reference each other, creating a cycle."'
fig12 = ('Visual Guidance: directed graph, `VPC` node → `Subnet` node → `Instance` node (VPC, subnet and EC2 marks on plinths), '
         'with a separate independent `Security Group` node off to the side; arrows showing build order.')
add(points('T12', 12, 'Dependency Graph', 'Build Order Resolved', [
    P('Nodes: each resource and data source in the configuration', 'i3d:cube'),
    P('Edges: a dependency from one resource to another', 'i3d:link'),
], 'E_T12', fig12 + ' Point 1 the four nodes arrive; point 2 the edges draw in build order. Loop: a token walks VPC → Subnet → Instance.',
    lead='Terraform assembles every resource and its references into a directed graph before touching the cloud, then walks that graph to decide what can be built in parallel and what must wait',
    notes=n12, figH=330))
add(points('T12-B', 12, 'Dependency Graph', 'Build Order Resolved', [
    P('Independent resources are created in parallel for speed', 'i3d:bolt'),
    P('A cycle in the graph is rejected before any apply runs', 'i3d:stop'),
], 'E_T12B', 'Same graph. Point 3: VPC and Security Group build at the same moment (two build rings fill together), then subnet, then instance; point 4: a dashed faded cycle edge from Instance back to Subnet, an orange stop mark on it (rejected). Loop: the parallel build replays.',
    notes=n12, figH=330, note='With the build order fixed, Terraform can next work out exactly which resources a change would affect: that calculation is what the plan step shows before anything is applied'))


# ───────────────────────── section 4 · The Core Workflow
add({'id': 'D4', 'layout': 'breaker', 'index': 4, 'notes': AGENDA_FULL[3]})
n13 = '"Walk the loop once before detailing each command. Mention this cycle repeats for every change to a Terraform project, from a terminal pointed at an AWS account."'
add(points('T13', 13, 'Terraform Workflow Loop', 'Four Core Commands', [
    P('`init`: downloads provider plugins, sets up the backend', 'i3d:download'),
    P('`plan`: computes the difference, config versus current state', 'i3d:search'),
    P('`apply`: executes that difference against the real account', 'i3d:play'),
    P('`destroy`: removes every resource the state file tracks', 'i3d:trash'),
], 'E_T13', 'Visual Guidance: circular loop diagram (orthogonal, a rounded rectangle loop), `init` → `plan` → `apply`, looping back to `plan` on the next change (a code-change tile on the return wire), with `destroy` as a separate exit arrow out of the loop; a state file tile in the middle. Each step lights its stage tile (download, search, play, trash icons, the same as the points). Loop: a token runs init → plan → apply → plan, the exit wire stays quiet.',
    lead='Resource blocks and the dependency graph only describe infrastructure; a fixed command cycle actually builds, checks and removes it, using a state file where Terraform records the resources it manages',
    notes=n13))

n14 = '"Stress that init is a one-time setup step per directory, re-run only when providers or backends change. Interviewers often ask why plan is read-only."'
fig14 = 'Visual Guidance: two-step strip, an `init` box feeding provider plugins IN (plugin tiles riding in from a registry tile), a `plan` box producing an add / change / destroy count OUT (three count tiles marked `+`, `~`, `-`).'
add(points('T14', 14, 'Init And Plan', 'Setup And Preview', [
    P('`init` creates a `.terraform` folder with downloaded plugins', 'i3d:folder'),
    P('`init` configures the backend that stores the state file', 'i3d:database'),
], 'F_T14', fig14 + ' Point 1: plugins ride into the init box and a `.terraform` folder tile fills; point 2: a backend tile (database, S3 mark small) wired to a state file tile lights. The plan box faint. Loop: plugins keep riding in.',
    lead='Init prepares the working directory before anything is read for differences; plan then previews exactly what would change',
    notes=n14))
add(points('T14-B', 14, 'Init And Plan', 'Setup And Preview', [
    P('`plan` refreshes live resources and compares them with the configuration', 'i3d:search'),
    P('`plan` output is never applied automatically, only displayed', 'i3d:eye'),
], 'F_T14B', 'Same strip. Point 3: the plan box reads the live resources (server tiles, refresh ring) and the configuration file, a compare mark between; point 4: the three count tiles come out onto a screen (eye), and a dashed path onward to the account carries a stop mark (nothing applied). Loop: the refresh ring turns.',
    notes=n14))

n15 = '"Point out that apply without a saved plan re-plans first, which can differ if the account changed meanwhile. Ask: why does destroy need the same state file as apply?"'
fig15 = 'Visual Guidance: the loop diagram from T13 highlighted at `apply` and `destroy`, with a warning icon on destroy (template orange, rule 51, not red).'
add(points('T15', 15, 'Apply And Destroy', 'Executing The Change', [
    P('`apply` asks for confirmation unless a saved plan file is provided', 'i3d:check'),
    P('`apply` can consume a saved plan file, so exactly the reviewed changes run', 'i3d:doc'),
], 'E_T15', fig15 + ' Point 1: apply lit, a `yes` confirmation prompt card (a terminal tile with a tick) before it; point 2: a saved plan file tile riding from plan into apply (the confirmation skipped). Loop: the plan file rides, AWS resources build (EC2, S3 marks lighting).',
    lead='Apply turns an approved plan into real AWS resources, while destroy reverses the whole cycle by removing everything the state file lists',
    notes=n15))
add(points('T15-B', 15, 'Apply And Destroy', 'Executing The Change', [
    P('`destroy` deletes every tracked resource, not just one', 'i3d:trash'),
    P('`destroy` can delete resources along with their data, so it is tested in non-production first', 'i3d:alert'),
], 'E_T15B', 'Same loop. Point 3: destroy lit, every resource listed in the state file fades out together (not one); point 4: the warning icon pulses on destroy, a database tile with its data dropping into the bin, a `Non-Production` environment tile lit first and Production faint. Loop: the warning pulses.',
    notes=n15))

n16 = '"Have the class spot the -/+ symbol first and explain it means a forced replacement, not a safe in-place update. Reading this summary line carefully before typing yes is what separates a controlled change from accidental downtime. Contrast it with an instance_type change, which AWS applies in place. State, covered next, is what the plan compares against."'
add(table('T16', 16, 'Reading A Plan', 'Before Applying Changes',
    'A plan output lists every change by a symbol before any resource is touched, letting the engineer catch an unintended change',
    [col('Symbol', 'i3d:code', 0.6), col('Meaning', 'i3d:doc', 1.6)],
    [{'icon': 'i3d:plus', 'cells': ['`+`', 'Resource will be created']},
     {'icon': 'i3d:minus', 'cells': ['`-`', 'Resource will be destroyed']},
     {'icon': 'i3d:refresh', 'cells': ['`~`', 'Resource updated in place']},
     {'icon': 'i3d:replica', 'cells': ['`-/+`', 'Resource replaced: destroyed, then recreated']}],
    n16, spec='the TR table; the worked example and its terminal follow on T16-B'))
add(leadfig('T16-B', 16, 'Reading A Plan', 'Before Applying Changes',
    'Changing instance_type on aws_instance.web is shown as "~" because AWS can resize it in place, but changing its ami is shown as "-/+" because that attribute forces replacement; the summary then reads: Plan: 1 to add, 0 to change, 1 to destroy',
    'F_T16B', 2, 'Visual Guidance: terminal-style text block (Terminal panel with its folder path) showing `# aws_instance.web must be replaced` / `-/+ resource "aws_instance" "web" {` / `~ ami = <blurred old> -> <blurred new> # forces replacement` / `}` / blank / `Plan: 1 to add, 0 to change, 1 to destroy.`; NO invented AMI ids (the two values are soft blurred pills, rule 53). Step 1 rings the `-/+` symbol and the ami line (orange), a small inset card beside it shows the in-place contrast `~ instance_type` with a green tick; step 2 rings the summary line. Loop: the ring on the lit line breathes.',
    n16, figH=320))

# ───────────────────────── section 5 · State, Variables & Outputs
add({'id': 'D5', 'layout': 'breaker', 'index': 5, 'notes': AGENDA_FULL[4]})
n17 = '"Set up the three pieces as the plumbing behind the apply workflow, not new resource types. Mention each will be opened in turn. Hook: interviewers often ask what state actually is for."'
add(points('T17', 17, 'IaC Data Landscape', 'Three Supporting Pieces', [
    P('State: records what Terraform has actually created', 'i3d:book'),
    P('Input variables: feed different values into one configuration', 'i3d:form'),
    P('Outputs: publish results for scripts or other modules', 'i3d:receipt'),
], 'G_T17', 'Visual Guidance: three labelled boxes in a row, `State`, `Variables`, `Outputs`, each with one icon: a ledger (book), a blank form, a printed receipt; a configuration file tile above them wired to each. Point 1 State lit (the ledger writes a line), point 2 Variables lit (values drop into the form fields), point 3 Outputs lit (the receipt prints). Loop: the lit box walks.',
    lead='Beyond providers and resource blocks, three mechanisms let a configuration track reality, stay reusable, and share results',
    notes=n17))

n18 = '"Stress that state is Terraform\'s memory, not a configuration file. Use the passbook line verbally before naming state formally. Exam hook: ask what breaks if the state file is lost or edited by hand."'
fig18 = 'Visual Guidance: configuration file on the left, an arrow through a `State` box (ledger rows: block name ↔ resource ID), an arrow to the real cloud resources on the right (EC2, S3 marks in an AWS cloud box), the second arrow tagged `Maps To`.'
add(points('T18', 18, 'Why State Exists', 'Purpose Of State', [
    P('Lets Terraform compute only what changed since last apply', 'i3d:search'),
    P('Makes drift detectable by comparing state to real infrastructure', 'i3d:eye'),
], 'G_T18', fig18 + ' Point 1: one config line changes and only its row in state and its one resource light (the others stay quiet); point 2: a real resource is hand-changed, a compare mark between its state row and the resource turns orange. Loop: a token rides config → state → cloud.',
    lead="Terraform keeps its own record of every resource it built, called state, mapping each resource block to the real resource's unique ID",
    notes=n18))
add(points('T18-B', 18, 'Why State Exists', 'Purpose Of State', [
    P('Tracks resource dependencies for correct create and destroy order', 'i3d:graph'),
    P('May contain sensitive attribute values, so access must be restricted', 'i3d:lock'),
], 'G_T18B', 'Same figure. Point 3: the state rows show order links (VPC → subnet → instance), creates walk down and destroys walk up; point 4: one row holds a masked secret value (dots) and a padlock closes over the state box, one person allowed, another stopped. Loop as T18.',
    notes=n18))
add(analogy('T18-AN', 18, 'Why State Exists', 'Purpose Of State', "Analogy: a librarian's register", 'I_T18',
    "**a librarian's register**, 3D: everyday card, a library desk: a librarian (adult, cardigan, glasses) writes a line in a big register as a borrower takes a book, then glances at the register (not the shelves) to know what is out; tall shelves behind; concept card, 3D: a glowing state ledger on a stand linking resource cards to real server racks in a cloud room, a line drawing itself from a ledger row to its rack; no text.",
    "TR analogy: A librarian's register links each borrower to the exact book ID they took, so the librarian knows what is out without searching every shelf: just as Terraform's state links each resource block to the real resource ID, so it knows what it manages without searching the whole cloud account. " + n18))

n19 = '"Point out that losing or corrupting this file is a common real incident, hence the locking and remote storage. Name S3 with native locking as the standard team setup, noting that older setups paired S3 with DynamoDB. Exam hook: ask why two engineers applying at once without locking is dangerous."'
add(points('T19', 19, 'Inside State File', 'Format And Backend', [
    P('Local backend: single `terraform.tfstate` file on one machine', 'i3d:laptop'),
    P('Remote backend: shared storage, commonly an Amazon S3 bucket', S3),
], 'G_T19', 'A JSON state document tile (`terraform.tfstate`, braces, attribute rows) at the centre. Point 1: the file sits on one laptop, a second engineer\'s laptop has no copy (faded); point 2: the file moves into an Amazon S3 bucket (S3 mark) and both engineers wire to it. Loop: tokens ride from both laptops to the bucket.',
    lead="The state is a JSON file holding every managed resource's attributes and metadata, and where it lives changes how safely a team can share it",
    notes=n19))
add(points('T19-B', 19, 'Inside State File', 'Format And Backend', [
    P('State locking: the S3 backend can lock natively with `use_lockfile`', 'i3d:lock'),
    P('Older setups used a DynamoDB table', DDB),
    P('Drift surfaces when plan compares state against live resources', 'i3d:eye'),
], 'G_T19B', 'Visual Guidance: point 3, the S3 bucket with a lock file tile and a padlock: one engineer applies, the second waits at the lock (hourglass); a faded DynamoDB mark beside it (older setups); point 4, the before/after pair: left, config, state and the real resource all matching (green ticks); right, the real resource manually changed while state still shows the old value, tag `Drift`. Loop: the second engineer waits, then gets the lock. Review 2026-12-01: one point lit at a time (1 lock + wires, 2 DynamoDB, 3 Drift card), the figure follows the lit point; the whole figure is on from the start (no build), each point 2.8 s after point 1\'s 3 s.',
    notes=n19, loop=2.8))

n20 = '"Emphasise that variables are what make one configuration reusable across environments rather than copy-pasted. Point to the type and default fields as the two most interview-tested parts. Hook: ask what a validation block checks before apply even starts."'
fig20 = 'Visual Guidance: a `variables.tf` snippet (`variable "instance_type" {` / `type = string` / `default = "t3.micro"` / `}`) beside three tfvars files tagged `dev`, `staging`, `prod`, all feeding the same `main.tf` configuration file.'
add(points('T20', 20, 'Input Variables', 'Parameterizing Configuration', [
    P('Type constraint and optional default narrow accepted values', 'i3d:filter'),
    P('Supplied via a variables file, CLI flag or environment variable', 'i3d:form'),
], 'K_T20', fig20 + ' Point 1 lights the `type` and `default` lines; point 2: the three tfvars files ride their values into main.tf one after another, a terminal tile (CLI flag) and an environment tile beside them. Loop: dev / staging / prod take turns feeding the file.',
    lead='Hardcoding a region or instance size forces a rewrite for every environment\nAn input variable lets one configuration accept a different value at run time',
    notes=n20))
add(points('T20-B', 20, 'Input Variables', 'Parameterizing Configuration', [
    P('Validation blocks reject malformed or out-of-range values early', 'i3d:shield'),
    P('Marked sensitive to hide values from plan and apply output (they still appear in state)', 'i3d:mask'),
], 'K_T20B', 'Same figure. Point 3: a `validation {` block appears in the snippet; a bad value from one file is stopped at a shield before main.tf (orange stop), a good one passes; point 4: a `sensitive = true` line; the plan/apply output tile shows `(sensitive value)` while the state tile still holds the value under a small warning mark (it is visible in state). Loop as T20.',
    notes=n20))
add(analogy('T20-AN', 20, 'Input Variables', 'Parameterizing Configuration', 'Analogy: one job application form, filled by each applicant', 'I_T20',
    '**a job application form**, 3D: everyday card, an office table with a stack of identical blank forms; three different applicants (individual people) each fill one form at the table with a pen, the filled forms differ; concept card, 3D: one configuration file block on a stand with three value cards (dev / staging / prod colours) slotting into the same blank fields in turn, three different servers rising behind it; no text.',
    'TR analogy: A job application form keeps the same blank fields for every applicant, while each person fills them differently: just as a Terraform variable keeps the configuration fixed while its supplied value changes per run. ' + n20))

n21 = '"Clarify outputs are read-only — they do not create anything, only surface a value already computed. Point to the printed output line as what an operator actually sees. Exam hook: ask how one module passes a value to another module."'
fig21 = "Visual Guidance: terminal-style text after an apply: `Apply complete! Resources: 1 added, 0 changed, 0 destroyed.` / blank / `Outputs:` / blank / `instance_public_ip = \"203.0.113.12\"`, with an arrow pointing to that single exposed line; an `output \"instance_public_ip\" {` / `value = aws_instance.web.public_ip` / `}` card beside it."
add(points('T21', 21, 'Output Values', 'Exposing Results', [
    P('Declared with a name and the expression it exposes', 'i3d:code'),
    P('Printed to the terminal automatically after a successful apply', 'i3d:terminal'),
], 'K_T21', fig21 + ' Point 1 lights the output block (name, then the expression); point 2 the terminal prints and the arrow lands on the `instance_public_ip` line. Loop: the arrow pulses, the cursor blinks. Review 2026-12-01: `tight` stage, card and terminal one width, 20 px gap and padding.',
    lead="A value such as a created server's public address exists only inside that resource once it is built\nAn output block exposes it after apply, so it becomes a result the operator reads or another configuration consumes",
    notes=n21, figH=283, props={'tight': True}))
add(points('T21-B', 21, 'Output Values', 'Exposing Results', [
    P('Read by other modules through a module reference', 'i3d:link'),
    P('Marked sensitive to suppress display of secret values (still stored in state)', 'i3d:mask'),
], 'K_T21B', 'Same terminal and output card. Point 3: a second module block reads `module.web.instance_public_ip` (link wire from the output to it); point 4: a second output `db_password` with `sensitive = true` prints as `<sensitive>` in the terminal while a state tile holds it beside a warning mark (still visible in state). Loop as T21.',
    notes=n21))
add(analogy('T21-AN', 21, 'Output Values', 'Exposing Results', 'Analogy: a delivery tracking page', 'I_T21',
    "**a delivery tracking page** (user's replacement analogy, review 2026-11-30), 3D: everyday card, a customer checks a tracking page that shows only the package's current location (a map pin), while the delivery company's internal system (depot, parcel racks, vans, servers) stays out of view; concept card, 3D: an operator at a laptop sees one output value while the configuration's resources stay unrevealed, one value crossing over as the pin does; no text.",
    "Analogy: A delivery tracking page shows the package's current location without exposing the delivery company's entire internal system, just as an output exposes a specific value from a Terraform configuration without revealing all its resources. " + n21))

# ───────────────────────── closing
add({'id': 'S-TAKEAWAYS', 'layout': 'takeaways', 'notes': 'Key Takeaways\n' + '\n'.join(f'{i+1}. {t}' for i, t in enumerate(AGENDA_FULL))})
add({'id': 'S-NEXT', 'layout': 'next', 'title': 'Advanced IaC & Governance'})
add({'id': 'S-THANKS', 'layout': 'thanks', 'title': 'Thank You'})
add({'id': 'S-BEST', 'layout': 'thanks', 'title': 'All the Best'})

deck = {'engine': 1, 'meta': {
    'title': 'Infrastructure as Code', 'course': 'Cloud Computing', 'htmlName': 'infrastructure-as-code',
    'previous': {'title': 'CI/CD Pipelines', 'items': ['Pipeline Anatomy', 'Build & Test Stages', 'Container Build & Publish', 'Security in the Pipeline', 'Deployment & AI Assistance']},
    'agenda': AGENDA, 'next': 'Advanced IaC & Governance'}, 'slides': S}
json.dump(deck, open(DECK + '/deck.json', 'w'), indent=1, ensure_ascii=False)

out = [f'\n### Deck ({len(S)} frames)\n\n| # | id | layout | TR | on-slide content | figure |\n|---|---|---|---|---|---|']
for i, s in enumerate(S, 1):
    tr, spec = SPEC.get(s['id'], ('', ''))
    txt = [s[k] for k in ('kicker', 'title') if s.get(k)]
    if s.get('lead'): txt.append('lead: ' + s['lead'].replace('\n', ' / '))
    for p in s.get('points', []): txt.append('• ' + p['text'])
    if s['layout'] == 'table': txt.append('table: ' + ' / '.join(c['label'] for c in s['table']['columns']) + f" ({len(s['table']['rows'])} rows)")
    if s.get('note'): txt.append('note: ' + s['note']['text'])
    if s['layout'] in ('next', 'thanks'): txt.append(s['title'])
    if s['layout'] == 'analogy': txt.append(s['label'])
    out.append(f"| {i} | {s['id']} | {s['layout']} | {tr} | {'<br>'.join(t.replace('|', '/') for t in txt)} | {spec.replace('|', '/')} |")
open(PLAN, 'w').write('\n'.join(out) + '\n')
print(len(S))
