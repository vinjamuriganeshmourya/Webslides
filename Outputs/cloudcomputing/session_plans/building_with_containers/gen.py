"""Session 19 Building with Containers: writes BOTH deck.json files (theory + practical) and the plan's deck tables.
Run once; afterwards each deck.json is the source.  python3 gen.py <theoryDir> <labDir> <planTablesOut>"""
import json, sys

TH, LAB, PLAN = sys.argv[1], sys.argv[2], sys.argv[3]

def N(s):  # speaker notes verbatim, in the TR's quotes
    return s

def P(text, icon, at=None):
    p = {'text': text, 'icon': icon}
    if at is not None:
        p['at'] = at
    return p

def fig(name, steps, **props):
    return {'type': 'custom', 'name': name, 'props': {'steps': steps, **props}}

SPEC = {}  # id -> (TR, figure spec) for the plan

def points(id, tr, kicker, title, pts, name, spec, lead=None, notes='', pointsW=520, figH=380, note=None, loop=None):
    steps = len({p.get('at', i + 1) for i, p in enumerate(pts)})
    s = {'id': id, 'layout': 'points', 'kicker': kicker, 'title': title}
    if lead:
        s['lead'] = lead.replace('`', '')  # a lead renders no code spans (S19 builder f)
    s['points'] = pts
    s['figure'] = fig(name, steps)
    s['figH'] = figH
    s['pointsW'] = pointsW
    if note:
        s['note'] = note
    if loop:
        s['pointsLoop'] = loop  # review 2026-11-27: points + figure highlight loop together after the build
    s['notes'] = notes
    SPEC[id] = (tr, f'`{name}` ({steps} steps): {spec}')
    return s

def analogy(id, tr, kicker, title, label, base, spec, notes):
    SPEC[id] = (tr, f'`{base}Everyday` / `{base}Concept`: {spec}')
    return {'id': id, 'layout': 'analogy', 'label': label, 'kicker': kicker, 'title': title, 'h': 390,
            'everyday': fig(base + 'Everyday', 0), 'concept': fig(base + 'Concept', 0), 'notes': notes}

def table(id, tr, kicker, title, lead, columns, rows, notes, spec='', **extra):
    t = {'type': 'table', 'columns': columns, 'rows': rows, **extra}
    s = {'id': id, 'layout': 'table', 'kicker': kicker, 'title': title}
    if lead:
        s['lead'] = lead
    s['table'] = t
    s['notes'] = notes
    SPEC[id] = (tr, 'table only' + (f'; {spec}' if spec else ''))
    return s

def col(label, icon, weight=1):
    return {'label': label, 'icon': icon, 'weight': weight}

AGENDA = ['Writing a Dockerfile', 'Layers & Caching', 'Image Optimization', 'Container Configuration',
          'Multi-Container Apps & Registries']
AGENDA_FULL = [
    'Writing a Dockerfile: Base images; core instructions; the build context',
    'Layers & Caching: Layer creation & reuse; instruction ordering for cache efficiency',
    'Image Optimization: Minimal base images; multi-stage builds; image size & attack surface',
    'Container Configuration: Environment variables, volumes & port mapping; secrets handling',
    'Multi-Container Apps & Registries: Compose: services, networks & dependencies; push & pull; tagging strategy & immutable tags',
]
RECAP_FULL = [
    'Cloud-Native Principles: Designing for elasticity, failure & change',
    'The Twelve-Factor App: Config & backing services; processes & disposability; logs as event streams',
    'Monolith vs Microservices: Trade-offs; service boundaries; inter-service communication',
    'Statelessness: Stateless vs stateful workloads; externalizing state',
    'Scalability & Resilience Patterns: Horizontal scaling, caching & queues; retries, timeouts, circuit breakers & graceful degradation',
]

IMG = lambda n: f'img:images/{n}'
S = []
add = S.append

# ───────────────────────── opening
add({'id': 'S-WELCOME', 'layout': 'brand'})
add({'id': 'S-TITLE', 'layout': 'title', 'notes': 'TR title line: Session 19 : Building with Containers'})
add({'id': 'S-RECAP', 'layout': 'recap', 'notes': 'RECAP: Session 18 : Cloud-Native Application Design\n' + '\n'.join(f'{i+1}. {t}' for i, t in enumerate(RECAP_FULL))})
add({'id': 'S-AGENDA', 'layout': 'agenda', 'notes': "Agenda for Today's Session\n" + '\n'.join(f'{i+1}. {t}' for i, t in enumerate(AGENDA_FULL))})

# ───────────────────────── section 1
add({'id': 'D1', 'layout': 'breaker', 'index': 1, 'notes': AGENDA_FULL[0]})
n1 = '"Frame the Dockerfile as a recipe the daemon follows exactly once, every time. Mention that each of the three parts gets its own slide next. Interview hook: a Dockerfile makes builds reproducible across machines."'
add(points('T01', 1, 'Dockerfile Fundamentals', 'Writing Images As Code', [
    P('Base image: the starting layer every Dockerfile selects first', 'i3d:layers'),
    P('Core instructions: FROM, WORKDIR, COPY, RUN, EXPOSE, CMD build the image', 'i3d:code'),
    P('Build context: the files and folders sent to the Docker daemon', 'i3d:folder'),
], 'A_T01', 'Visual Guidance: flow `Dockerfile` (doc tile with code lines) → `docker build` (Docker mark on a gear) → `Image` (layers icon, a stacked image). Point 1 lights the bottom base layer inside the Dockerfile tile and the image stack\'s bottom layer (layers icon); point 2 the instruction lines of the Dockerfile tile light one by one (code icon); point 3 a folder tile (folder icon) feeding the build from below with a file token riding up. Loop: a token rides Dockerfile → build → image, the gear turns.',
    lead='A Dockerfile is a plain-text script that Docker reads top to bottom to build an image automatically, instead of configuring a container by hand each time',
    notes=n1, pointsW=540, figH=380))

n2 = '"Point out that the base image choice decides most of the final image\'s size and attack surface. Say the everyday version first: bigger base, more baggage. Exam hook: why slim or alpine images are often preferred for production, and where Alpine\'s musl libc can cause compatibility problems."'
base_spec = 'Visual Guidance: four image tiles side by side, official marks Ubuntu, Alpine Linux, Python (python:slim) and an empty dashed box for `scratch` (cube icon, empty), a size bar under each shrinking left to right; tags `ubuntu`, `alpine`, `python:slim`, `scratch`.'
add(points('T02', 2, 'Choosing Base Images', 'Starting Point Matters', [
    P('Full distro images (ubuntu, debian): larger, many pre-installed utilities', IMG('tech-ubuntu.png')),
    P('Slim/alpine variants: smaller footprint, minimal shell and libraries', IMG('tech-alpinelinux.svg')),
], 'A_T02', base_spec + ' Point 1 lights the Ubuntu tile (with a small Debian mark beside it) and its long bar; point 2 the Alpine tile and its short bar. Loop: the bars breathe, the lit tile walks.',
    lead='A base image is the starting layer every instruction builds on: it fixes the operating system, runtime and tools already present before any custom code is added',
    notes=n2))
