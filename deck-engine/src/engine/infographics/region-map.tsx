import { useId, type CSSProperties } from 'react'
import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Badge, type Ico3DName } from '../icons3d'
import { EASE, Frame, Junction, MarkTile, ORANGE, Panel, Plinth, Show, TILE_BG, Token, Wire, body, keyframes, loopCls, loopVars, tag, type Pt } from '../figkit'
import { Node, box, src, useIg, type P } from './common'

/*
 * ig-region-map · GEOGRAPHY (infographics skill §1: "regions, data residency" → a map with pins).
 * First deck: Session 27 Multi-Cloud Deployment (T03 `zones`, T15 `routes`).
 *
 * One original drawing shared by both forms: a soft CONTINENT PLATE, rounded clay land in surface blues seen from
 * above (an extruded side, a lit face, a white rim), no map lines and no grid (rule 59), with bordered ZONES on it
 * and teardrop MAP PINS standing on the land (the pin of the shape library's `drafts/pin-timeline-5`, its near-white
 * head holding a 3D icon or an official mark, a ring on the ground at its foot).
 *
 * form 'zones' · canvas 566 x 330 (a points frame, pointsW 520, figH 330). Two bordered zones on one continent;
 *   pins appear one press at a time; a data dot that tries to leave a zone stops at its border; a cloud over both
 *   zones joins one pin in each. Props (layout, icons and the one-word tags; the slide's points are the words):
 *     pins   [{ id, zone (0|1), x, y (the HEAD centre), icon (i3d:), badge?, over? (a second icon on the head),
 *              label, at (the press it lands on, 0 = from the start), rings? (1 | 2: a second ring = an extra rule) }]
 *     stop   { pin, zone, at? }   the data dot: rides from that pin's head towards the zone's right border, stops there
 *     cloud  { icon, label, at, joins: [pin ids] }   a cloud tile over the zones, an elbow wire down to each pin
 *     lit    string[][]  per point (0-based), the ids lit while it is the lit point: pin ids, 'zone0', 'zone1', 'cloud'
 *
 * form 'routes' · canvas 1110 x 350 (a full-width `lead` frame, figH 350). The map in the middle, a callout card at
 *   each corner (items in reading order: left top, left bottom, right top, right bottom). Items 0-2 are workload
 *   pieces routed by an elbow arrow from their card into a provider's region (item k into provider k's pin: left top,
 *   left bottom, right top of the map); the hub item (3) is the DNS mark at the centre with routes to all three pins.
 *     items      [{ text, icon }] (gen.py: the TR's four callouts; `icon` an i3d: name or an img: mark)
 *     providers  [{ label, mark }] (gen.py: AWS, Azure, Google Cloud)
 *     badges     per item, a badge on its piece (e.g. ['', 'lock', ''])
 *     zone       the item whose provider region is drawn as a bordered country (the compliance item), default 1
 *     hubLabel   the one-word tag under the hub mark (e.g. 'Route 53')
 *   One press per item: its card, its wire and its piece (item 3: its card, the hub and the three routes).
 *   The lit item lights its card, its wire and its piece (item 3: the hub and its routes).
 *
 * Held frames (?still): everything built, nothing lit, nothing moving. Loops: icon micro-loops, foot-ring ripples,
 * flow dots and the stop flash, all on HTML elements (transform / opacity), never inside an svg.
 */

const ic = (v: unknown) => String(v ?? '').replace(/^i3d:/, '') as Ico3DName
const isImg = (v: unknown) => typeof v === 'string' && v.startsWith('img:')

/* ------------------------------------------------------------------ the continent plate */

/** a land blob: a superellipse (cx, cy, a, b, n) with a radial wobble; `box` [x0, y0, x1, y1] scales it to exactly that box */
type Blob = { cx: number; cy: number; a: number; b: number; n?: number; wob?: [number, number, number][]; box?: [number, number, number, number] }

