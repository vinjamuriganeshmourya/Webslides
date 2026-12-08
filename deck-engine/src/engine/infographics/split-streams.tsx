import type { CSSProperties } from 'react'
import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Ico3DName } from '../icons3d'
import { EASE, MarkTile, Panel, Plinth, Show, TILE_BG, TILE_RIM, Token, Wire, heading, keyframes, loopCls, loopVars, tag, type Pt } from '../figkit'
import { box, src, useIg, type P } from './common'

/**
 * ig-split-streams · TWO PARTS OF ONE WHOLE (original, infographics skill §1 rule 5). One workload, drawn as the
 * two-part ring of the shape library (`slide-kit/assets/infographics/brand/donut-swirl-2.svg`, its two paths inlined
 * and turned a quarter so one part is on top and one below), splits into two lanes:
 *   lane 0 (on top) is OPEN: its pieces leave their card on a track that runs on across every provider column, and
 *          each provider holds the same pieces (a shelf of their icons under its mark);
 *   lane 1 (below) is WALLED: its pieces ride into ONE provider, drawn as an enclosure round that provider's column,
 *          and stop at the enclosure's wall (a padlock on it), a dashed path past the wall ending at a stop.
 * The provider columns line up between the lanes, so the eye compares the two fates column by column.
 *
 * Full-width canvas 1110 x 350 (a `lead` slide: set `figH` 350 on the slide). DOM text only; loops are CSS
 * transform / opacity on HTML elements (flow tokens, icon bobs, the ring's halo); one-shot transitions only inside svg.
 *
 * Props (all words are the slide's, from gen.py):
 *   source   { label, icon }                 the whole (e.g. Workload / i3d:cubes), in the ring's hole, tag under it
 *   lanes    [{ head, text, icons, marks }]  exactly 2. `text` is the TR bullet: it is split at its own ", "
 *            boundaries into one row per piece, each row led by `icons[i]` (`i3d:<name>`, one per piece).
 *            `marks` are the providers the lane reaches (`img:images/x`): lane 0 all of them, lane 1 the one it is
 *            walled inside (its column is the same as in lane 0).
 *   markTags string[]                         the providers' tags, in lane 0's `marks` order (e.g. AWS, Azure, Google Cloud)
 * Build: press 1 = lane 0, press 2 = lane 1; the lit point lights its lane (card ring; the ring part: lane 0 stands
 * out in its own blue, lane 1 turns orange) and dims the other part. Held frames: both built, nothing lit or moving.
 *
 * First deck: Session 27 Multi-Cloud Deployment (T06).
 */

type Lane = { head: string; text: string; icons: string[]; marks: string[] }
const ic = (v: unknown) => String(v ?? '').replace(/^i3d:/, '') as Ico3DName

export const W = 1110
export const H = 350

/* the ring (the workload) */
const R = 66
const RX = 20 + R // 86
const RY = 161
const HOLE = R * 0.406
const SPLIT = 30 // the two wires leave the ring's rim this far above and below its centre
const RIM_X = RX + Math.sqrt(R * R - SPLIT * SPLIT)
const BUS = 172 // the split's vertical run

/* the lanes */
const LH = 148
const LT = [20, H - 20 - LH] // 20, 182
const TY = LT.map((t) => t + 68) // the lane's track: 88, 250
const CX0 = 196 // the lane card
const CW = 420
const CX1 = CX0 + CW // 616
/* the provider columns (lane 0 holds all; lane 1 the walled one) */
const COL = [735, 880, 1025]
const MK = 44 // mark tile
const SHELF_W = 86
const SHELF_H = 30
const ENC_W = SHELF_W + 40
const ENC = { x: COL[0] - ENC_W / 2, y: LT[1], w: ENC_W, h: LH } // the walled provider
const WALL_X = ENC.x + ENC.w // 798
const LOCK = 36
const STOP_X = COL[2] // the refused path runs under the other providers and ends at a stop in the last column