add(points('T02-B', 2, 'Choosing Base Images', 'Starting Point Matters', [
    P('Official language images (python, node): runtime pre-installed, versioned tags', IMG('tech-python.svg')),
    P('`scratch`: an empty base', 'i3d:cube', 2),
    P('Commonly used for fully static binaries or applications that include all required dependencies', 'i3d:package', 2),
], 'A_T02B', 'Same four tiles as T02. Point 1 lights the Python tile (a small Node.js mark beside it) with a version tag `3.12`; point 2 the empty `scratch` box, a single binary block dropping into it. Loop as T02.',
    notes=n2))
add(analogy('T02-AN', 2, 'Choosing Base Images', 'Starting Point Matters', 'Analogy: a furnished house and a basic house', 'H_T02',
    '**fully furnished house vs basic house**, 3D: everyday card, two houses side by side seen through a cut-away front: the left one full of furniture (sofa, TV, shelves, lamp, bed) with a person settling in, the right one holding only the essentials (a bed, a table, one chair) with a person moving in with one box; concept card, 3D: a tall container-image stack of many layers (full distro) beside a short stack (slim/alpine), a person pointing at the small one; no text.',
    'TR analogy: Picking a base image is like choosing a house for your needs: a fully furnished house comes with many facilities, while a basic house has only essential facilities, just as a full distro image includes many pre-installed tools, while a slim or alpine image includes only the essentials. ' + n2))

n3 = '"Stress that, among these six, CMD is the only instruction that runs when the container starts, not when the image builds. Explain RUN bakes its output into a layer permanently. Exam hook: difference between RUN and CMD is a frequent interview question."'
add(table('T03', 3, 'Core Dockerfile Instructions', 'Six Key Keywords',
    'Beyond selecting a base image and copying files, a Dockerfile needs instructions that set the working directory, run build-time commands and declare what starts the container',
    [col('Instruction', 'i3d:code', 0.7), col('Purpose', 'i3d:target', 1.4), col('Runs At', 'i3d:clock', 1)],
    [{'icon': 'i3d:layers', 'cells': ['`FROM`', 'Selects the base image', 'Build (first layer)']},
     {'icon': 'i3d:folder', 'cells': ['`WORKDIR`', 'Sets working directory inside image', 'Build and run']},
     {'icon': 'i3d:replica', 'cells': ['`COPY`', 'Copies files from build context in', 'Build']},
     {'icon': 'i3d:terminal', 'cells': ['`RUN`', 'Executes a command, bakes result into layer', 'Build']},
     {'icon': 'i3d:doc', 'cells': ['`EXPOSE`', 'Documents the listening port', 'Build (metadata only)']},
     {'icon': 'i3d:play', 'cells': ['`CMD`', 'Default command when container starts', 'Container start']}],
    n3, spec='Visual Guidance asks the CMD row set apart from the build-time rows; the engine refuses a highlight on the last row (R8.3), so the Runs At column carries the split (Container start is the only run-time cell)', compact=True))

n4 = '"Explain that an oversized context is a common cause of slow builds even when code barely changed. Point to .dockerignore as the direct fix. Exam hook: ask why a build fails to find a file placed outside its folder."'
ctx_spec = 'Visual Guidance: a project folder tile (folder icon) on the left holding file tiles (code, doc, a `.git` folder, a `node_modules` package), an arrow into a Docker daemon box (Docker mark, server) tagged `Build Context`; a `.dockerignore` filter (filter icon) on the arrow, greyed files stopped by it.'
add(points('T04', 4, 'The Build Context', 'What Daemon Receives', [
    P('Context size: large folders slow every build, even unrelated changes', 'i3d:hourglass'),
    P('`.dockerignore`: excludes files like `.git` or `node_modules` from context', 'i3d:filter'),
], 'A_T04', ctx_spec + ' Point 1: with no filter, every file rides the arrow and an hourglass on the daemon fills slowly; point 2: the filter drops in, `.git` and `node_modules` grey out and stop at it, only the code files ride through. Loop: files ride, the filtered ones bounce off.',
    lead='Running a build sends the build context, the folder named at the end of the `docker build` command (usually `.` for the current folder), to the Docker builder, so every `COPY` instruction can only reach files inside it',
    notes=n4, pointsW=560))
add(points('T04-B', 4, 'The Build Context', 'What Daemon Receives', [
    P('COPY path error: a file outside context cannot be copied in', 'i3d:alert'),
    P('Context root: set by the trailing dot in the build command', 'i3d:target'),
], 'A_T04B', 'Same folder → daemon drawing as T04, the context drawn as a boundary round the folder. Point 1: a file tile outside the boundary tries the arrow and stops at the edge, dashed with an orange cross and an alert badge; point 2: a terminal strip under the folder reading `docker build .` with the trailing dot lit (target icon) and a leader to the folder boundary. Loop as T04.',
    notes=n4, pointsW=600))

# ───────────────────────── section 2
add({'id': 'D2', 'layout': 'breaker', 'index': 2, 'notes': AGENDA_FULL[1]})
n5 = '"Recall that each instruction builds on the layer before it. Ask: which instructions in the practical Dockerfile create layers? Interview hook: explain Docker\'s cache-hit condition precisely."'
lay_spec = 'Visual Guidance: a vertical stack of five labelled layers (`FROM`, `WORKDIR`, `COPY`, `RUN`, `CMD` tags) built bottom-up; green ticks on reused layers, an orange break line where the cache stops and layers below it rebuild (rule 51: orange, not red).'
add(points('T05', 5, 'Caching Beyond Basics', 'What Changes Here', [
    P('Layer creation: RUN, COPY and ADD each add a layer; ENV, EXPOSE and CMD add only metadata', 'i3d:layers'),
    P('Layer sharing: layers are read-only, so images built from the same base reuse the same stored layers', 'i3d:link'),
], 'B_T05', lay_spec + ' Point 1: the stack builds; RUN/COPY add solid slabs, CMD/EXPOSE only a thin tag (metadata) on the top; point 2: a second image stack beside it shares the same base slabs (link icon, one shared slab drawn once with two stacks over it). Loop: the stack breathes, a token rides the link.',
    lead='Every filesystem-changing instruction in a Dockerfile creates a read-only layer, and Docker can reuse a layer only when nothing it depends on has changed',
    notes=n5, pointsW=640))
add(points('T05-B', 5, 'Caching Beyond Basics', 'What Changes Here', [
    P('Layer count: Combining related commands into one RUN instruction can reduce the number of layers and keep the image smaller', 'i3d:minus', 1),  # user 2026-11-27: one point, not split
    P('Cache reuse: an unchanged layer is taken from the cache instead of being rebuilt', 'i3d:check', 2),
], 'B_T05B', 'Same stack as T05. Point 1: three thin RUN slabs merge into one RUN slab and the stack gets shorter (minus icon); point 2: green ticks run down the unchanged layers, then the orange break line and the rebuilt layers below it. Loop: ticks walk the stack.',
    notes=n5, pointsW=640))