/** points round a superellipse with a soft radial wobble (amplitude, lobes, phase) */
function blobPts({ cx, cy, a, b, n = 3, wob = [], box: fit }: Blob, N = 120): Pt[] {
  const out: Pt[] = []
  for (let i = 0; i < N; i++) {
    const t = (Math.PI * 2 * i) / N
    const c = Math.cos(t)
    const s = Math.sin(t)
    const m = 1 + wob.reduce((acc, [amp, k, ph]) => acc + amp * Math.sin(k * t + ph), 0)
    out.push([cx + a * Math.sign(c) * Math.abs(c) ** (2 / n) * m, cy + b * Math.sign(s) * Math.abs(s) ** (2 / n) * m])
  }
  if (!fit) return out
  const xs = out.map((p) => p[0])
  const ys = out.map((p) => p[1])
  const [x0, y0, x1, y1] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
  return out.map(([x, y]) => [fit[0] + ((x - x0) / (x1 - x0)) * (fit[2] - fit[0]), fit[1] + ((y - y0) / (y1 - y0)) * (fit[3] - fit[1])] as Pt)
}

/** a smooth closed path through the points (Catmull-Rom as cubic Béziers) */
function smoothD(pts: Pt[]) {
  const n = pts.length
  const f = (v: number) => v.toFixed(1)
  let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n]
    const p1 = pts[i]
    const p2 = pts[(i + 1) % n]
    const p3 = pts[(i + 2) % n]
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`
  }
  return d + ' Z'
}

/** a wavy border line, sampled so the stop point and the country clips are computed from the same points */
function wavy(from: Pt, to: Pt, amp: number, period: number, step = 5): Pt[] {
  const L = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1
  const ux = (to[0] - from[0]) / L
  const uy = (to[1] - from[1]) / L
  const n = Math.max(2, Math.round(L / step))
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (L * i) / n
    const o = amp * Math.sin((t / period) * Math.PI * 2)
    return [from[0] + ux * t - uy * o, from[1] + uy * t + ux * o] as Pt
  })
}
/** where a border polyline crosses the horizontal line y (its x), or the vertical line x (its y) */
function crossX(pts: Pt[], y: number) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [p, q] = [pts[i], pts[i + 1]]
    if ((p[1] - y) * (q[1] - y) <= 0 && p[1] !== q[1]) return p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0])
  }
  return pts[0][0]
}

type Country = { region: Pt[]; tint: string; lit: boolean; on?: boolean }
type Border = { pts: Pt[]; lit: boolean; on?: boolean }

/**
 * THE CONTINENT PLATE, drawn once in one root svg and shared by both forms: a soft shadow, the extruded side, a white
 * coast rim, the lit clay face; then the countries (the land clipped to a region, tinted, warm while lit) and the
 * borders between them (clipped to the land, so a border always runs coast to coast). No map lines, no grid.
 * Land blobs may overlap: every side is drawn, then every rim, then every face, so the union has one coast.
 */
function Plate({ w, h, lands, countries = [], borders = [] }: { w: number; h: number; lands: Blob[]; countries?: Country[]; borders?: Border[] }) {
  const id = 'rm' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const instant = useInstant()
  const tr = instant ? 'none' : `fill 420ms ${EASE}, stroke 420ms ${EASE}, opacity 520ms ${EASE}`
  const ds = lands.map((L) => smoothD(blobPts(L)))
  const poly = (pts: Pt[]) => `M ${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ')}`
  return (
    <svg aria-hidden width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, zIndex: 0, overflow: 'visible' }}>
      <defs>
        <linearGradient id={`${id}f`} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={w * 0.12} y2={h}>
          <stop offset="0" stopColor="#E6EEFF" />
          <stop offset="1" stopColor="#CCDBFC" />
        </linearGradient>
        <radialGradient id={`${id}s`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#1F408C" stopOpacity="0.18" />
          <stop offset="1" stopColor="#1F408C" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}l`}>{ds.map((d, i) => <path key={i} d={d} />)}</clipPath>
        {countries.map((c, k) => <clipPath key={k} id={`${id}c${k}`}><path d={poly(c.region) + ' Z'} /></clipPath>)}
      </defs>
      {lands.map((L, i) => {
        const [x0, y0, x1, y1] = L.box ?? [L.cx - L.a, L.cy - L.b, L.cx + L.a, L.cy + L.b]
        return <ellipse key={`s${i}`} cx={(x0 + x1) / 2} cy={y1 - (y1 - y0) * 0.04} rx={(x1 - x0) * 0.47} ry={Math.max(9, (y1 - y0) * 0.07)} fill={`url(#${id}s)`} />
      })}
      {ds.map((d, i) => <path key={`x${i}`} d={d} fill="#A8BFF0" transform="translate(0 7)" />)}
      {ds.map((d, i) => <path key={`c${i}`} d={d} fill="#B9CCF4" stroke="#B9CCF4" strokeWidth={8.5} strokeLinejoin="round" />)}
      {ds.map((d, i) => <path key={`r${i}`} d={d} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={5} strokeLinejoin="round" />)}
      {ds.map((d, i) => <path key={`f${i}`} d={d} fill={`url(#${id}f)`} />)}
      <g clipPath={`url(#${id}l)`}>
        {countries.map((c, k) => (
          <g key={k} clipPath={`url(#${id}c${k})`} style={{ opacity: c.on === false ? 0 : 1, transition: tr }}>
            <rect x={0} y={0} width={w} height={h} fill={c.lit ? '#FFEEE1' : c.tint} style={{ transition: tr }} />
          </g>
        ))}
        {borders.map((b, k) => (
          <path key={`b${k}`} d={poly(b.pts)} fill="none" stroke={b.lit ? ORANGE : '#7F9FEF'} strokeWidth={b.lit ? 3.2 : 2.6} strokeLinecap="round" strokeLinejoin="round" style={{ opacity: b.on === false ? 0 : 1, transition: tr }} />
        ))}
      </g>
    </svg>
  )
}