/* wires (computed once: their flow tokens are module-level keyframes) */
const SPLIT_W: Pt[][] = [
  [[RIM_X, RY - SPLIT], [BUS, RY - SPLIT], [BUS, TY[0]], [CX0, TY[0]]],
  [[RIM_X, RY + SPLIT], [BUS, RY + SPLIT], [BUS, TY[1]], [CX0, TY[1]]],
]
const HOPS: Pt[][] = [
  [[CX1, TY[0]], [COL[0] - MK / 2, TY[0]]],
  [[COL[0] + MK / 2, TY[0]], [COL[1] - MK / 2, TY[0]]],
  [[COL[1] + MK / 2, TY[0]], [COL[2] - MK / 2, TY[0]]],
]
const INTO: Pt[] = [[CX1, TY[1]], [ENC.x, TY[1]]]
const REFUSED: Pt[] = [[WALL_X + LOCK / 2 + 4, TY[1]], [STOP_X - 18, TY[1]]]

const K = keyframes('igss')
const P0 = 3.6
/* lane 0: one crate relayed card → first → second → third provider, then again */
const RELAY = HOPS.map((pts, k) => K.ride(`h${k}`, pts, 0.15 + k * 1.05, 0.95 + k * 1.05, P0, 0.8))
const SPLIT_R = SPLIT_W.map((pts, k) => K.ride(`s${k}`, pts, 0.1, 1.3, 2.8))
const INTO_R = K.ride('in', INTO, 0.2, 1.1, 3.2, 0.8)
const REF_R = K.ride('rf', REFUSED, 1.3, 2.5, 3.2, 0.4)

/* the ring's two parts: donut-swirl-2's two paths (148.64 box), turned a quarter (-90°) so the right part is on top */
const PART_TOP =
  'M148.639 74.3193C148.639 113.956 117.65 146.296 78.6432 148.459C77.4721 148.459 76.3911 148.549 75.22 148.549C62.9686 148.098 53.1494 138.369 53.1494 126.478C53.1494 122.965 53.3296 123.235 53.6899 121.704C53.6899 121.613 53.6899 121.433 53.78 121.253C56.1222 111.884 64.5901 104.858 74.9498 104.317C75.1299 104.317 75.4002 104.317 75.6704 104.317C75.6704 104.317 75.8506 104.317 75.9407 104.317C91.8856 103.507 104.587 90.2642 104.587 74.1392C104.587 58.0141 91.0748 43.961 74.4092 43.961C74.4092 43.961 72.4274 43.961 71.5266 44.1412C80.625 41.7089 87.4714 34.0518 88.2822 24.7731C88.2822 24.5929 88.2822 24.5029 88.2822 24.3227C88.2822 23.7822 88.2822 23.3318 88.2822 22.8814C88.2822 21.7103 88.2822 20.6293 88.0119 19.5482C87.8318 18.197 87.4714 16.9358 87.021 15.6746C86.9309 15.4044 86.8409 15.1341 86.7508 14.8639C86.6607 14.5936 86.5706 14.3234 86.3904 14.1432C86.3003 13.8729 86.1202 13.6027 86.0301 13.4225C86.0301 13.3324 85.94 13.1523 85.8499 13.0622C82.0664 5.76538 74.3192 0.81076 65.3108 0.81076C65.3108 0.81076 64.8603 0.81076 61.9777 1.08101C65.9414 0.36034 70.0852 0.0900879 74.3192 0.0900879C115.397 0.0900879 148.639 33.3311 148.639 74.4094V74.3193Z'