n6 = '"Point out that the cascade, not the single layer, is what makes ordering matter — this is the mechanism behind the earlier FROM/COPY/EXPOSE example. Common interview question: why does changing line 2 of a Dockerfile rebuild line 3 even if line 3 is unchanged."'
add(points('T06', 6, 'Cache Key Mechanism', 'Checksum And Cascade', [
    P('Matching checksum on both sides reuses the stored layer untouched', 'i3d:hash'),
    P('Any mismatch rebuilds that layer; a broad COPY . . changes whenever any file in the context changes', 'i3d:refresh'),
], 'B_T06', 'Visual Guidance: flowchart `Instruction` (code) → `Checksum` (hash) → `Compare` (scale) with the stored layer\'s checksum → two exits: `Match` → reuse (green tick, layer tile) and `Mismatch` → rebuild (refresh, orange) with a cascade arrow downward. Point 1 lights the match route; point 2 the mismatch route, a file token changing in a folder beside `COPY . .`. Loop: a token rides the flow, alternating match / mismatch.',
    lead='Docker computes a checksum for each instruction and the files it touches, comparing it against the checksum stored with the existing layer',
    notes=n6, pointsW=540))
add(points('T06-B', 6, 'Cache Key Mechanism', 'Checksum And Cascade', [
    P('When a layer changes, that layer and every layer after it must be rebuilt', 'i3d:layers'),
    P('Build output marks a reused layer as CACHED in the logs', 'i3d:terminal'),
], 'B_T06B', 'Same flowchart, the cascade side enlarged: point 1 the mismatch layer and every layer below it turn orange-rimmed and rebuild one after another down the cascade arrow; point 2 a drawn terminal log strip with lines `CACHED` (lit) for the reused layers above. Loop: the cascade runs down.',
    notes=n6, pointsW=540))

n7 = '"Explain that this is exactly why manifest files are copied ahead of source code in real builds — dependency installs are the expensive step to protect from invalidation. Exam hook: ask what rebuilds if only the application file changes under this ordering."'
ord_spec = 'Visual Guidance: two columns, before (code-first) and after (manifest-first) Dockerfile orderings as stacks of instruction tiles: before `COPY . .` above `RUN install`; after `COPY requirements.txt` → `RUN install` → `COPY . .`; a timer icon over each: slow path (long stopwatch arc) vs fast path (short arc).'
add(points('T07', 7, 'Ordering For Efficiency', 'Dependency Before Code', [
    P('Copy the dependency manifest file before the application source', 'i3d:doc'),
    P('Install dependencies in their own layer, which rarely invalidates', 'i3d:package'),
], 'B_T07', ord_spec + ' Point 1 the manifest tile (doc) slides above the code tile in the after column; point 2 the install layer (package) gets a green tick and stays cached. Loop: a code edit token drops in, the before column rebuilds from the top, the after column only its last tile.',
    lead='Because a cache miss cascades downward, the cascade should be triggered as late as possible: rarely-changing instructions go first, frequently-changing ones last',
    notes=n7, pointsW=560))
add(points('T07-B', 7, 'Ordering For Efficiency', 'Dependency Before Code', [
    P('Copy application code last, since it changes on nearly every build', 'i3d:code'),
    P('`docker build --no-cache` forces a full rebuild when needed', 'i3d:refresh'),
], 'B_T07B', 'Same two columns. Point 1 the code tile at the bottom of the after column lights and only it rebuilds (fast stopwatch); point 2 a `--no-cache` switch (refresh icon) above both columns turns every tile orange-rimmed, all rebuilding. Loop as T07.',
    notes=n7, pointsW=560))

# ───────────────────────── section 3
add({'id': 'D3', 'layout': 'breaker', 'index': 3, 'notes': AGENDA_FULL[2]})
n8 = '"Frame image optimization as three separate levers, not one technique. Ask why a smaller image also means a smaller attack surface. Stress that this builds directly on container layering."'
add(points('T08', 8, 'Why Optimize Images', 'Three Levers', [
    P('Minimal base images: start from the smallest OS that still runs the app', 'i3d:cube'),
    P('Multi-stage builds: separate the build toolchain from the shipped runtime', 'i3d:layers'),
    P('Trimmed attack surface: fewer packages means fewer exploitable vulnerabilities', 'i3d:shield'),
], 'C_T08', 'Visual Guidance: three-icon row on plinths: minimal base (cube), multi-stage build (two stage boxes with an arrow, layers), shrinking shield for attack surface (shield with bug badges dropping off); above them a bulky image box with many package tiles. Each point lights its lever and the bulky image shrinks a notch. Loop: lit lever walks first → last → first.',
    lead='An unoptimized image still ships unnecessary packages inside every layer, which slows every pull and expands what an attacker can target',
    notes=n8))

n9 = '"Explain minimal base images using the kitchen picture, then name Alpine and distroless as the two common choices. Contrast slim variants as a middle ground between a full OS and distroless. Interview angle: why not always use distroless?"'
min_spec = 'Visual Guidance: three stacked boxes shrinking in size: `Full OS` (Ubuntu mark), `Slim` (Debian mark), `Alpine` (Alpine mark) / `Distroless` (box with no terminal), each with a relative size tag (`Large`, `Medium`, `Small`).'
add(points('T09', 9, 'Minimal Base Images', 'Smaller OS Footprint', [
    P('Full distributions bundle shells, editors and compilers unused at runtime', 'i3d:terminal'),
    P('Alpine Linux uses musl libc and busybox for a far smaller footprint', IMG('tech-alpinelinux.svg')),
], 'C_T09', min_spec + ' Point 1: the full OS box opens to show shell, editor and compiler tiles (terminal, code, gear) greyed as unused; point 2 the Alpine box lights. Loop: the boxes breathe in size order.',
    lead='A minimal base image contains only the essential operating-system components, libraries and dependencies needed to run an application, instead of including unnecessary tools and packages',
    notes=n9, pointsW=560))
add(points('T09-B', 9, 'Minimal Base Images', 'Smaller OS Footprint', [
    P('Distroless images remove the shell and package manager entirely', 'i3d:ban'),
    P("Trade-off: Alpine's musl libc can break software built for glibc", 'i3d:scale', 2),
    P('And distroless images cannot be debugged with a shell', 'i3d:terminal', 2),
], 'C_T09B', 'Same three boxes. Point 1: the distroless box, a terminal and a package tile crossed out (ban) beside it; point 2: a balance scale between size (small box) and debugging (a terminal with an orange cross), an alert badge on the Alpine box. Loop as T09.',
    notes=n9, pointsW=560))
add(analogy('T09-AN', 9, 'Minimal Base Images', 'Smaller OS Footprint', 'Analogy: packing for a short trip', 'H_T09',
    '**packing for a short trip**, 3D: everyday card, a person beside an open wardrobe full of clothes packing only a few items (a shirt, toothbrush, charger) into a small cabin bag, the wardrobe staying behind; concept card, 3D: a small container image holding only an app block and a few library blocks, a large pile of unused tool blocks (shell, editor, compiler) left outside it; no text.',
    'TR analogy: Packing for a short trip requires only the clothes and items you need, not your entire wardrobe, just as a minimal base image contains only the essential components needed to run an application, without unnecessary tools and packages. ' + n9))

