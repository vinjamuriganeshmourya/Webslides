"""Session 26 Deployment Strategies & Rollback: writes deck.json from the TR (typed by hand, verbatim).
python3 gen.py <deckDir>
Figure props per slide come from <deckDir>/props/*.json ({"<slide id>": {...props, "_slide": {...slide keys}}}),
written by the builders of each infographic pattern, so this file stays the one source of the words."""
import glob, json, os, sys

DECK = sys.argv[1]
PW = 520  # one pointsW on every points frame (standing correction 18)
LOOP = 2.5  # pointsLoop: one lit point at a time, the figure follows (standing correction 20); 2.5 s per highlight (user, 2026-12-02)
HOLD1 = 2.5  # point 1's opening hold: the same 2.5 s on this deck (user, 2026-12-02: "exactly 2.5s across the entire deck"; engine default 3 s)

PROPS = {}
for f in sorted(glob.glob(os.path.join(DECK, 'props', '*.json'))):
    PROPS.update(json.load(open(f)))


def P(text, icon, at):
    return {'text': text, 'icon': icon, 'at': at}


IMG = lambda n: f'img:images/{n}'
ALB, R53, CW, CWA = IMG('aws-application-load-balancer.svg'), IMG('aws-route-53.svg'), IMG('aws-cloudwatch.svg'), IMG('aws-cloudwatch-alarm.svg')
CD, CP, EB, ECS, ECR = IMG('aws-codedeploy.svg'), IMG('aws-codepipeline.svg'), IMG('aws-elastic-beanstalk.svg'), IMG('aws-ecs.svg'), IMG('aws-ecr.svg')
SSM, SEC, APPC, TF = IMG('aws-systems-manager-parameter-store.svg'), IMG('aws-secrets-manager.svg'), IMG('aws-appconfig.svg'), IMG('tech-terraform.svg')


def kit(pattern, id, steps):
    pr = {k: v for k, v in PROPS.get(id, {}).items() if k != '_slide'}
    return {'type': 'kit', 'name': 'ig-' + pattern, 'props': {**pr, 'steps': steps, 'variant': id}}  # the press count is the slide's, never a prop


def points(id, kicker, title, pts, pattern, notes, lead=None):
    steps = len({p['at'] for p in pts})
    s = {'id': id, 'layout': 'points', 'kicker': kicker, 'title': title}
    if lead:
        s['lead'] = lead.replace('`', '')
    s['points'] = pts
    s['figure'] = kit(pattern, id, steps)
    s['figH'] = 380
    s['pointsW'] = PW
    s['pointsLoop'] = LOOP
    s['firstHold'] = HOLD1
    s['notes'] = notes
    s.update(PROPS.get(id, {}).get('_slide', {}))
    return s


def analogy(id, kicker, title, label, base, notes):
    return {'id': id, 'layout': 'analogy', 'label': label, 'kicker': kicker, 'title': title, 'h': 390,
            'everyday': {'type': 'custom', 'name': base + 'Everyday', 'props': {'steps': 0}},
            'concept': {'type': 'custom', 'name': base + 'Concept', 'props': {'steps': 0}}, 'notes': notes}


AGENDA = ['Deployment Strategies', 'Blue-Green Deployment', 'Canary & Progressive Delivery', 'Rollback & Recovery',
          'Environments & Lifecycle']