/* ------------------------------------------------------------------ the map pin */

const PR = 23 // head radius
const PD = 37 // head centre to the tip on the ground
const DR = 18 // the near-white disk in the head

function MapPin({ x, y, icon, mark, badge, over, label, rings = 1, on, lit, delay = 0, d = 0, held }: { x: number; y: number; icon?: Ico3DName; mark?: string; badge?: Badge; over?: Ico3DName; label?: string; rings?: number; on: boolean; lit: boolean; delay?: number; d?: number; held: boolean }) {
  const instant = useInstant()
  const id = 'rp' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const phi = Math.acos(PR / PD)
  const lx = PR * Math.sin(phi)
  const ty = PR * Math.cos(phi)
  const body = `M 0 ${PD} L ${-lx} ${ty} A ${PR} ${PR} 0 1 1 ${lx} ${ty} Z`
  const sw = PR * 2 + 8
  const tr = instant ? 'none' : `opacity 420ms ${EASE}, border-color 420ms ${EASE}, background 420ms ${EASE}`
  const ringTone = lit ? ORANGE : colors.brand
  const fy = y + PD
  const ringBox = (w: number, hh: number, extra?: CSSProperties): CSSProperties => ({ ...box(x - w / 2, fy - hh / 2, w, hh), borderRadius: '50%', ...extra })
  const sizes: [number, number][] = [[30, 10], [54, 17]]
  return (
    <Show on={on} delay={delay} lift={-12} style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, zIndex: 4 }}>
      {/* the rings on the ground, the outer one rippling */}
      {sizes.slice(0, Math.max(1, Math.min(2, rings))).map(([w, hh], k) => (
        <span key={k} aria-hidden style={ringBox(w, hh, { border: `2px solid ${ringTone}${k ? 'aa' : 'cc'}`, background: k ? 'transparent' : `${ringTone}1f`, transition: tr })} />
      ))}
      {!held && (() => {
        const [w, hh] = sizes[Math.max(1, Math.min(2, rings)) - 1]
        return <span aria-hidden className={loopCls('ripple')} style={ringBox(w, hh, { border: `2px solid ${ringTone}66`, willChange: 'transform, opacity', ...loopVars(d, 2.8) })} />
      })()}
      {/* the teardrop: extruded side, blue face, an orange face over it while lit */}
      <svg aria-hidden width={sw} height={PR + PD + 10} style={{ position: 'absolute', left: x - sw / 2, top: y - PR - 4, overflow: 'visible' }}>
        <defs>
          <linearGradient id={`${id}b`} x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor="#7FA3FF" />
            <stop offset="0.5" stopColor={colors.brand} />
            <stop offset="1" stopColor="#1640C8" />
          </linearGradient>
          <linearGradient id={`${id}o`} x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor="#FFC9A0" />
            <stop offset="0.5" stopColor={ORANGE} />
            <stop offset="1" stopColor="#E8642A" />
          </linearGradient>
        </defs>
        <g transform={`translate(${sw / 2} ${PR + 4})`}>
          <path d={body} fill={lit ? '#B4461A' : '#0D2A8C'} transform="translate(0 3)" style={{ transition: instant ? 'none' : `fill 420ms ${EASE}` }} />
          <path d={body} fill={`url(#${id}b)`} />
          <path d={body} fill={`url(#${id}o)`} style={{ opacity: lit ? 1 : 0, transition: instant ? 'none' : `opacity 420ms ${EASE}` }} />
          <ellipse cx={-PR * 0.45} cy={-PR * 0.62} rx={PR * 0.32} ry={PR * 0.16} fill="#FFFFFF" opacity={0.45} transform={`rotate(-35 ${-PR * 0.45} ${-PR * 0.62})`} />
        </g>
      </svg>
      {/* the near-white head disk holding the icon or the mark */}
      <span style={{ ...box(x - DR, y - DR, DR * 2, DR * 2), borderRadius: 99, background: TILE_BG, boxShadow: 'inset 0 0 0 1.5px #D3DEF6, 0 2px 4px rgba(13,42,140,0.25)', display: 'grid', placeItems: 'center' }}>
        {mark ? (
          <img src={src(mark)} alt="" aria-hidden draggable={false} style={{ width: DR * 1.4, height: DR * 1.4, objectFit: 'contain', display: 'block' }} />
        ) : (
          <Ico3D name={icon ?? 'pin'} size={Math.round(DR * 1.55)} loop="bob" d={d} badge={badge} />
        )}
      </span>
      {over && (
        <span style={{ ...box(x + PR * 0.42, y + PR * 0.12, 22, 22), borderRadius: 99, background: '#FFFFFF', boxShadow: '0 3px 8px -4px rgba(31,64,140,0.6)', display: 'grid', placeItems: 'center' }}>
          <Ico3D name={over} size={18} loop="pulse" d={d + 0.4} t={2.4} />
        </span>
      )}
      {label && <span style={{ ...box(x - 60, fy + 9, 120, 17), ...tag(14), transition: tr }}>{label}</span>}
    </Show>
  )
}