n10 = '"Trace the two FROM lines: first builds, second ships. Emphasise only the last stage becomes the final image, so compilers never reach production."'
CODE10 = ['FROM node:24-alpine AS build', 'WORKDIR /app', 'COPY . .', 'RUN npm install && npm run build', '', 'FROM nginx:alpine', 'COPY --from=build /app/dist /usr/share/nginx/html']
add(points('T10', 10, 'Multi-Stage Builds', 'Build Then Ship', [
    P('Lines 1-4: Build stage installs dependencies and compiles the app with the full toolchain', IMG('tech-nodejs.svg')),
    P('Lines 6-7: Final stage copies only the compiled output into a clean runtime image', IMG('tech-nginx.svg')),
], 'D_T10', 'The TR code, verbatim, in a drawn editor panel (`Dockerfile` tab, line numbers 1-7, DOM text, JetBrains Mono, no ligatures): point 1 lights lines 1-4 (Node.js mark at the panel edge), point 2 lines 6-7 (NGINX mark). Loop: a slow scan line over the lit block.',
    lead='A single-stage Dockerfile that compiles and runs code ships the whole build toolchain inside the final image, even though runtime never uses it',
    notes=n10, pointsW=500, figH=380, loop=4))
SPEC['T10'] = (10, SPEC['T10'][1] + ' Code: ' + ' / '.join(c or '(blank)' for c in CODE10))
add(points('T10-B', 10, 'Multi-Stage Builds', 'Build Then Ship', [
    P('`COPY --from=build` copies only compiled output, never source or tools', 'i3d:replica'),
], 'D_T10B', 'Visual Guidance: two-box diagram: a heavy `Build Stage` box (Node.js mark, gear, toolchain tiles: compiler, package, source code) with an arrow labelled `COPY --from` into a light `Final Stage` box (NGINX mark, one dist folder tile). The point lights the arrow; source and tool tiles bounce off it (orange cross), only the dist tile rides across. Loop: the dist token rides, the toolchain stays behind.',
    notes=n10, pointsW=500))

n11 = '"Walk down the table noting size tier drops as the package manager and shell disappear. Point out distroless trades debugging convenience for the smallest attack surface. Interview hook: why can a shell not be used to debug a distroless container?"'
add({'id': 'T11', 'layout': 'lead', 'kicker': 'Size Vs Attack Surface', 'title': 'Base Image Compared',
     'lead': 'Smaller images generally have a smaller attack surface because they contain fewer packages and components that need patching and could be exploited',
     'figure': fig('C_T11', 4), 'figW': 1000, 'figH': 340, 'notes': n11})
SPEC['T11'] = (11, '`C_T11` (4 steps): Visual Guidance: horizontal bar chart of relative image sizes shrinking: `python:3.12` (Python mark), `python:3.12-slim` (Python mark), `alpine:3.22` (Alpine mark), `distroless` (cube); each bar arrives per press with a size-tier tag (`Large`, `Medium`, `Small`, `Minimal`) and a row of bug badges shrinking with it. No invented numbers. Loop: the bars breathe, the lit row walks.')
add(table('T11-B', 11, 'Size Vs Attack Surface', 'Base Image Compared', None,
    [col('Base Image', 'i3d:image', 1.1), col('Size Tier', 'i3d:meter', 0.8), col('Shell / Package Manager', 'i3d:terminal', 1.3)],
    [{'icon': IMG('tech-python.svg'), 'cells': ['`python:3.12` (full image)', 'Large', 'Full shell, apt included']},
     {'icon': IMG('tech-python.svg'), 'cells': ['`python:3.12-slim`', 'Medium', 'Minimal shell, apt present']},
     {'icon': IMG('tech-alpinelinux.svg'), 'cells': ['`alpine:3.22`', 'Small (few MB)', '`busybox` shell, apk included']},
     {'icon': 'i3d:cube', 'cells': ['Distroless', 'Minimal', 'No shell, no package manager']}],
    n11))

n12 = '"Name ECR scanning as where this choice shows up in the console, not just in theory. Tie smaller images to faster pulls and fewer CVE findings as the real payoff. Exam hook: why does reducing attack surface also reduce scan findings?"'
add(points('T12', 12, 'Optimizing In Practice', 'Scanning And Scope', [
    P('When turned on, ECR image scanning flags CVEs in installed packages', IMG('aws-ecr.svg')),
    P('Multi-stage builds and minimal bases together cut both size and findings', 'i3d:layers'),
    P('Smaller images also pull faster across orchestration clusters', 'i3d:download'),
], 'C_T12', 'Visual Guidance: a drawn ECR scan report panel (Amazon ECR mark in its header, scan icon) with two image rows: a full image with many vulnerability badges (bug icons, orange count bars) and a minimal image with few. Point 1 the scan line passes over both rows (scan icon); point 2 the minimal row lights (layers), its badges fewer; point 3 a cluster of three server tiles pulling the small image fast (download, short) vs the large one slow. Loop: the scan line sweeps.',
    lead='A registry such as Amazon ECR (Elastic Container Registry) can scan a pushed image for known vulnerabilities, and a smaller image surfaces far fewer findings to fix',
    notes=n12))

# ───────────────────────── mid quiz
# S-QUIZ-1 removed in review round 2 (2026-11-27, reviewer + user): add({'id': 'S-QUIZ-1', 'layout': 'quiz', 'notes': 'Mid-session quiz on sections 1-3. Q1. Which Dockerfile instruction runs when the container starts, not when the image builds? Answer: CMD. Q2. What does .dockerignore do? Answer: It excludes files like .git or node_modules from the build context. Q3. Why copy the dependency manifest before the application source? Answer: The dependency install layer then rarely invalidates, so only the code layer rebuilds. Q4. In a multi-stage build, which stage becomes the final image? Answer: Only the last stage.'})

# ───────────────────────── section 4
add({'id': 'D4', 'layout': 'breaker', 'index': 4, 'notes': AGENDA_FULL[3]})
n13 = '"State that these four levers turn one built image into many deployable instances. Point at each arrow while naming it. Ask: why must configuration live outside the image rather than inside it?"'
add(points('T13', 13, 'Configuring Containers', 'Four Config Levers', [
    P('Environment variables: inject settings at start-up without changing the image', 'i3d:toggle'),
    P('Volumes: attach storage that outlives the container', 'i3d:database'),
    P('Port mapping: expose a container\'s service to the host', 'i3d:router'),
    P('Secrets handling: supply credentials without baking them into the image', 'i3d:key'),
], 'D_T13', 'Visual Guidance: one container box (container icon, Docker mark) centre, four labelled arrows feeding into it from outside: env vars (toggle), volume (database), port (router), secret (key); each point draws its arrow in. Loop: a token rides each arrow in turn.',
    lead='A container image stays generic until runtime settings make it fit one environment, extending the twelve-factor idea of keeping config outside code',
    notes=n13, pointsW=560, figH=400))

