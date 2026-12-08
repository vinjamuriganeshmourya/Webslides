import type { CSSProperties } from 'react'
import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Ico3DName } from '../icons3d'
import { EASE, Frame, MarkTile, Panel, Plinth, tag, type Pt } from '../figkit'
import { box, src, useIg, type P } from './common'

/** a 3D icon name from deck.json (`i3d:<name>`, the validator's form; a bare name also works) */
const ico = (n: string) => n.replace(/^i3d:/, '') as Ico3DName

/**
 * ig-dashboard · PARALLEL ITEMS WITH QUANTITIES (a monitoring dashboard of 2 x 2 tiles).
 * First deck: Session 26 (T15, T15-B, Detecting Bad Releases). Canvas 566 x 380.
 *
 * Each tile: a header (3D icon on its plinth + a one-word tag, an official mark on the right if given) over a chart
 * area. `kind: 'line'`: a sparkline with a dashed red threshold line and a dashed deploy marker; before the tile's
 * press the line stays calm (the `calm` values), from its press on it runs the `breach` values (drawn once, 860 ms),
 * crossing the threshold after the deploy marker. `kind: 'instances'`: a row of server tiles with status lights; from
 * the tile's press the last `bad` of them turn from green to red (a load balancer marking new instances unhealthy).
 * The lit tile rings orange and its latest reading pings; held frames show every breach, nothing lit, nothing moving.
 *
 * Props
 *   tiles   [{ label, icon: Ico3DName, kind: 'line' | 'instances', mark?: 'img:…', note?: string,
 *              calm?: number[], breach?: number[], threshold?: number,   // values 0..1, bottom to top, same length
 *              count?: number, bad?: number }]                           // instances
 *           four tiles, row by row
 *   deployAt  0..1   where the deploy marker stands across every chart (default 0.45)
 *   parts   tile indexes in press order (press k breaches tile parts[k-1] and lights it)
 *   base    tile indexes already breached when the slide opens (a split frame's B opens on A's figure)
 */

type Tile = { label: string; icon: Ico3DName; kind: 'line' | 'instances'; mark?: string; note?: string; calm?: number[]; breach?: number[]; threshold?: number; count?: number; bad?: number }
const W = 566, H = 380, PAD = 20, GAP = 20
const TW = (W - PAD * 2 - GAP) / 2 // 253
const TH = (H - PAD * 2 - GAP) / 2 // 160
const tx = (i: number) => PAD + (i % 2) * (TW + GAP)
const ty = (i: number) => PAD + Math.floor(i / 2) * (TH + GAP)
/* the chart area inside a tile, relative to the tile */
const CX = 20, CY = 66, CW = TW - 40, CH = TH - 66 - 20 // 213 x 74
const RED = '#DC2626'
const GREEN = '#16A34A'