/* ------------------------------------------------------------------ form 'zones' (T03) */

const ZW = 566
const ZH = 330
const Z_LAND: Blob[] = [
  { cx: 283, cy: 196, a: 262, b: 108, n: 2.5, wob: [[0.06, 2, 0.5], [0.045, 3, 2.2], [0.02, 5, 0.9], [0.01, 8, 3]], box: [24, 96, 544, 300] },
  { cx: 120, cy: 120, a: 80, b: 30, n: 2.2, wob: [[0.05, 3, 1.4]], box: [44, 86, 214, 150] },
]
/* the border between the two countries, coast to coast (clipped to the land), and the two countries either side */
const Z_BORDER = wavy([280, 60], [276, 340], 6, 74)
const Z_REGIONS: Pt[][] = [[...Z_BORDER, [-40, 340], [-40, 60]], [...Z_BORDER, [620, 340], [620, 60]]]
const Z_TINT = ['#EEF4FF99', '#B9CFFA70']

type ZPin = { id: string; zone?: number; x: number; y: number; icon?: string; mark?: string; badge?: Badge; over?: string; label?: string; at?: number; rings?: number }
type Stop = { pin: string; zone?: number; at?: number }
type Cloud = { icon?: string; label?: string; at?: number; joins?: string[]; x?: number; y?: number }

const KZ = keyframes('igrmz')
/* the stop rides are made for the pin positions the props give, so they are built on first use and cached */
const STOP_RIDES = new Map<string, { cls: string; to: Pt }>()
function stopRide(from: Pt, zone: number) {
  const key = `${from[0]},${from[1]},${zone}`
  let r = STOP_RIDES.get(key)
  if (!r) {
    const to: Pt = [crossX(Z_BORDER, from[1]) + (zone === 0 ? -8 : 8), from[1]]
    r = { cls: KZ.ride(`stop${STOP_RIDES.size}`, [from, to], 0.3, 1.5, 2.8, 1.25), to }
    STOP_RIDES.set(key, r)
  }
  return r
}
const JOIN_RIDES = new Map<string, string>()
function joinRide(pts: Pt[], k: number) {
  const key = pts.map((p) => p.join(',')).join(' ')
  let c = JOIN_RIDES.get(key)
  if (!c) {
    c = KZ.ride(`join${JOIN_RIDES.size}`, pts, 0.2 + k * 0.4, 1.5 + k * 0.4, 3.2)
    JOIN_RIDES.set(key, c)
  }
  return c
}
/* the positions Session 27's T03 uses, registered at module level so their keyframes are in the exported css */
stopRide([96 + PR, 132], 0)
joinRide([[263, 40], [96, 40], [96, 132 - PR - 1]], 0)
joinRide([[303, 40], [470, 40], [470, 132 - PR - 1]], 1)