const PART_BOTTOM =
  'M88.0121 19.6384C87.8319 18.2871 87.4716 17.0259 87.0212 15.7647C86.9311 15.4945 86.841 15.2242 86.7509 14.954C86.6609 14.6837 86.5708 14.4135 86.3906 14.2333C86.1204 13.6928 85.9402 13.2424 85.6699 12.792C85.6699 12.8821 85.76 13.0622 85.8501 13.1523C82.0666 5.8555 74.3194 0.900879 65.3109 0.900879C62.6084 0.900879 61.8877 1.08105 60.8067 1.3513C60.5365 1.3513 60.1762 1.44138 60.1762 1.44138C25.9442 7.92743 0 38.1056 0 74.3194C0 110.533 33.241 148.639 74.3193 148.639C74.6 148.639 74.9499 148.639 75.2202 148.639C62.9688 148.188 53.1496 138.459 53.1496 126.568C53.1496 122.965 53.3298 123.325 53.6901 121.794C53.6901 121.704 53.6901 121.523 53.7802 121.343C56.1224 111.975 64.5903 104.948 74.9499 104.407C74.7698 104.407 74.4995 104.407 74.3193 104.407C57.6538 104.407 44.1412 90.8948 44.1412 74.2293C44.1412 57.5637 53.9604 48.1049 67.2027 44.8619C68.554 44.5016 69.9953 44.3214 71.4367 44.1412C80.5351 41.709 87.3815 34.0518 88.1923 24.7732C88.1923 24.593 88.1923 24.5029 88.1923 24.3227C88.1923 23.7822 88.1923 23.3318 88.1923 22.8814C88.1923 21.7103 88.1923 20.6293 87.922 19.5483L88.0121 19.6384Z'

/** a TR bullet split at its own ", " boundaries, one piece per row, first letter capitalised (letter case only) */
const pieces = (text: string) => text.split(', ').map((s) => s.charAt(0).toUpperCase() + s.slice(1))

function Ring({ lit, label, icon, live }: { lit: number; label: string; icon: Ico3DName; live: boolean }) {
  const instant = useInstant()
  const t = (ms = 420): CSSProperties => ({ transition: instant ? 'none' : `opacity ${ms}ms ${EASE}` })
  return (
    <div style={{ ...box(RX - R, RY - R, 2 * R, 2 * R), zIndex: 3 }}>
      {/* a soft halo breathing behind the ring (an HTML layer: composited) */}
      <span aria-hidden className={live ? loopCls('halo') : undefined} style={{ position: 'absolute', inset: -10, borderRadius: 999, background: `radial-gradient(closest-side, ${colors.brand}2a, ${colors.brand}00)`, ...loopVars(0, 4) }} />
      <svg viewBox="0 0 148.64 148.64" width={2 * R} height={2 * R} style={{ position: 'absolute', inset: 0, overflow: 'visible' }} aria-hidden>
        <defs>
          <linearGradient id="igss-top" x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor="#5C86FF" />
            <stop offset="0.55" stopColor="#2D63FB" />
            <stop offset="1" stopColor="#1A4FD6" />
          </linearGradient>
          <linearGradient id="igss-bot" x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor="#B4C9FE" />
            <stop offset="0.5" stopColor="#8AABFD" />
            <stop offset="1" stopColor="#6A90F0" />
          </linearGradient>
          <linearGradient id="igss-hot" x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor="#FFC9A0" />
            <stop offset="0.5" stopColor="#FF8A3D" />
            <stop offset="1" stopColor="#E8642A" />
          </linearGradient>
        </defs>
        <ellipse cx={74.3} cy={153} rx={52} ry={5} fill="#0B1F4D" opacity={0.12} />
        <g transform="rotate(-90 74.32 74.32)">
          {/* the extruded side, then the lit faces */}
          <path d={PART_TOP} fill="#0D2A8C" transform="translate(-3 0)" style={{ opacity: lit === 1 ? 0.3 : 1, ...t() }} />
          <path d={PART_BOTTOM} fill="#4D72D6" transform="translate(-3 0)" style={{ opacity: lit === 0 ? 0.3 : 1, ...t() }} />
          <path d={PART_TOP} fill="url(#igss-top)" stroke="#FFFFFF" strokeWidth={2.4} style={{ opacity: lit === 1 ? 0.3 : 1, ...t() }} />
          <path d={PART_BOTTOM} fill="url(#igss-bot)" stroke="#FFFFFF" strokeWidth={2.4} style={{ opacity: lit === 0 ? 0.3 : 1, ...t() }} />
          <path d={PART_BOTTOM} fill="url(#igss-hot)" stroke="#FFFFFF" strokeWidth={2.4} style={{ opacity: lit === 1 ? 1 : 0, ...t() }} />
        </g>
        <ellipse cx={46} cy={20} rx={14} ry={5} fill="#FFFFFF" opacity={0.3} transform="rotate(-30 46 20)" />
      </svg>
      {/* the whole, in the ring's hole */}
      <div style={{ ...box(R - HOLE, R - HOLE, 2 * HOLE, 2 * HOLE), display: 'grid', placeItems: 'center' }}>
        <Plinth size={40}><Ico3D name={icon} size={30} loop="bob" /></Plinth>
      </div>
      <span style={{ ...box(-20, 2 * R + 8, 2 * R + 40, 18), ...tag(15) }}>{label}</span>
    </div>
  )
}