AGENDA_TR = [
    'Deployment Strategies: Recreate, rolling, blue-green & canary;',
    'Blue-Green Deployment: Parallel environments; traffic switching; instant rollback',
    'Canary & Progressive Delivery: Gradual traffic shift; metrics-based promotion; feature flags, trade-offs: risk, cost, complexity & rollback speed',
    'Rollback & Recovery: Detecting a bad release; automated rollback triggers',
    'Environments & Lifecycle: Dev to staging to production promotion; per-environment configuration; versioning & decommissioning',
]
KT_TR = [
    'Deployment Strategies: Recreate, rolling, blue-green & canary; trade-offs: risk, cost, complexity & rollback speed',
    'Blue-Green Deployment: Parallel environments; traffic switching; instant rollback',
    'Canary & Progressive Delivery: Gradual traffic shift; metrics-based promotion; feature flags',
    'Rollback & Recovery: Detecting a bad release; automated rollback triggers',
    'Environments & Lifecycle: Dev to staging to production promotion; per-environment configuration; versioning & decommissioning',
]
RECAP_TR = [
    'Modules: Reusable components; module inputs & outputs; composition & public registries',
    'Remote & Shared State: Limits of local state; remote backends; state locking',
    'Workspaces & Environments: Managing dev, staging & production from one codebase',
    'Drift Detection & Reconciliation: Causes of drift; detection & correction; provisioning vs configuration management',
    'Policy as Code & AI-Assisted IaC: Guardrails & compliance checks before apply; AI-generated infrastructure code & its failure modes',
]
SECTION_TR = [
    '1. Deployment Strategies: Recreate, rolling, blue-green & canary; trade-offs: risk, cost, complexity & rollback speed',
    '2. Blue-Green Deployment: Parallel environments; traffic switching; instant rollback',
    '3. Canary & Progressive Delivery: Gradual traffic shift; metrics-based promotion; feature flags',
    '4. Rollback & Recovery: Detecting a bad release; automated rollback triggers',
    '5. Environments & Lifecycle: Dev to staging to production promotion; per-environment configuration; versioning & decommissioning',
]
S = []
add = S.append

# ───────────────────────── opening
add({'id': 'S-WELCOME', 'layout': 'brand'})
add({'id': 'S-TITLE', 'layout': 'title', 'notes': 'TR title line: Session 26 : Deployment Strategies & Rollback'})
add({'id': 'S-RECAP', 'layout': 'recap', 'notes': 'RECAP: Session 25 : Advanced IaC & Governance\n' + '\n'.join(f'{i+1}. {t}' for i, t in enumerate(RECAP_TR))})
add({'id': 'S-AGENDA', 'layout': 'agenda', 'notes': "Agenda for Today's Session\n" + '\n'.join(f'{i+1}. {t}' for i, t in enumerate(AGENDA_TR))})


def breaker(n):
    add({'id': f'D{n}', 'layout': 'breaker', 'index': n, 'notes': 'SECTION ' + SECTION_TR[n - 1]})


# ───────────────────────── section 1 · Deployment Strategies
breaker(1)
n1 = '"Open by asking what could go wrong if a new build replaced the old one for every user simultaneously. Name all four strategies here as the map before going deeper into each. Interviewers commonly ask to name and contrast these four in one breath."'
add(points('T01', 'Deployment Strategies', 'Four Rollout Methods', [
    P('Recreate: stop the old version, then start the new one', 'i3d:power', 1),
    P('Rolling: replace instances in small batches, old and new coexist', 'i3d:refresh', 2),
    P('Blue-green: run two full environments, switch traffic instantly', 'i3d:layers', 3),
    P('Canary: send a small traffic slice to the new version first', 'i3d:filter', 4),
], 'share-multiples', n1,
    lead='Releasing a new version always risks breaking something for every user at once; four deployment strategies choose how much risk, cost and downtime that release accepts'))

n2 = '"Explain that this is the simplest strategy because there is never a moment with two versions running together. Point out the trade: lowest cost and complexity, but a visible outage. Mention batch jobs or internal dashboards as where this is acceptable."'
add(points('T02', 'Recreate Deployment', 'Stop Then Start', [
    P('Downtime equals the full deployment duration, visible to every user', 'i3d:hourglass', 1),
    P('Requires no additional parallel infrastructure, but downtime may affect business operations', 'i3d:server', 2),
], 'timeline', n2,
    lead='Shutting every old server down completely before starting any new one avoids running two versions together, but users see downtime meanwhile\nThis recreate strategy terminates all old instances first, then launches the new build'))
add(points('T02-B', 'Recreate Deployment', 'Stop Then Start', [
    P('Rollback means redeploying the prior version, equally slow', 'i3d:version', 1),
    P('Suited to internal tools and low-traffic maintenance windows', 'i3d:calendar', 2),
], 'timeline', n2))
add(analogy('T02-AN', 'Recreate Deployment', 'Stop Then Start', 'Analogy: a shop shutting its doors to renovate', 'H_T02',
    'Analogy: A shop shutting its doors completely to renovate before reopening to customers — exactly as a recreate deployment stops the old version fully before the new one starts serving traffic. ' + n2))