function Zones(p: P) {
  const { s, lit, held } = useIg(p)
  const pins = (p.pins ?? []) as ZPin[]
  const stop = p.stop as Stop | undefined
  const cloud = p.cloud as Cloud | undefined
  const L = (p.lit as string[][] | undefined) ?? []
  const isLit = (id: string) => lit >= 0 && (L[lit] ?? []).includes(id)
  const live = !held
  const byId = (id: string) => pins.find((q) => q.id === id)

  const sp = stop ? byId(stop.pin) : undefined
  const ride = sp ? stopRide([sp.x + PR, sp.y], stop?.zone ?? sp.zone ?? 0) : undefined
  const stopOn = !!sp && s(stop?.at ?? sp.at ?? 0)

  const cx = cloud?.x ?? ZW / 2
  const cy = cloud?.y ?? 40
  const joins = (cloud?.joins ?? []).map((id) => byId(id)).filter(Boolean) as ZPin[]
  const cloudOn = !!cloud && s(cloud.at ?? 0)
  const joinPts = joins.map((q): Pt[] => {
    const sx = q.x < cx ? cx - 20 : cx + 20
    return [[sx, cy], [q.x, cy], [q.x, q.y - PR - 1]]
  })

  return (
    <Frame w={ZW} h={ZH}>
      <style>{STOP_CSS + KZ.css()}</style>
      <Plate
        w={ZW}
        h={ZH}
        lands={Z_LAND}
        countries={Z_REGIONS.map((region, k) => ({ region, tint: Z_TINT[k], lit: isLit(`zone${k}`) }))}
        borders={[{ pts: Z_BORDER, lit: isLit('zone0') || isLit('zone1') }]}
      />

      {/* the cloud over both zones and its wire down to one pin in each */}
      {cloud && (
        <>
          {joinPts.map((pts, k) => <Wire key={k} pts={pts} on={cloudOn} lit={isLit('cloud')} head={9} delay={200 + k * 130} />)}
          {live && cloudOn && joinPts.map((pts, k) => <Token key={`t${k}`} cls={joinRide(pts, k)} size={9} tone={isLit('cloud') ? ORANGE : colors.brand} />)}
          <Node x={cx} y={cy} icon={ic(cloud.icon ?? 'cloud')} label={cloud.label} size={40} w={90} tagSize={14} on={cloudOn} lit={isLit('cloud')} loop="float" z={5} />
        </>
      )}

      {pins.map((q, k) => (
        <MapPin
          key={q.id}
          x={q.x}
          y={q.y}
          icon={q.icon && !isImg(q.icon) ? ic(q.icon) : undefined}
          mark={q.mark ?? (isImg(q.icon) ? q.icon : undefined)}
          badge={q.badge}
          over={q.over ? ic(q.over) : undefined}
          label={q.label}
          rings={q.rings}
          on={s(q.at ?? 0)}
          lit={isLit(q.id)}
          delay={120}
          d={k * 0.45}
          held={held}
        />
      ))}

      {/* the data dot: tries to leave its zone and stops at the border */}
      {ride && live && stopOn && (
        <>
          <Token cls={ride.cls} size={12} tone={isLit(stop!.pin) ? ORANGE : colors.brand} />
          <span aria-hidden className="igrm igrm-stop" style={{ ...box(ride.to[0] - 9, ride.to[1] - 9, 18, 18), borderRadius: 99, border: `2.5px solid ${isLit(stop!.pin) ? ORANGE : colors.brand}`, zIndex: 5, opacity: 0 }} />
        </>
      )}
    </Frame>
  )
}