/** the pieces a provider holds: their icons on one white plinth bar */
function Shelf({ x, y, icons, on, delay = 0, d = 0 }: { x: number; y: number; icons: Ico3DName[]; on: boolean; delay?: number; d?: number }) {
  return (
    <Show on={on} delay={delay} style={{ ...box(x - SHELF_W / 2, y, SHELF_W, SHELF_H), zIndex: 4 }}>
      <span style={{ position: 'absolute', inset: 0, borderRadius: 10, background: TILE_BG, boxShadow: TILE_RIM, display: 'grid', placeItems: 'center' }}>
        {/* the three icons bob together on their bar: one composited loop per shelf, not three (low-end PCs) */}
        <span className="i3d i3d-bob" style={{ display: 'flex', alignItems: 'center', gap: 5, ['--i3d-d' as string]: `${-d}s` } as CSSProperties}>
          {icons.map((n, i) => <Ico3D key={i} name={n} size={21} loop="none" />)}
        </span>
      </span>
    </Show>
  )
}

/** a provider mark with its tag above it, centred on (x, y) of the tile */
function Provider({ x, y, mark, label, on, delay = 0, lit = false, dim = false }: { x: number; y: number; mark: string; label?: string; on: boolean; delay?: number; lit?: boolean; dim?: boolean }) {
  return (
    <Show on={on} delay={delay} style={{ ...box(x - 60, y - MK / 2 - 22, 120, MK + 22), zIndex: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: on ? (dim ? 0.4 : 1) : 0 }}>
      <span style={{ ...tag(14), height: 16 }}>{label ?? ''}</span>
      <MarkTile src={src(mark)} size={MK} lit={lit} />
    </Show>
  )
}