n14 = '"Explain that -e overrides any ENV default baked into the image. Mention getenv() as the code-side read. Ask how an app\'s displayed message can change without rebuilding the image."'
add(points('T14', 14, 'Environment Variables', 'Runtime Config Injection', [
    P('ENV in a Dockerfile sets a default value inside the image', 'i3d:doc'),
    P('Application code reads the variable, for example via `getenv`', 'i3d:code'),
    P('Missing variable falls back to a default string coded in the app', 'i3d:refresh'),
], 'D_T14', 'Visual Guidance: an image box holding a Dockerfile `ENV` default value tile (doc); a `-e` flag arrow pointing into the running container beside it, overriding the default (the default tile dims, the new value tile lights). Point 1 the ENV default tile; point 2 an app tile (code) reading the value with a `getenv` read wire; point 3 the -e arrow removed, the app falls back to its coded default (refresh). Loop: values swap.',
    lead='A container image can contain default settings, while environment variables injected at runtime allow the same image to behave differently in each environment',
    notes=n14))
add(analogy('T14-AN', 14, 'Environment Variables', 'Runtime Config Injection', 'Analogy: phone settings changed per user', 'I_T14',
    '**default phone settings changed per user**, 3D: everyday card, two identical phones fresh from the box; one person turns the brightness slider up and another switches the language, each screen changing (brightness glow, a different script on screen as shapes, no readable text); concept card, 3D: one container image copied into two running containers, each receiving a different setting token and glowing a different colour; no text.',
    'TR analogy: A mobile phone comes with default settings, but each user can change the language or brightness based on their preference, just as the same container image can use different environment variable values in different environments. ' + n14))

n15 = '"Walk through the -p 8080:5000 syntax on screen and contrast it with a bind mount\'s host path. Ask the difference between EXPOSE and -p, a common interview question."'
add(table('T15', 15, 'Volumes & Ports', 'Storage And Networking',
    'Container storage disappears when a container is removed, and its network stays isolated by default; volumes and port mapping are the two fixes for that',
    [col('Volume Type', 'i3d:disk', 1), col('Managed By', 'i3d:user', 0.8), col('Use Case', 'i3d:target', 1.5)],
    [{'icon': 'i3d:database', 'cells': ['Named volume', 'Docker', 'Portable storage, decoupled from host path']},
     {'icon': 'i3d:folder', 'cells': ['Bind mount', 'Host filesystem', 'Direct host path, live-edit during development']}],
    n15))
vp_spec = 'Visual Guidance: host machine box (server icon) holding two separate containers; two port arrows from the host edge into the containers; alongside, a named-volume box (database, Docker mark) versus a host-bind-path box (folder).'
add(points('T15-B', 15, 'Volumes & Ports', 'Storage And Networking', [
    P('`-v volumeName:/container/path` mounts a named volume into the container', 'i3d:database'),
    P('`-p hostPort:containerPort` forwards host traffic to the container port', 'i3d:router'),
], 'E_T15B', vp_spec + ' Point 1 the named volume plugs into container 1 by a wire (data token rides); point 2 a port arrow `8080` on the host edge → `5000` on the container (tags only these two numbers, from the notes). Loop: tokens ride both wires.',
    notes=n15, pointsW=580))
add(points('T15-C', 15, 'Volumes & Ports', 'Storage And Networking', [
    P('Omitting the host port picks a random free host port', 'i3d:dice'),
    P('EXPOSE only documents the intended listening port', 'i3d:doc'),
], 'E_T15C', 'Same host drawing. Point 1 the host-side port of the second arrow shows a dice icon (random free port); point 2 an `EXPOSE` doc tag on the container (doc icon) with no arrow through it (documented, not published: dashed outline). Loop as T15-B.',
    notes=n15, pointsW=580))
add(points('T15-D', 15, 'Volumes & Ports', 'Storage And Networking', [
    P('`-p` is the docker run flag that actually publishes that port', 'i3d:globe'),
    P('Multiple containers can map different host ports to one image', 'i3d:container'),
], 'E_T15D', 'Same host drawing. Point 1 the `-p` arrow turns solid from a globe outside the host into the container (published); point 2 one image tile above two containers made from it, two different host ports (two arrows) into them. Loop: requests ride both arrows.',
    notes=n15, pointsW=580))

n16 = '"Point out that docker inspect can reveal environment variables, which is why secrets need a different path. Name AWS Secrets Manager as the concrete service. Ask why ENV is unsafe for credentials despite being fine for config."'
sec_spec = 'Visual Guidance: an env-var box holding a password (password icon) crossed out (orange cross), and instead an arrow from a secret-store tile (AWS Secrets Manager mark) feeding the container at runtime.'
add(points('T16', 16, 'Secrets Handling', 'Beyond Env Variables', [
    P('Never hardcode secrets in a Dockerfile', 'i3d:ban'),
    P('A hardcoded secret persists permanently in the image layers', 'i3d:layers'),
], 'E_T16', sec_spec + ' Point 1 a Dockerfile tile with a password line, banned; point 2 the image layer stack with the password visible inside one layer (eye icon over it, alert). Loop: an inspect eye scans the stack.',
    lead='Environment variables are visible through `docker inspect` and process listings, so a password or API key placed there stays exposed to anyone with container access',
    notes=n16, pointsW=540, figH=400))
add(points('T16-B', 16, 'Secrets Handling', 'Beyond Env Variables', [
    P('Mounted secret files keep credentials out of environment and image history', 'i3d:doc'),
    P('Managed secret stores, such as AWS Secrets Manager, inject values at runtime', IMG('aws-secrets-manager.svg')),
    P('Secrets rotate independently of the image, with no rebuild needed', 'i3d:refresh'),
], 'E_T16B', 'Same drawing, the safe path: point 1 a secret file tile mounted into the container (doc + lock badge); point 2 the Secrets Manager tile feeding a key token into the container at start; point 3 the key rotates (refresh) while the image tile stays unchanged (tick). Loop: key tokens ride in, rotation turns.',
    notes=n16, pointsW=540, figH=400))

# ───────────────────────── section 5
add({'id': 'D5', 'layout': 'breaker', 'index': 5, 'notes': AGENDA_FULL[4]})
n18 = '"Frame this as the natural next step after single-container Docker: real apps need several containers coordinated, and images need a cloud home. Ask: why can\'t one Dockerfile alone run a web app plus its database?"'
add(points('T18', 18, 'Beyond Single Containers', 'Compose And Registries', [
    P('Docker Compose: one file defining several linked services', 'i3d:doc'),
    P('Push and pull: moving an image to and from a registry', 'i3d:upload'),
    P('Tagging strategy: naming versions so the right build is found', 'i3d:tag'),
], 'F_T18', "Visual Guidance: three-box map: a Compose file tile with two linked boxes (web: globe/webpage, db: PostgreSQL mark); an arrow from a laptop to a registry cloud (Amazon ECR mark) labelled push/pull (up and down arrows, no word chips); a tag label 'v1' locked with a padlock icon. One region per point. Loop: tokens ride web ↔ db and laptop ↔ registry.",
    lead='A real application rarely runs as one container; a web service, a database and a cache must start together and reach each other\nSharing a built image across machines then needs a third piece: a registry workflow',
    notes=n18))