n3 = '"Emphasise that capacity never drops to zero, unlike recreate, because only a batch is replaced at any moment. Ask how a larger batch size changes risk versus speed. Note the cost stays low since no duplicate environment is created."'
add(points('T03', 'Rolling Deployment', 'Gradual Instance Swap', [
    P('Batch size controls the trade-off between speed and safety', 'i3d:scale', 1),
    P('Rollback requires a second rolling pass, slower than a switch', 'i3d:refresh', 2),
], 'batch-wave', n3,
    lead='Swapping servers in small batches, not all at once, keeps some capacity always live\nA rolling deployment replaces instances batch by batch, so the service stays available if enough healthy capacity remains'))
add(points('T03-B', 'Rolling Deployment', 'Gradual Instance Swap', [
    P('Old and new versions run together briefly during rollout', 'i3d:layers', 1),
    P('AWS Elastic Beanstalk and ECS apply this as rolling updates', EB, 2),
], 'batch-wave', n3))
add(analogy('T03-AN', 'Rolling Deployment', 'Gradual Instance Swap', 'Analogy: an office replacing its computers one group at a time', 'H_T03',
    'Analogy: Replacing old computers with new computers one group at a time in an office, while the remaining computers continue working — just as a rolling deployment updates instances in batches while others continue serving requests. ' + n3))

# ───────────────────────── section 2 · Blue-Green Deployment
breaker(2)
n7 = '"Emphasise both environments are full copies, not patches, unlike rolling\'s partial mix. Point out this maps to two target groups behind one AWS Application Load Balancer. Ask why rolling can never offer this same safety net."'
add(points('T07', 'Blue-Green Deployment', 'Two Live Environments', [
    P('Blue: environment currently serving all live user traffic', 'i3d:server', 1),
    P('Green: identical environment running the new release', 'i3d:package', 2),
], 'twin-env', n7,
    lead='Rolling updates still mix old and new code on live traffic mid-rollout\nBlue-green deployment removes that mix: two identical production environments exist, but only one serves live traffic at a time'))
add(points('T07-B', 'Blue-Green Deployment', 'Two Live Environments', [
    P('New release is fully deployed and tested on green first', 'i3d:checklist', 1),
    P('Blue stays running, untouched, as the rollback target', 'i3d:target', 2),
], 'twin-env', n7))
add(analogy('T07-AN', 'Blue-Green Deployment', 'Two Live Environments', 'Analogy: two identical classrooms', 'H_T07',
    'Analogy: Two identical classrooms are prepared. Classes happen in one classroom while the other is prepared for the next batch. Once ready, students are moved to the second classroom — just as blue-green deployment switches live traffic from the old environment to the new one. ' + n7))

n8 = '"Point to the AWS Load Balancer console where target groups are swapped behind one listener rule. Contrast this instant switch with rolling\'s gradual instance replacement. Exam angle: this single-step switch is exactly what makes rollback equally instant."'
add(points('T08', 'Traffic Switching', 'Router Re-Point Not Redeploy', [
    P('Load balancer swap: an AWS ALB re-targets its listener to the green target group', ALB, 1),
    P('DNS weighted switch: Route 53 shifts resolution from blue to green', R53, 2),
], 'rail-switch', n8,
    lead='Promotion to green is not a redeploy; it is a single re-point of whatever directs traffic, made after green passes its own health checks'))
add(points('T08-B', 'Traffic Switching', 'Router Re-Point Not Redeploy', [
    P('Cutover is near-instant with a load balancer', 'i3d:stopwatch', 1),
    P('A DNS switch waits for cached records to expire', 'i3d:hourglass', 2),
    P('Traffic can switch all at once or gradually, depending on the traffic-routing method', 'i3d:toggle', 3),
], 'rail-switch', n8))