const pts = (vals: number[]): Pt[] => vals.map((v, k) => [CX + (CW * k) / (vals.length - 1), CY + CH - v * CH])
const pathD = (p: Pt[]) => p.map((q, k) => `${k ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ')
const plen = (p: Pt[]) => p.slice(1).reduce((a, q, k) => a + Math.hypot(q[0] - p[k][0], q[1] - p[k][1]), 0)

const KF = `
@keyframes igdb-draw { from { stroke-dashoffset: var(--igdb-len) } to { stroke-dashoffset: 0 } }
.igdb-draw { animation: igdb-draw 860ms cubic-bezier(0.22,1,0.36,1) 1 both; }
@keyframes igdb-blink { 0%, 100% { opacity: 1 } 50% { opacity: 0.35 } }
.igdb-blink { animation: igdb-blink 1.6s cubic-bezier(0.45,0,0.55,1) infinite; }
@keyframes igdb-ping { 0% { transform: scale(0.6); opacity: 0.9 } 80%, 100% { transform: scale(1.9); opacity: 0 } }
.igdb-ping { animation: igdb-ping 1.6s cubic-bezier(0.22,1,0.36,1) infinite; }
.cc-still .igdb-draw, .deck-thumb .igdb-draw { animation: none; }
.cc-still .igdb-blink, .deck-thumb .igdb-blink, .cc-still .igdb-ping, .deck-thumb .igdb-ping { animation: none; }
@media (prefers-reduced-motion: reduce) { .igdb-draw, .igdb-blink { animation: none; } }
`

function Line({ t, breached, lit, deployAt }: { t: Tile; breached: boolean; lit: boolean; deployAt: number }) {
  const instant = useInstant()
  const calm = pts(t.calm ?? [])
  const bad = pts(t.breach ?? t.calm ?? [])
  const thrY = CY + CH - (t.threshold ?? 0.5) * CH
  const dx = CX + CW * deployAt
  const len = Math.ceil(plen(bad))
  const end = bad[bad.length - 1] ?? [0, 0]
  return (
    <>
      {/* the svg is the static chart; the moving dot is an HTML element over it (compositor-only loop) */}
      <svg width={TW} height={TH} viewBox={`0 0 ${TW} ${TH}`} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} aria-hidden>
        <rect x={CX} y={CY} width={CW} height={CH} rx={6} fill="#F5F8FF" />
        <line x1={CX} x2={CX + CW} y1={thrY} y2={thrY} stroke={RED} strokeWidth={1.8} strokeDasharray="6 5" />
        <line x1={dx} x2={dx} y1={CY} y2={CY + CH} stroke={colors.brand} strokeOpacity={0.45} strokeWidth={1.5} strokeDasharray="3 4" />
        <path d={pathD(calm)} fill="none" stroke={colors.brand} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round" style={{ opacity: breached ? 0 : 1, transition: instant ? 'none' : `opacity 420ms ${EASE}` }} />
        {breached && (
          <path key="b" className={instant ? undefined : 'igdb-draw'} d={pathD(bad)} fill="none" stroke={RED} strokeWidth={2.8} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={len} style={{ ['--igdb-len' as string]: len } as CSSProperties} />
        )}
      </svg>
      {/* the deploy marker's rocket, at the top of the marker inside the chart */}
      <span style={{ ...box(dx - 10, CY + 3, 20, 20), display: 'grid', placeItems: 'center' }}>
        <Ico3D name="rocket" size={18} loop="none" />
      </span>
      {t.note && breached && (
        <span style={{ ...box(CX + 8, CY + 5, 40, 16), ...tag(13, RED), fontFamily: "'JetBrains Mono', ui-monospace, monospace", fontVariantLigatures: 'none', textAlign: 'left' }}>{t.note}</span>
      )}
      {/* the live reading: a dot at the line's latest value, a ring breathing out of it while the tile is lit */}
      {breached && (
        <span style={{ ...box(end[0] - 6, end[1] - 6, 12, 12), zIndex: 3 }}>
          {lit && <span className="igdb-ping" style={{ position: 'absolute', inset: -6, borderRadius: 99, background: `${RED}40` }} />}
          <span style={{ position: 'absolute', inset: 0, borderRadius: 99, background: RED, boxShadow: '0 0 0 2.5px #FFFFFF' }} />
        </span>
      )}
    </>
  )
}

function Instances({ t, breached, lit }: { t: Tile; breached: boolean; lit: boolean }) {
  const instant = useInstant()
  const n = t.count ?? 3
  const bad = t.bad ?? 2
  const S = 42
  const gap = (CW - n * S) / (n - 1 || 1)
  return (
    <>
      <span style={{ ...box(CX, CY, CW, CH), borderRadius: 6, background: '#F5F8FF' }} />
      {Array.from({ length: n }, (_, k) => {
        const red = breached && k >= n - bad
        const x = CX + k * (S + gap)
        return (
          <div key={k} style={{ ...box(x, CY + (CH - S) / 2 - 4, S, S), display: 'grid', placeItems: 'center' }}>
            <Plinth size={S}><Ico3D name="server" size={30} loop={red ? 'none' : 'bob'} d={k * 0.5} /></Plinth>
            <span className={red && lit ? 'igdb-blink' : undefined} style={{ position: 'absolute', right: -5, top: -5, width: 14, height: 14, borderRadius: 99, background: red ? RED : GREEN, boxShadow: `0 0 0 3px #FFFFFF, 0 0 10px ${red ? RED : GREEN}88`, transition: instant ? 'none' : `background 420ms ${EASE}` }} />
          </div>
        )
      })}
    </>
  )
}

export function Dashboard(p: P) {
  const { step, lit } = useIg(p)
  const tiles = (p.tiles as Tile[]) ?? []
  const parts = (p.parts as number[]) ?? []
  const base = (p.base as number[]) ?? []
  const deployAt = Number(p.deployAt ?? 0.45)
  return (
    <Frame w={W} h={H}>
      {tiles.map((t, i) => {
        const k = parts.indexOf(i)
        const breached = base.includes(i) || (k >= 0 && step > k)
        const isLit = k >= 0 && lit === k
        return (
          <Panel key={i} x={tx(i)} y={ty(i)} w={TW} h={TH} lit={isLit}>
            <div style={{ ...box(20, 16, TW - 40, 38), display: 'flex', alignItems: 'center', gap: 10 }}>
              <Plinth size={38}><Ico3D name={ico(t.icon)} size={27} loop={isLit ? 'pulse' : 'bob'} d={i * 0.4} /></Plinth>
              <span style={{ ...tag(15), flex: 1, textAlign: 'left' }}>{t.label}</span>
              {t.mark && <MarkTile src={src(t.mark)} size={36} />}
            </div>
            {t.kind === 'instances' ? <Instances t={t} breached={breached} lit={isLit} /> : <Line t={t} breached={breached} lit={isLit} deployAt={deployAt} />}
          </Panel>
        )
      })}
    </Frame>
  )
}

export const css = KF