n19 = '"Say Compose replaces several manual docker run commands with one declarative file. Point to the services key as the anchor every learner should look for first. Interview angle: ask why Compose matters for local multi-service development."'
cmp_spec = "Visual Guidance: a single YAML file tile (doc, `compose.yaml` tag) branching into two labelled boxes `web` (webpage icon, a build gear) and `db` (PostgreSQL mark), both inside one dashed outline tagged `Application`."
add(points('T19', 19, 'Docker Compose Explained', 'One File Many Services', [
    P('Each service names an image or a build context', 'i3d:image'),
    P('`compose.yaml` is the default filename Compose reads', 'i3d:doc'),
], 'F_T19', cmp_spec + ' Point 1: web shows a build-context folder, db an image tile; point 2 the compose.yaml tile lights. Loop: the branch wires carry tokens.',
    lead='Starting a web container and a database container with separate `docker run` commands is error-prone\nDocker Compose, a tool that describes multiple containers as services in one YAML file, starts the whole application together',
    notes=n19, pointsW=560))
add(points('T19-B', 19, 'Docker Compose Explained', 'One File Many Services', [
    P('`docker compose up -d` starts all services in the background', 'i3d:play'),
    P('`docker compose down` stops and removes the whole group', 'i3d:stop'),
], 'F_T19B', 'Same drawing. Point 1: a terminal strip `docker compose up -d` (play) and both boxes start together (status lights on); point 2 `docker compose down` (stop) and the whole dashed group fades out together. Loop: up / down cycle.',
    notes=n19, pointsW=560))
add(analogy('T19-AN', 19, 'Docker Compose Explained', 'One File Many Services', 'Analogy: a school timetable', 'I_T19',
    '**a school timetable**, 3D: everyday card, a school corridor with a large timetable board on the wall (a grid of coloured blocks, no readable text); two teachers walk from it into two classrooms at the same time, students seated, the classes start together; concept card, 3D: one compose file block on a stand sending two service containers (web, db) to start together, linked by a glowing wire; no text.',
    'TR analogy: A school timetable coordinates different classes and teachers to run together smoothly, just as Docker Compose manages multiple services from one file. ' + n19))

n20 = '"Explain that the service name itself works as a DNS hostname inside the shared network, so no IP address is ever hardcoded. Mention depends_on only orders container start, not application readiness, as a common interview trap."'
net_spec = "Visual Guidance: two boxes, `web` (webpage) and `db` (PostgreSQL mark), inside a dashed oval tagged `Default Network`; an arrow from web to db tagged `db:5432`; a small ordering arrow marked `depends_on`."
add(points('T20', 20, 'Networks And Deps', 'Service Communication', [
    P('Default network: Compose joins all services to one shared network', 'i3d:link'),
    P('Service name as hostname: web reaches db at `db:5432`', 'i3d:globe'),
], 'F_T20', net_spec + ' Point 1 the oval draws round both boxes; point 2 the web → db arrow with the `db:5432` tag, a token riding it. Loop: queries ride web → db and answers back.',
    lead='Services in one Compose file need to find each other without hardcoded addresses, and some must wait for another to be ready first',
    notes=n20))
add(points('T20-B', 20, 'Networks And Deps', 'Service Communication', [
    P('depends_on: sets start order; service_healthy waits for readiness', 'i3d:hourglass'),
    P('Custom networks: isolate a group of services from the rest', 'i3d:shield'),
], 'F_T20B', 'Same drawing. Point 1 the `depends_on` ordering arrow: db starts first (status light), then web; a health heartbeat on db before web starts (hourglass); point 2 a second oval (custom network) round a third service, a blocked dashed arrow into it with an orange cross (isolated). Loop: start order replays.',
    notes=n20))

n21 = '"Walk through build versus image: web is built locally, db pulls a ready image. Point out port 80 on the host mapping to the container\'s 5000, same pattern as a single-container run."'
CODE21 = ['services:', '  web:', '    build: .', '    ports:', '      - "80:5000"', '    depends_on:', '      - db', '  db:', '    image: postgres:16', '    environment:', '      - POSTGRES_PASSWORD=${DB_PASSWORD}']
add(points('T21', 21, 'Compose File Traced', 'Two Linked Services', [
    P('Lines 2-7: `web` is built from the local Dockerfile and waits for db to start first', 'i3d:webpage'),
    P('Lines 8-11: `db` runs the official `postgres:16` image', IMG('tech-postgresql.svg'), 2),
    P('With its password read from the `DB_PASSWORD` variable instead of being written in the file', 'i3d:key', 2),
], 'D_T21', 'The TR YAML, verbatim, in a drawn editor panel (`compose.yaml` tab, line numbers 1-11, DOM text, monospace, no ligatures); Visual Guidance: the `depends_on` line highlighted with an arrow pointing to the db block below it. Point 1 lights lines 2-7 and draws the depends_on arrow; point 2 lights lines 8-11. Loop: scan line over the lit block, the arrow pulses.',
    lead='A two-service file shows how the web application and its database are declared and wired together in practice',
    notes=n21, pointsW=520, figH=420, loop=4))
SPEC['T21'] = (21, SPEC['T21'][1] + ' Code: ' + ' / '.join(c.strip() for c in CODE21))

n22 = '"Emphasise the layer-by-layer transfer: only changed layers move, which is why repeated pushes of a similar image are fast. Mention a cloud registry such as Amazon ECR as where this exact flow happens."'
pp_spec = 'Visual Guidance: flow: build machine box (laptop/server, image layer stack) → arrow tagged `Tag + Push` → registry cloud (Amazon ECR mark) → arrow tagged `Pull` → deploy machine box (server).'
add(points('T22', 22, 'Push And Pull Flow', 'Publishing An Image', [
    P('Login: authenticate to the registry before pushing (ECR login tokens last 12 hours)', 'i3d:key'),
    P('Tag: rename the image as\n`registry-address/repository:tag`', 'i3d:tag'),
], 'G_T22', pp_spec + ' Point 1 a key token rides from the build machine to the registry and a lock opens, a clock badge on the key; point 2 a tag tile snaps onto the image stack. Loop: the key rides, the tag swings.',
    lead='A locally built image stays on one machine until it is tagged for a registry address and pushed; another machine then pulls the identical bytes back down',
    notes=n22, pointsW=560))
add(points('T22-B', 22, 'Push And Pull Flow', 'Publishing An Image', [
    P('Push: uploads only the image layers the registry lacks', 'i3d:upload'),
    P('Pull: downloads only the layers missing from the local cache', 'i3d:download'),
], 'G_T22B', 'Same flow. Point 1 layer slabs ride up to the registry; the slabs it already holds stay put (tick), only the new slab moves; point 2 the deploy machine pulls only its missing slab down. Loop: layers ride push then pull.',
    notes=n22, pointsW=600))