n9 = '"Walk through the alarm-to-rollback timeline on the board, step by step. Stress that this speed is unique to blue-green since blue is still warm. Interview hook: ask what would change if blue had already been decommissioned."'
add(points('T09', 'Bad Release Traced', 'Instant Rollback In Action', [
    P('Alarm at the 5% error-rate threshold alerts the operator to roll back', 'i3d:bell', 1),
    P('Operator re-points the listener back to the blue target group', 'i3d:user', 2),
], 'timeline', n9,
    lead='Release app:2.4.0 is promoted with a baseline error rate of 0.3%\nOnce 100% of traffic hits green, a latent null-pointer bug surfaces and errors climb to 9% within two minutes'))
add(points('T09-B', 'Bad Release Traced', 'Instant Rollback In Action', [
    P('Blue was never torn down, so rollback needs no redeploy', 'i3d:server', 1),
    P('Full traffic restored to the known-good version within one minute', 'i3d:check', 2),
], 'timeline', n9))

# ───────────────────────── section 3 · Canary & Progressive Delivery
breaker(3)
n11 = '"Introduce progressive delivery as the family that includes canary releases and feature flags. Point out that it trades blue-green\'s instant switch for tighter blast-radius control. Note this builds on rolling and blue-green, now adding a data-driven gate."'
add(points('T11', 'Progressive Delivery', 'Canary And Flags', [
    P('Canary deployment: new version released to a small user slice first', 'i3d:filter', 1),
    P('Gradual traffic shift: percentage sent to canary increases in phases', 'i3d:chart', 2),
], 'share-strips', n11,
    lead='Blue-green switches all traffic to the new version in one move, so a bad release reaches every user at once\nProgressive delivery shifts traffic gradually and uses live data to decide whether to continue'))
add(points('T11-B', 'Progressive Delivery', 'Canary And Flags', [
    P('Metrics-based promotion: error rate and latency gate each phase', 'i3d:gauge', 1),
    P('Feature flags: toggle features on or off without a new deployment', 'i3d:toggle', 2),
], 'share-strips', n11))

n12 = '"Explain canary using the miner\'s-lamp origin story, then stress that promotion is gated by metrics, not a calendar date. Point to the phase bar chart\'s shrinking old-version share. Interviewers often ask how canary differs from blue-green — the answer is partial exposure versus an instant switch."'
add(points('T12', 'Canary Deployment', 'Traffic Shift Mechanism', [
    P('Traffic shifts in phases: commonly 5%, 25%, 50%, then 100%', 'i3d:chart', 1),
    P('Each phase pauses while CloudWatch monitors error rate and latency', CW, 2),
], 'staircase', n12,
    lead="A canary deployment releases new code to a small slice of users first, named after the miner's canary that detected gas early\nIt limits how many users a bad release can reach before anyone notices"))
add(points('T12-B', 'Canary Deployment', 'Traffic Shift Mechanism', [
    P('AWS CodeDeploy canary configs shift a small share first, then the rest after a wait', CD, 1),
    P('Linear configs shift in equal steps', 'i3d:list', 2),
    P('Automatic rollback can be configured to trigger if a monitored metric breaches its threshold', 'i3d:refresh', 3),
], 'staircase', n12))
add(analogy('T12-AN', 'Canary Deployment', 'Traffic Shift Mechanism', 'Analogy: a restaurant trying a new dish on a few customers', 'H_T12',
    'Analogy: A restaurant introduces a new dish to a few customers first, collects their feedback, and then adds it to the full menu if the response is good — just as a canary deployment releases a new version to a small group of users before expanding it to everyone. ' + n12))

n13 = '"Stress that a feature flag is a runtime switch, not a deployment — this is the key interview distinction from a canary rollout. Point to the toggle panel and note each switch can target one group of users. Mention AWS AppConfig as the managed way to store and push flag values."'
add(points('T13', 'Feature Flags', 'Decoupling Deploy Release', [
    P('Flags can target specific users, regions, or percentage of traffic', 'i3d:target', 1),
    P('AWS AppConfig stores and delivers flag values without a redeploy', APPC, 2),
], 'switchboard', n13,
    lead='A feature flag is a toggle in code that switches a feature on or off without a new deployment\nIt separates deploying code from releasing it to users'))