export function SplitStreams(p: P) {
  const { lit, held, s } = useIg(p)
  const lanes = ((p.lanes ?? []) as Lane[]).slice(0, 2)
  const source = (p.source ?? { label: 'Workload', icon: 'cubes' }) as { label: string; icon: string }
  const markTags = (p.markTags ?? []) as string[]
  const live = !held
  const all = lanes[0]?.marks ?? []
  const walled = lanes[1]?.marks?.[0]
  const wallCol = Math.max(0, all.indexOf(walled ?? ''))

  return (
    <div style={{ position: 'relative', width: W, height: H }}>
      <Ring lit={lit} label={source.label} icon={ic(source.icon)} live={live} />

      {/* the split: one wire from each part of the ring into its lane */}
      {SPLIT_W.map((pts, k) => <Wire key={k} pts={pts} on={s(k + 1)} lit={false} delay={0} />)}
      {live && SPLIT_R.map((c, k) => <Token key={c} cls={c} size={9} on={s(k + 1)} />)}

      {lanes.map((ln, k) => {
        const rows = pieces(ln.text)
        return (
          <Panel key={k} x={CX0} y={LT[k]} w={CW} h={LH} on={s(k + 1)} lit={lit === k} delay={200} radius={18}>
            <span style={{ ...box(20, 20, CW - 40, 24), ...heading(20, colors.brandDark) }}>{ln.head}</span>
            {rows.map((r, i) => (
              <div key={i} style={{ ...box(20, 52 + i * 26, CW - 40, 26), display: 'flex', alignItems: 'center', gap: 10 }}>
                <Plinth size={26}><Ico3D name={ic(ln.icons[i])} size={20} loop="bob" d={k * 0.4 + i * 0.5} /></Plinth>
                <span style={{ fontFamily: "'DM Sans', system-ui, sans-serif", fontWeight: 500, fontSize: 17, lineHeight: 1.2, color: colors.ink, whiteSpace: 'nowrap' }}>{r}</span>
              </div>
            ))}
          </Panel>
        )
      })}

      {/* lane 0: the open track, every provider holds the pieces */}
      {lanes[0] && (
        <>
          {HOPS.map((pts, k) => <Wire key={k} pts={pts} on={s(1)} delay={420 + k * 130} />)}
          {live && s(1) && RELAY.map((c) => <Token key={c} cls={c} size={12} square />)}
          {all.slice(0, 3).map((m, k) => (
            <div key={m}>
              <Provider x={COL[k]} y={TY[0]} mark={m} label={markTags[k]} on={s(1)} delay={300 + k * 130} />
              <Shelf x={COL[k]} y={TY[0] + MK / 2 + 8} icons={lanes[0].icons.map(ic)} on={s(1)} delay={560 + k * 130} d={k * 0.3} />
            </div>
          ))}
        </>
      )}

      {/* lane 1: into one provider, stopped at its wall */}
      {lanes[1] && (
        <>
          <Show on={s(2)} delay={260} style={{ ...box(ENC.x, ENC.y, ENC.w, ENC.h), zIndex: 2 }}>
            <span style={{ position: 'absolute', inset: 0, borderRadius: 18, background: 'linear-gradient(180deg, #EEF3FF 0%, #DCE7FF 100%)', boxShadow: 'inset 0 0 0 1.5px #B9CEFB' }} />
          </Show>
          <Provider x={COL[wallCol]} y={TY[1]} mark={walled ?? all[0]} label={markTags[wallCol]} on={s(2)} delay={380} />
          <Shelf x={COL[wallCol]} y={TY[1] + MK / 2 + 8} icons={lanes[1].icons.map(ic)} on={s(2)} delay={560} d={0.6} />
          <Wire pts={INTO} on={s(2)} delay={420} />
          {live && s(2) && <Token cls={INTO_R} size={12} square />}
          {/* the wall: a navy bar down the enclosure's right side, the padlock on it */}
          <Show on={s(2)} delay={520} style={{ ...box(WALL_X - 4, ENC.y + 6, 8, ENC.h - 12), zIndex: 5 }}>
            <span style={{ position: 'absolute', inset: 0, borderRadius: 4, background: 'linear-gradient(90deg, #1D3563 0%, #2A4A86 50%, #122447 100%)', boxShadow: '0 6px 12px -6px rgba(11,31,77,0.6)' }} />
          </Show>
          <Show on={s(2)} delay={640} style={{ ...box(WALL_X - LOCK / 2, TY[1] - LOCK / 2, LOCK, LOCK), zIndex: 6 }}>
            <Plinth size={LOCK}><Ico3D name="lock" size={26} loop="swing" t={3.2} /></Plinth>
          </Show>
          {/* the refused path past the wall, dashed, ending at a stop */}
          <Wire pts={REFUSED} on={s(2)} dash="6 6" head={0} color={colors.brandDark} delay={760} />
          <Show on={s(2)} delay={860} style={{ ...box(STOP_X - 16, TY[1] - 16, 32, 32), zIndex: 5, display: 'grid', placeItems: 'center' }}>
            <Ico3D name="stop" size={30} loop="pulse" />
          </Show>
          {live && s(2) && <Token cls={REF_R} size={9} tone={colors.brandDark} />}
        </>
      )}
    </div>
  )
}

export const css = K.css()