n23 = '"Explain this goes beyond naming a tag: the registry itself can enforce that a tag never changes once pushed. A common interview question is why production pipelines pin a digest instead of trusting a tag alone."'
add(points('T23', 23, 'Why Tags Must Lock', 'Registry-Level Immutability', [
    P('Tag immutability setting: repository refuses to re-push an existing tag', 'i3d:lock'),
    P('Digest pinning: a deployment refers to the sha256 digest directly', 'i3d:digest'),
], 'G_T23', "Visual Guidance: padlock icon over a tag label `v1` on an image in a repository (ECR mark); a crossed-out arrow showing a rejected second push attempt to the same tag (dashed, orange cross). Point 1 the padlock closes and the second push bounces; point 2 a deployment tile pointing at a digest tile (hash fingerprint) instead of the tag. Loop: the second push tries and bounces.",
    lead='A mutable tag can silently start pointing at a different image after a later push, so redeploying the same tag months later may run an unexpected build\nRegistries let an owner lock a tag against this',
    notes=n23))
add(points('T23-B', 23, 'Why Tags Must Lock', 'Registry-Level Immutability', [
    P('Reproducibility: a locked tag always resolves to one exact image', 'i3d:target'),
    P('Rollback safety: an immutable tag always redeploys the exact same image', 'i3d:refresh'),
], 'G_T23B', 'Same drawing. Point 1 two deploy machines resolving `v1` both land on the same image (one wire each, same target); point 2 a rollback arrow from a newer `v2` back to the locked `v1`, the same image redeployed (tick). Loop: resolves and rollback replay.',
    notes=n23))

n24 = '"Walk left to right: latest is fine for a laptop, but production always moves to a locked tag or a digest. Point out that the three rows map directly onto the deployment and rollback decisions made earlier."'
add(table('T24', 24, 'Tag Strategy Compared', 'Choosing A Scheme',
    'Different tagging choices trade convenience for certainty about exactly which image gets run',
    [col('Strategy', 'i3d:tag', 1.1), col('Mutability', 'i3d:refresh', 1), col('Best Use', 'i3d:target', 1)],
    [{'icon': 'i3d:laptop', 'cells': ['`latest`', 'Moves with every push', 'Local development only']},
     {'icon': 'i3d:version', 'cells': ['Semantic version (`v1.2.0`)', 'Stable by convention', 'Release tracking']},
     {'icon': 'i3d:lock', 'cells': ['Immutable tag or digest', 'Locked by the registry', 'Production deployment']}],
    n24, spec="Visual Guidance: the table is the slide's only visual focus"))

# ───────────────────────── closing
# S-QUIZ removed in review round 2 (2026-11-27, reviewer + user): add({'id': 'S-QUIZ', 'layout': 'quiz', 'notes': 'Quiz on Building with Containers. Q1. What is the difference between RUN and CMD? Answer: RUN executes at build and bakes its result into a layer; CMD is the default command when the container starts. Q2. Why does changing line 2 of a Dockerfile rebuild line 3? Answer: A changed layer invalidates every layer after it (the cascade). Q3. Why can a shell not be used to debug a distroless container? Answer: Distroless images have no shell and no package manager. Q4. What is the difference between EXPOSE and -p? Answer: EXPOSE only documents the port; -p actually publishes it. Q5. Why is ENV unsafe for credentials? Answer: Environment variables are visible through docker inspect and process listings. Q6. Does depends_on wait for the database to be ready? Answer: No, it only orders container start; service_healthy waits for readiness. Q7. Why do production pipelines pin a digest? Answer: A digest always resolves to one exact image, unlike a mutable tag.'})
add({'id': 'S-TAKEAWAYS', 'layout': 'takeaways', 'notes': 'Key Takeaways\n' + '\n'.join(f'{i+1}. {t}' for i, t in enumerate(AGENDA_FULL))})
add({'id': 'S-NEXT', 'layout': 'next', 'title': 'Kubernetes Fundamentals'})
add({'id': 'S-THANKS', 'layout': 'thanks', 'title': 'Thank You'})
add({'id': 'S-BEST', 'layout': 'thanks', 'title': 'All the Best'})

# review 2026-11-27 (user): 25 T10 and 47 T21 become code-left / visual-right in one full-width figure; a point shows
# only while its part is lit (inside the figure), the "Lines N-M:" prefixes dropped; 4 s per point, looping
import re
for sid, fh in (('T10', 345), ('T21', 345)):
    s = next(x for x in S if x['id'] == sid)
    s['figure']['props']['points'] = [dict(p, text=re.sub(r'^Lines \d+-\d+: ', '', p['text'])) for p in s.pop('points')]
    s.pop('pointsW'); s.pop('figH'); s.pop('pointsLoop', None)
    s['layout'] = 'lead'
    s['figW'], s['figH'], s['pointsLoop'] = 1110, fh, 4

theory = {'engine': 1, 'meta': {
    'title': 'Building with Containers', 'course': 'Cloud Computing', 'htmlName': 'building-with-containers',
    'previous': {'title': 'Cloud-Native Application Design', 'items': ['Cloud-Native Principles', 'The Twelve-Factor App', 'Monolith vs Microservices', 'Statelessness', 'Scalability & Resilience Patterns']},
    'agenda': AGENDA, 'agendaWeights': [0.95, 1, 0.95, 1.05, 1.3], 'next': 'Kubernetes Fundamentals'}, 'slides': S}

# ───────────────────────── practical deck
L = []
la = L.append
la({'id': 'S-WELCOME', 'layout': 'brand'})
la({'id': 'D-LAB', 'layout': 'breaker', 'index': 6, 'lab': True, 'kicker': 'Practical Hands-On', 'title': 'Containerizing and Publishing an App with Amazon ECR'})
la({'id': 'P26', 'layout': 'lead', 'kicker': 'Build To Deploy', 'title': 'Two-Instance Workflow',
    'lead': 'A small Flask app is containerized on one EC2 instance, pushed to Amazon ECR (Elastic Container Registry), then run unchanged on a second EC2 instance\nNeeded before starting: an AWS account, VS Code with the Remote-SSH extension, and basic Docker commands',
    'leadW': 1000, 'figure': fig('K_P26', 3), 'figW': 1000, 'figH': 300,
    'notes': 'Practical overview (TR Slide 26). The same packaged image runs on both instances; only the configuration changes.'})
SPEC['P26'] = (26, '`K_P26` (3 steps): left a build EC2 instance (EC2 mark) holding a Flask app tile (Flask mark) and a Docker image stack; centre the Amazon ECR mark (repository, tag `v1` with a padlock); right a run EC2 instance with the same image stack running as a container. Step 1 the build instance and image; step 2 push arrow to ECR; step 3 pull arrow to the run instance, the container lit. Under the row a thin strip of the three prerequisite marks (AWS, VS Code, Docker). Loop: the image token rides build → ECR → run.')
STEPS1 = [('Launch an x86 build EC2 instance and connect over SSH', IMG('aws-ec2.svg')),
          ('Install Docker on the build instance and verify it from VS Code', IMG('tech-docker.svg')),
          ('Write a small Flask app reading its message from an environment variable', IMG('tech-flask.svg')),
          ('Write a Dockerfile and build the image, observing layer caching on rebuild', 'i3d:layers'),
          ('Run the image locally on the build instance and test it with curl', 'i3d:terminal'),
          ('Create an immutable-tag ECR repository, attach a push role, log in to ECR, and push the image tagged v1', IMG('aws-ecr.svg'))]