add(points('T13-B', 'Feature Flags', 'Decoupling Deploy Release', [
    P('Used to trial a feature with internal staff before public release', 'i3d:idcard', 1),
    P('Stale flags left unremoved add complexity and must be cleaned up', 'i3d:warn', 2),
], 'switchboard', n13))
add(analogy('T13-AN', 'Feature Flags', 'Decoupling Deploy Release', 'Analogy: switches on an electrical panel', 'I_T13',
    'Analogy: An electrical panel has separate switches that turn power to one room on or off without rewiring the house — just as a feature flag turns one feature on or off without redeploying the application. ' + n13))

n4 = '"Walk the table column by column rather than row by row, since each column is one decision variable a team actually argues over. Point out that blue-green and canary trade cost for rollback speed. Flag this table as a frequent interview whiteboard question."'
C = lambda text, tone: {'text': text, 'tone': tone}
add({'id': 'T04', 'layout': 'table', 'kicker': 'Strategy Trade-Offs', 'title': 'Risk Cost Complexity',
     'lead': 'Recreate, rolling, blue-green and canary each spend risk, cost, complexity and rollback speed differently, and no strategy wins on every dimension',
     'table': {'type': 'table', 'heat': True, 'freshMs': 2500, **PROPS.get('T04', {}).get('_table', {}), 'columns': [
         {'label': 'Strategy', 'icon': 'i3d:list', 'weight': 0.8}, {'label': 'Risk', 'icon': 'i3d:warn', 'weight': 1},
         {'label': 'Cost', 'icon': 'i3d:coin', 'weight': 1.2}, {'label': 'Complexity', 'icon': 'i3d:gear', 'weight': 1},
         {'label': 'Rollback Speed', 'icon': 'i3d:stopwatch', 'weight': 1}],
         'rows': [
             {'icon': 'i3d:power', 'cells': ['Recreate', C('Highest, full outage during switch', 'worst'), C('Low infrastructure cost, but downtime may increase business impact', 'best'), C('Lowest, single pass', 'best'), C('Slow, full redeploy needed', 'worst')]},
             {'icon': 'i3d:refresh', 'cells': ['Rolling', C('Moderate, partial exposure mid-rollout', 'good'), C('Low, no doubled capacity', 'best'), C('Moderate, batch tuning needed', 'good'), C('Moderate, another rolling pass', 'good')]},
             {'icon': 'i3d:layers', 'cells': ['Blue-Green', C('Low, new environment fully isolated', 'best'), C('High, two environments running', 'fair'), C('Moderate, needs environment duplication', 'good'), C('Fast, switch traffic back to the previous environment', 'best')]},
             {'icon': 'i3d:filter', 'cells': ['Canary', C('Low, limits initial exposure to a small portion of users', 'best'), C('Moderate, partial duplicate capacity', 'good'), C('High, needs metrics and gating', 'fair'), C('Fast, route traffic back quickly', 'best')]},
         ]},
     'notes': n4})

# ───────────────────────── section 4 · Rollback & Recovery
breaker(4)
n15 = '"Stress that detection must be continuous and automatic, since nobody watches a dashboard every second after a release. Point to the error-rate tile as the most common real trigger. Interview hook: ask which signal catches a silent failure fastest."'
add(points('T15', 'Detecting Bad Releases', 'Signals Of Failure', [
    P('Error rate spike: 5xx responses rise sharply after deploy', 'i3d:alert', 1),
    P('Latency increase: response times exceed the normal baseline', 'i3d:stopwatch', 2),
], 'dashboard', n15,
    lead='A release can look successful at deploy time yet start failing minutes later, so the system must watch live signals rather than trust the deploy step alone\nRollback detection is the practice of catching that failure from metrics, not from user complaints'))
add(points('T15-B', 'Detecting Bad Releases', 'Signals Of Failure', [
    P('Health check failures: load balancer marks new instances unhealthy', 'i3d:heartbeat', 1),
    P('Business metric drop: checkout or signup rate falls suddenly', 'i3d:cart', 2),
], 'dashboard', n15))
add(analogy('T15-AN', 'Detecting Bad Releases', 'Signals Of Failure', 'Analogy: a security team watching CCTV', 'I_T15',
    'Analogy: A security team monitors CCTV cameras to detect unusual activity and responds when something goes wrong — just as deployment monitoring tracks errors, latency, and health checks to detect a bad release. ' + n15))