/** the stop flash, timed to the stop ride (0.3 s → 1.5 s of a 2.8 s loop): it rings where the dot halts */
const STOP_CSS = `
@keyframes igrm-stop { 0%, 52% { opacity: 0; transform: scale(0.5) } 55% { opacity: 1; transform: scale(0.8) } 72% { opacity: 0; transform: scale(1.7) } 100% { opacity: 0; transform: scale(1.7) } }
.igrm-stop { animation: igrm-stop 2.8s ease-out infinite }
.cc-still .igrm, .deck-thumb .igrm { animation: none !important; opacity: 0 !important }
@media (prefers-reduced-motion: reduce) { .igrm { animation: none !important } }
`

/* ------------------------------------------------------------------ form 'routes' (T15) */

const RW = 1110
const RH = 350
const CW = 290 // callout card
const CH = 136
const CARD_X = [20, 20, RW - 20 - CW, RW - 20 - CW]
const CARD_Y = [20, RH - 36 - CH, 20, RH - 36 - CH] // tops: 20 and 178
const Y1 = 20 + CH / 2 // 88
const Y2 = CARD_Y[1] + CH / 2 // 246
const PIN: Pt[] = [[470, Y1], [470, Y2], [640, Y1]] // provider pin heads: left top, left bottom, right top
const PIECE: Pt[] = [[412, Y1], [412, Y2], [698, Y1]] // where each routed piece lands, beside its provider's pin
const HUB: Pt = [555, 160] // the DNS mark at the centre of the map (its tag under it, clear of the country border)
const PS = 44 // piece tile
const HS = 48 // hub tile
const R_LAND: Blob[] = [
  { cx: 555, cy: 124, a: 215, b: 102, n: 2.6, wob: [[0.04, 3, 0.9], [0.025, 4, 2.6], [0.014, 7, 1.1]], box: [340, 22, 770, 226] },
  { cx: 462, cy: 240, a: 127, b: 82, n: 2.4, wob: [[0.04, 2, 3.4], [0.02, 5, 1.2]], box: [336, 158, 590, 322] },
]
/* the compliance item's country: the land below and left of a border running in from the west coast */
const R_BORDER: Pt[] = [...wavy([300, 196], [506, 196], 4, 60), ...wavy([506, 196], [506, 360], 4, 60).slice(1)]
const R_REGION: Pt[] = [...R_BORDER, [300, 360]]

/* the wires: card → piece (items 0-2), card → hub (item 3), hub → each pin */
const CARD_WIRE: Pt[][] = [
  [[CARD_X[0] + CW, Y1], [PIECE[0][0] - PS / 2, Y1]],
  [[CARD_X[1] + CW, Y2], [PIECE[1][0] - PS / 2, Y2]],
  [[CARD_X[2], Y1], [PIECE[2][0] + PS / 2, Y1]],
  [[CARD_X[3], Y2], [660, Y2], [660, HUB[1]], [HUB[0] + HS / 2, HUB[1]]],
]
const HUB_ROUTES: Pt[][] = [
  [[HUB[0], HUB[1] - HS / 2], [HUB[0], Y1], [PIN[0][0] + PR, Y1]],
  [[HUB[0] - HS / 2, HUB[1]], [PIN[1][0], HUB[1]], [PIN[1][0], PIN[1][1] - PR]],
  [[HUB[0], HUB[1] - HS / 2], [HUB[0], Y1], [PIN[2][0] - PR, Y1]],
]
const KR = keyframes('igrmr')
const CARD_RIDES = CARD_WIRE.map((pts, k) => KR.ride(`c${k}`, pts, 0.2, 1.4 + (k === 3 ? 0.4 : 0), 2.8))
const HUB_RIDES = HUB_ROUTES.map((pts, k) => KR.ride(`h${k}`, pts, 0.3 + k * 0.35, 1.3 + k * 0.35, 3.2))

type Item = { text: string; icon?: string }
/** a number stays on the line of the word before it ("Route 53" never breaks): a no-break space, the words unchanged */
const keepNumbers = (t: string) => t.replace(/ (?=\d)/g, '\u00a0')
type Provider = { label: string; mark: string }