la({'id': 'P27', 'layout': 'lead', 'kicker': 'Connect And Build', 'title': 'SSH To First Push',
    'figure': fig('K_P27', 6, items=[{'text': t, 'icon': i} for t, i in STEPS1]), 'figW': 1100, 'figH': 440,
    'notes': 'Practical steps 1-6 (TR Slide 27).'})
SPEC['P27'] = (27, '`K_P27` (6 steps): standing correction 8, the six TR steps as a numbered timeline of white step cards (snake: row 1 steps 1-3 left to right, row 2 steps 4-6 right to left), each card the step\'s icon on a plinth + the TR text verbatim; the order shown by orthogonal wires, no number badges (R10). One card per press; after the build the lit card walks 1 → 6 → 1 and dots ride the wires.')
la({'id': 'P27-B', 'layout': 'screenshot', 'kicker': 'Connect And Build', 'title': 'SSH To First Push',
    'step': {'text': 'VS Code command palette with Remote-SSH commands listed', 'icon': IMG('tech-vscode.svg')},
    'image': 'images/tr27-remote-ssh-palette.png', 'rings': [[604, 106, 1468, 58]], 'notes': 'Practical step 1: connect VS Code to the build instance with Remote-SSH.'})
la({'id': 'P27-C', 'layout': 'screenshot', 'kicker': 'Connect And Build', 'title': 'SSH To First Push',
    'step': {'text': 'SSH config file with host, hostname, identity file and user', 'icon': 'i3d:key'},
    'image': 'images/tr27-ssh-config.png', 'rings': [[200, 298, 1100, 196]], 'notes': 'Practical step 1: the SSH config entry for the build instance (address blurred).'})
la({'id': 'P28', 'layout': 'screenshot', 'kicker': 'Files And Local Test', 'title': 'Project Then Container',
    'step': {'text': 'VS Code Explorer showing app.py, Dockerfile and requirements.txt on the EC2 instance', 'icon': 'i3d:folder'},
    'image': 'images/tr28-explorer-files.png', 'rings': [[52, 428, 700, 166]], 'notes': 'Practical steps 3 and 4: the project files on the build instance.'})
la({'id': 'P28-B', 'layout': 'screenshot', 'kicker': 'Files And Local Test', 'title': 'Project Then Container',
    'step': {'text': 'Terminal showing docker ps output and a curl response from the running container', 'icon': 'i3d:terminal'},
    'image': 'images/tr28-docker-ps-curl.png', 'rings': [[28, 126, 1570, 176, 'band'], [116, 386, 1270, 138]], 'notes': 'Practical step 5: run the image locally and test it with curl.'})
la({'id': 'P29', 'layout': 'screenshot', 'kicker': 'Image In Registry', 'title': 'Tag v1 Pushed',
    'step': {'text': 'ECR console showing the l8-cloud-app repository with image tag v1', 'icon': IMG('aws-ecr.svg')},
    'image': 'images/tr29-ecr-image-v1.png', 'rings': [[138, 132, 340, 74], [326, 744, 74, 66]], 'notes': 'Practical step 6: the pushed image in the immutable-tag repository.'})
STEPS2 = [('Launch a second x86 EC2 instance with an ECR-pull role, port 80 open, and Docker installed', IMG('aws-ec2.svg')),
          ('Log in to ECR and pull the v1 image', IMG('aws-ecr.svg')),
          ('Run the pulled image mapped to port 80 and verify it with curl', 'i3d:terminal'),
          ('Open the public IP in a browser to confirm the deployed page', 'i3d:globe'),
          ('Clean up: remove the container, terminate both instances, and delete the ECR repository, IAM roles and security groups', 'i3d:trash')]
la({'id': 'P30', 'layout': 'lead', 'kicker': 'Pull Run Verify', 'title': 'Final Browser Check',
    'figure': fig('K_P30', 5, items=[{'text': t, 'icon': i} for t, i in STEPS2], start=7), 'figW': 1100, 'figH': 440,
    'notes': 'Practical steps 7-11 (TR Slide 30).'})
SPEC['P30'] = (30, '`K_P30` (5 steps): the same timeline component as K_P27 for steps 7-11 (row 1 steps 7-9, row 2 steps 10-11 right to left, the clean-up card wider).')
la({'id': 'P30-B', 'layout': 'screenshot', 'kicker': 'Pull Run Verify', 'title': 'Final Browser Check',
    'step': {'text': 'Browser showing the deployed application page with its message', 'icon': 'i3d:globe'},
    'image': 'images/tr30-browser-page.png', 'rings': [[44, 44, 1492, 316]],
    'note': {'text': 'Key idea: ECR stores the image and EC2 runs it; the same packaged image is what CI/CD pipelines and Kubernetes consume next, and only the configuration changed between the two runs', 'tone': 'info', 'bg': 'blue'},
    'notes': 'Practical step 10: the deployed page. Key idea from the TR.'})
la({'id': 'S-THANKS', 'layout': 'thanks', 'title': 'Thank You'})
la({'id': 'S-BEST', 'layout': 'thanks', 'title': 'All the Best'})
lab = {'engine': 1, 'meta': {'title': 'Containerizing and Publishing an App with Amazon ECR', 'course': 'Cloud Computing',
                             'htmlName': 'containerizing-and-publishing-an-app-with-amazon-ecr', 'labDeck': True}, 'slides': L}

json.dump(theory, open(TH + '/deck.json', 'w'), indent=1, ensure_ascii=False)
json.dump(lab, open(LAB + '/deck.json', 'w'), indent=1, ensure_ascii=False)

# plan tables
out = []
def rows(deck, title):
    out.append(f'\n### {title} ({len(deck["slides"])} frames)\n\n| # | id | layout | TR | on-slide content | figure |\n|---|---|---|---|---|---|')
    for i, s in enumerate(deck['slides'], 1):
        tr, spec = SPEC.get(s['id'], ('', ''))
        txt = []
        for k in ('kicker', 'title'):
            if s.get(k): txt.append(s[k])
        if s.get('lead'): txt.append('lead: ' + s['lead'].replace('\n', ' / '))
        for p in s.get('points', []): txt.append('• ' + p['text'])
        if s['layout'] == 'table': txt.append('table: ' + ' | '.join(c['label'] for c in s['table']['columns']) + f" ({len(s['table']['rows'])} rows)")
        if s['layout'] == 'screenshot': txt.append('caption: ' + s['step']['text'])
        if s.get('note'): txt.append('note: ' + s['note']['text'].replace('\n', ' / '))
        if s['layout'] in ('next', 'thanks'): txt.append(s['title'])
        if s.get('figure', {}).get('props', {}).get('items'): txt += ['step: ' + it['text'] for it in s['figure']['props']['items']]
        out.append(f"| {i} | {s['id']} | {s['layout']} | {tr} | {'<br>'.join(t.replace('|', '/') for t in txt)} | {spec.replace('|', '/')} |")
rows(theory, 'Theory deck: Building with Containers')
rows(lab, 'Practical deck: Containerizing and Publishing an App with Amazon ECR')
open(PLAN, 'w').write('\n'.join(out) + '\n')
print(len(S), len(L))