n16 = '"Walk through the chain from alarm to redeploy, naming AWS CodeDeploy\'s built-in rollback-on-alarm feature as the concrete example. Note that the rolled-back target is the last version known to be healthy, not an arbitrary earlier one. Interview hook: ask what happens if the alarm itself is misconfigured."'
add(points('T16', 'Automated Rollback Triggers', 'Threshold To Action', [
    P('A configured CloudWatch alarm can trigger an automatic CodeDeploy rollback', CWA, 1),
    P('CodeDeploy redeploys last known-good revision automatically', CD, 2),
], 'chain', n16,
    lead='Once a signal crosses its threshold, the recovery step cannot wait for a person to notice it; the same alarm that detects the problem also fires the fix'))
add(points('T16-B', 'Automated Rollback Triggers', 'Threshold To Action', [
    P('Alarm-based rollback is usually faster than manual recovery', 'i3d:bolt', 1),
    P('Manual trigger still available for undetected anomalies', 'i3d:user', 2),
], 'chain', n16))

# ───────────────────────── section 5 · Environments & Lifecycle
breaker(5)
n18 = '"Name the four stages as one map before going into each; AWS CodePipeline models the first three as pipeline stages. Interview hook: ask the difference between staging and production readiness."'
add(points('T18', 'Environment Pipeline', 'Dev To Production', [
    P("Development: individual testing on a developer's own build", 'i3d:laptop', 1),
    P('Staging: a production-like copy for final validation', 'i3d:flask', 2),
    P('Promote to production only after staging validation and required approvals', 'i3d:gate', 3),
], 'chain', n18,
    lead='Software moves through a sequence of environments before reaching live users, each stage catching problems a fast dev build would miss'))
add(points('T18-B', 'Environment Pipeline', 'Dev To Production', [
    P('Production: live traffic, so changes here cost the most if wrong', 'i3d:users', 1),
    P('Decommissioning: planned retirement of an environment or its resources', 'i3d:trash', 2),
], 'chain', n18))

n19 = '"Stress that promotion is conditional, not blind, and that both automated and manual gates can block it. Point to CodePipeline\'s manual approval action as the real screen where this happens."'
add(points('T19', 'Promotion Gates', 'Moving Forward Stages', [
    P('Automated tests must pass before staging promotion is allowed', 'i3d:checklist', 1),
    P('Manual approval gate often guards the staging-to-production step', 'i3d:stamp', 2),
], 'barriers', n19,
    lead='Moving a build from one environment to the next is called promotion, and it happens only after the build clears a defined checkpoint, never blindly'))
add(points('T19-B', 'Promotion Gates', 'Moving Forward Stages', [
    P('AWS CodePipeline approval actions pause a stage until approved', CP, 1),
    P('Smoke tests on staging confirm the build behaves as expected', 'i3d:scan', 2),
], 'barriers', n19))
add(analogy('T19-AN', 'Promotion Gates', 'Moving Forward Stages', 'Analogy: a product passing quality checks before the stores', 'I_T19',
    'Analogy: A product passes quality checks before being sent to stores for sale — just as a software build must pass testing and approval checks before being promoted to production. ' + n19))

n20 = '"Explain that externalising configuration is what lets one artifact run unchanged across all three environments. Point to the Parameter Store console as the actual AWS location for this."'
add(points('T20', 'Per-Environment Config', 'Config Without Rebuild', [
    P('Database endpoints, API keys and hostnames vary by environment', 'i3d:database', 1),
    P('AWS Systems Manager Parameter Store holds environment-specific values', SSM, 2),
], 'fanout', n20,
    lead='The same build behaves differently per environment because configuration values, not the code itself, change between development, staging and production'))
add(points('T20-B', 'Per-Environment Config', 'Config Without Rebuild', [
    P('AWS Secrets Manager stores credentials separately from configuration', SEC, 1),
    P('Environment variables inject these values at container or instance startup', 'i3d:container', 2),
], 'fanout', n20))