function Routes(p: P) {
  const { s, lit, held } = useIg(p)
  const items = ((p.items ?? []) as Item[]).slice(0, 4)
  const providers = ((p.providers ?? []) as Provider[]).slice(0, 3)
  const badges = (p.badges ?? []) as string[]
  const zoneItem = Number(p.zone ?? 1)
  const hubLabel = String(p.hubLabel ?? '')
  const live = !held

  return (
    <Frame w={RW} h={RH}>
      {/* the land; the compliance item's provider region drawn as a bordered country from its press on */}
      <Plate w={RW} h={RH} lands={R_LAND} countries={[{ region: R_REGION, tint: '#F6F9FFD0', lit: lit === zoneItem, on: s(zoneItem + 1) }]} borders={[{ pts: R_BORDER, lit: lit === zoneItem, on: s(zoneItem + 1) }]} />

      {/* the provider regions: a pin each, standing from the start */}
      {providers.map((pv, k) => (
        <MapPin key={pv.label} x={PIN[k][0]} y={PIN[k][1]} mark={pv.mark} label={pv.label} on lit={false} d={k * 0.5} held={held} />
      ))}

      {/* the callout cards */}
      {items.map((it, k) => {
        const on = s(k + 1)
        const L = lit === k
        return (
          <Panel key={k} x={CARD_X[k]} y={CARD_Y[k]} w={CW} h={CH} lit={L} on={on} delay={0}>
            <div style={{ position: 'absolute', left: 20, top: 20, right: 20, bottom: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
              {isImg(it.icon) ? <MarkTile src={src(it.icon)} size={46} lit={false} /> : (
                <Plinth size={46}><Ico3D name={ic(it.icon)} size={34} loop="bob" d={k * 0.4} /></Plinth>
              )}
              <span style={{ ...body(17), flex: 1, minWidth: 0 }}>{keepNumbers(it.text)}</span>
            </div>
          </Panel>
        )
      })}

      {/* each card's wire into the map, and its piece landing in the provider's region */}
      {CARD_WIRE.map((pts, k) => k < items.length && (
        <Wire key={`w${k}`} pts={pts} on={s(k + 1)} lit={lit === k} head={9} delay={260} />
      ))}
      {live && CARD_WIRE.map((_, k) => k < items.length && s(k + 1) && <Token key={`tw${k}`} cls={CARD_RIDES[k]} size={9} tone={lit === k ? ORANGE : colors.brand} />)}
      {items.slice(0, 3).map((it, k) => (
        <Show key={`p${k}`} on={s(k + 1)} delay={760} style={{ ...box(PIECE[k][0] - PS / 2, PIECE[k][1] - PS / 2, PS, PS), zIndex: 5 }}>
          {isImg(it.icon) ? <MarkTile src={src(it.icon)} size={PS} lit={lit === k} /> : (
            <Plinth size={PS} lit={lit === k}><Ico3D name={ic(it.icon)} size={32} loop="bob" d={k * 0.5 + 0.2} badge={(badges[k] || undefined) as Badge | undefined} /></Plinth>
          )}
        </Show>
      ))}

      {/* the hub: the DNS mark at the centre, routes to every provider's pin */}
      {items[3] && (
        <>
          {HUB_ROUTES.map((pts, k) => <Wire key={`r${k}`} pts={pts} on={s(4)} lit={lit === 3} head={9} delay={700 + k * 130} />)}
          {s(4) && <Junction x={HUB[0]} y={Y1} lit={lit === 3} />}
          {live && s(4) && HUB_ROUTES.map((_, k) => <Token key={`th${k}`} cls={HUB_RIDES[k]} size={9} tone={lit === 3 ? ORANGE : colors.brand} />)}
          <Node x={HUB[0]} y={HUB[1]} mark={isImg(items[3].icon) ? items[3].icon : undefined} icon={isImg(items[3].icon) ? undefined : ic(items[3].icon)} size={HS} w={100} label={hubLabel || undefined} on={s(4)} lit={lit === 3} delay={420} z={6} />
        </>
      )}
    </Frame>
  )
}

/* ------------------------------------------------------------------ the pattern */

export function RegionMap(p: P) {
  return p.form === 'routes' ? <Routes {...p} /> : <Zones {...p} />
}

/* form 'zones' writes its own keyframes in a <style> (its rides follow the pin positions the props give) */
export const css = KR.css()