n21 = '"Emphasise \'build once, promote the same artifact\' as the rule that prevents environment-specific drift. Exam hook: ask why promoting the same artifact, not recompiling, is the safe practice."'
add(points('T21', 'Versioning For Promotion', 'Same Artifact Tagged', [
    P('Immutable image tag identifies the exact validated build', 'i3d:tag', 1),
    P('Amazon ECR retains that tag across every environment promotion', ECR, 2),
], 'conveyor', n21,
    lead='Promotion must carry forward the exact artifact validated in staging, so it is versioned once and that same artifact is deployed to the next environment rather than rebuilt'))
add(points('T21-B', 'Versioning For Promotion', 'Same Artifact Tagged', [
    P('Rebuilding per environment risks promoting an unvalidated artifact', 'i3d:warn', 1),
    P('Rollback redeploys the previous immutable version with no rebuild', 'i3d:version', 2),
], 'conveyor', n21))

n22 = '"Point out that decommissioning is the deliberate reverse of provisioning, following the same destroy workflow already used for infrastructure as code. Mention that forgotten staging stacks are a common real-world cost leak."'
add(points('T22', 'Decommissioning Environments', 'Retiring Safely', [
    P('Terraform destroy or CloudFormation stack deletion removes provisioned resources', TF, 1),
    P('Back up data first, then remove routing and delete resources', 'i3d:vault', 2),
], 'staircase', n22,
    lead='An environment that no longer serves a purpose keeps consuming billed resources, so it is retired through a deliberate decommissioning step rather than left running idle'))
add(points('T22-B', 'Decommissioning Environments', 'Retiring Safely', [
    P('Data is backed up or migrated before resources are deleted', 'i3d:database', 1),
    P('Forgotten staging stacks are a recurring, avoidable monthly cost leak', 'i3d:coin', 2),
], 'staircase', n22))

# ───────────────────────── closing
add({'id': 'S-QUIZ', 'layout': 'quiz', 'notes': (
    'Quiz on Deployment Strategies & Rollback. '
    'Q1. Which strategy stops the old version before starting the new one? Answer: Recreate. '
    'Q2. Why does a rolling deployment keep the service available? Answer: Instances are replaced in small batches, so some capacity is always live. '
    'Q3. In blue-green, why is rollback instant? Answer: Blue was never torn down, so the listener is re-pointed back with no redeploy. '
    'Q4. Why can a DNS switch be slower than a load balancer swap? Answer: It waits for cached records to expire. '
    'Q5. What gates each phase of a canary rollout? Answer: Error rate and latency, monitored by CloudWatch. '
    'Q6. How does a feature flag differ from a canary? Answer: A flag switches a feature on or off without a new deployment. '
    'Q7. Name two signals of a bad release. Answer: Error rate spike, latency increase, health check failures, business metric drop. '
    'Q8. Why promote the same artifact instead of rebuilding per environment? Answer: Rebuilding risks promoting an unvalidated artifact.')})
add({'id': 'S-TAKEAWAYS', 'layout': 'takeaways', 'notes': 'Key Takeaways\n' + '\n'.join(f'{i+1}. {t}' for i, t in enumerate(KT_TR))})
add({'id': 'S-NEXT', 'layout': 'next', 'title': 'Multi-Cloud Deployment', 'notes': 'Upcoming Session : Multi-Cloud Deployment'})
add({'id': 'S-THANKS', 'layout': 'thanks', 'title': 'Thank You'})
add({'id': 'S-BEST', 'layout': 'thanks', 'title': 'All the Best'})

deck = {'engine': 1, 'meta': {
    'title': 'Deployment Strategies & Rollback', 'course': 'Cloud Computing', 'htmlName': 'deployment-strategies-and-rollback',
    'previous': {'title': 'Advanced IaC & Governance', 'items': ['Modules', 'Remote & Shared State', 'Workspaces & Environments', 'Drift Detection & Reconciliation', 'Policy as Code & AI-Assisted IaC']},
    'agenda': AGENDA, 'next': 'Multi-Cloud Deployment'}, 'slides': S}
json.dump(deck, open(os.path.join(DECK, 'deck.json'), 'w'), indent=1, ensure_ascii=False)
print(len(S), 'slides')
