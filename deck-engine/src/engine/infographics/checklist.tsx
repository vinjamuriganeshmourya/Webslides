import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Ico3DName } from '../icons3d'
import { EASE, Frame, MarkTile, ORANGE, Plinth, Show, Token, Wire, body, heading, keyframes, tag } from '../figkit'
import { src, useIg, type P } from './common'

/*
 * ig-checklist · PARALLEL ITEMS (original): a clipboard holding a checklist of criteria, beside the candidates they
 * are weighed against. Each press writes one row (icon, criterion, what it decides) and ticks its box; the ticked
 * rows feed one bus that fans out to the candidate marks, unscored (the TR gives no scores).
 *
 * Canvas 1110 x 340 (a full-width `lead` frame, figW 1110, figH 340 so a two-line lead keeps it above the player
 * bar; the canvas is centred in the figure box). Clipboard x 20..906 (a blue board showing 8 px round the paper, a
 * steel clip at its top), rows of 40 px under a header row, up to five. Candidates column at
 * x 1030 (marks on white tiles, tags under), joined by a bus at x 926 and a fan from a junction at x 956.
 *
 * Props (every word is the slide's):
 *   columns    [string, string]                      the header words over the criterion and the text columns
 *   rows       [{ head, text, icon }] (3-6)           one per press; `icon` an `i3d:` name
 *   providers  [{ label, mark }] (2-4)               the candidates (`img:images/…`)
 * The lit item (the slide's lit point) is the row being explained: its band and its wire turn orange, a flow dot
 * rides from it to the candidates. Held frames: every row written and ticked, nothing lit, nothing moving.
 *
 * First deck: Session 27 Multi-Cloud Deployment (T16).
 */

const W = 1110
const H = 340
const BX = 20
const BR = 906 // board right edge
const BT = 32 // board top (the clip overlaps it)
const BB = H - 20
const RIM = 8 // the board showing round the paper (a clipboard's edge)
const PXL = BX + RIM // paper
const PXR = BR - RIM
const PT = BT + 16
const PB = BB - RIM
const HEAD_Y = PT + 18
const ROW0 = HEAD_Y + 26
const RH = 40
const CB = PXL + 24 // checkbox left
const ICX = CB + 28 + 18 // icon plinth left
const HX = ICX + 34 + 18 // criterion column
const HW = 140
const TX = HX + HW + 16 // text column
const BUS = BR + 20
const JX = BUS + 30
const MC = 1030
const MS = 46
const PITCH = 82
const MAX_ROWS = 5

const rowY = (k: number) => ROW0 + k * RH + RH / 2
const markYs = (n: number, mid: number) => Array.from({ length: n }, (_, j) => mid + (j - (n - 1) / 2) * PITCH)

/* flow dots: from each row along its stub, down the bus to the junction; from the junction to each mark */
const K = keyframes('igck')
const MID_BY_N: Record<number, number> = {}
const ROW_RIDES: Record<number, string[]> = {}
const MARK_RIDES: Record<number, string[]> = {}
for (const n of [3, 4, 5]) {
  const mid = Math.round((rowY(0) + rowY(n - 1)) / 2)
  MID_BY_N[n] = mid
  ROW_RIDES[n] = Array.from({ length: n }, (_, k) => K.ride(`r${n}${k}`, [[BR, rowY(k)], [BUS, rowY(k)], [BUS, mid], [JX, mid]], 0.1, 1.2, 2.6))
}
for (const m of [2, 3, 4]) {
  for (const n of [3, 4, 5]) {
    const mid = MID_BY_N[n]
    MARK_RIDES[n * 10 + m] = markYs(m, mid).map((y, j) => K.ride(`m${n}${m}${j}`, [[JX, mid], [JX, y], [MC - MS / 2 - 2, y]], 1.2 + j * 0.15, 2.1 + j * 0.15, 2.6))
  }
}

type Row = { head: string; text: string; icon: string }
type Prov = { label: string; mark: string }
const ic = (v: unknown) => String(v ?? 'check').replace(/^i3d:/, '') as Ico3DName

export function Checklist(p: P) {
  const { lit, held, step } = useIg(p)
  const instant = useInstant()
  const rows = ((p.rows ?? []) as Row[]).slice(0, MAX_ROWS)
  const provs = ((p.providers ?? []) as Prov[]).slice(0, 4)
  const cols = ((p.columns ?? []) as string[]).slice(0, 2)
  const n = Math.max(3, rows.length)
  const mid = MID_BY_N[n]
  const mys = markYs(provs.length, mid)
  const live = !held
  const done = (k: number) => step >= k + 1
  const anyDone = rows.some((_, k) => done(k))
  const tr = (props: string) => (instant ? 'none' : props.split(',').map((x) => `${x.trim()} 420ms ${EASE}`).join(', '))
  const rowTop = (k: number) => ROW0 + k * RH
  const firstRow = rows.findIndex((_, k) => done(k))
  const lastRow = rows.reduce((a, _, k) => (done(k) ? k : a), -1)

  return (
    <Frame w={W} h={H}>
      {/* ── the clipboard: board, paper, clip ── */}
      <div aria-hidden style={{ position: 'absolute', left: BX, top: BT, width: BR - BX, height: BB - BT, borderRadius: 22, background: 'linear-gradient(180deg, #5F8BFF 0%, #2D63FB 55%, #1F4FE0 100%)', boxShadow: '0 18px 34px -20px rgba(1,70,199,0.75), inset 0 1.5px 0 rgba(255,255,255,0.35)', zIndex: 1 }} />
      <div aria-hidden style={{ position: 'absolute', left: PXL, top: PT, width: PXR - PXL, height: PB - PT, borderRadius: 12, background: 'linear-gradient(180deg, #FFFFFF 0%, #F7FAFF 100%)', boxShadow: '0 6px 14px -10px rgba(1,37,75,0.55)', zIndex: 2 }} />
      <div aria-hidden style={{ position: 'absolute', left: (BX + BR) / 2 - 90, top: 20, width: 180, height: 32, borderRadius: 12, background: 'linear-gradient(180deg, #F5F7FB 0%, #C8D1DF 60%, #95A2B8 100%)', boxShadow: '0 8px 14px -8px rgba(13,42,140,0.6), inset 0 1px 0 #FFFFFF', zIndex: 3 }}>
        <div style={{ position: 'absolute', left: 60, top: 9, width: 60, height: 12, borderRadius: 6, background: 'linear-gradient(180deg, #6C788E 0%, #95A2B8 100%)', boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.35)' }} />
      </div>

      {/* header */}
      <span style={{ position: 'absolute', left: HX, top: HEAD_Y, width: HW, zIndex: 3, ...heading(16, colors.brandDark) }}>{cols[0]}</span>
      <span style={{ position: 'absolute', left: TX, top: HEAD_Y, width: PXR - 20 - TX, zIndex: 3, ...heading(16, colors.brandDark) }}>{cols[1]}</span>
      <div aria-hidden style={{ position: 'absolute', left: PXL + 20, top: ROW0 - 5, width: PXR - PXL - 40, height: 2, borderRadius: 2, background: colors.line, zIndex: 3 }} />

      {/* ── the rows: an empty box from the start; a press writes the row and ticks it ── */}
      {rows.map((r, k) => {
        const y = rowY(k)
        const on = done(k)
        const isLit = lit === k
        return (
          <div key={r.head}>
            {/* the lit band */}
            <div aria-hidden style={{ position: 'absolute', left: PXL + 8, top: rowTop(k) + 2, width: PXR - PXL - 16, height: RH - 4, borderRadius: 12, background: isLit ? 'linear-gradient(90deg, #FFF4EC 0%, #FFFFFF 100%)' : 'transparent', boxShadow: isLit ? `inset 0 0 0 2px ${ORANGE}` : 'none', transition: tr('background, box-shadow'), zIndex: 3 }} />
            {k > 0 && <div aria-hidden style={{ position: 'absolute', left: PXL + 20, top: rowTop(k), width: PXR - PXL - 40, height: 0, borderTop: '1px solid #E3EAF8', zIndex: 3 }} />}
            {/* the box and its tick */}
            <div style={{ position: 'absolute', left: CB, top: y - 14, width: 28, height: 28, borderRadius: 8, background: '#FFFFFF', boxShadow: `inset 0 0 0 2px ${on ? colors.brand : '#B9C6E0'}`, transition: tr('box-shadow'), zIndex: 4, display: 'grid', placeItems: 'center' }}>
              <Show on={on} delay={260} lift={-6}>
                <Ico3D name="check" size={24} loop="pulse" d={k * 0.4} />
              </Show>
            </div>
            <Show on={on} style={{ position: 'absolute', left: ICX, top: y - 17, width: PXR - 20 - ICX, height: 34, zIndex: 4, display: 'flex', alignItems: 'center' }}>
              <Plinth size={34} lit={isLit}><Ico3D name={ic(r.icon)} size={26} loop="bob" d={k * 0.5} /></Plinth>
              <span style={{ position: 'absolute', left: HX - ICX, width: HW, ...heading(19, isLit ? colors.brand : colors.ink), transition: tr('color') }}>{r.head}</span>
              <span style={{ position: 'absolute', left: TX - ICX, width: PXR - 20 - TX, ...body(18), whiteSpace: 'nowrap' }}>{r.text}</span>
            </Show>
            {/* its stub out to the bus */}
            <Wire pts={[[BR, y], [BUS, y]]} on={on} lit={isLit} head={0} width={2.4} />
            {live && isLit && on && <Token cls={ROW_RIDES[n][k]} size={9} tone={ORANGE} />}
          </div>
        )
      })}

      {/* ── the bus, the junction and the fan to the candidates ── */}
      {anyDone && <Wire key={`bus${firstRow}${lastRow}`} pts={[[BUS, Math.min(rowY(firstRow), mid)], [BUS, Math.max(rowY(lastRow), mid)]]} head={0} width={2.4} />}
      <Wire pts={[[BUS, mid], [JX, mid]]} on={anyDone} head={0} width={2.4} />
      <span aria-hidden style={{ position: 'absolute', left: JX - 6, top: mid - 6, width: 12, height: 12, borderRadius: 99, background: colors.brand, boxShadow: '0 0 0 3px #FFFFFF', opacity: anyDone ? 1 : 0, transition: tr('opacity'), zIndex: 3 }} />
      {mys.map((y, j) => <Wire key={j} pts={Math.abs(y - mid) < 1 ? [[JX, mid], [MC - MS / 2 - 2, y]] : [[JX, mid], [JX, y], [MC - MS / 2 - 2, y]]} on={anyDone} head={8} width={2.4} delay={200 + j * 130} />)}
      {live && anyDone && (MARK_RIDES[n * 10 + provs.length] ?? []).map((c, j) => <Token key={j} cls={c} size={8} tone={lit >= 0 ? ORANGE : colors.brand} />)}

      {/* the candidates, unscored */}
      {provs.map((m, j) => (
        <div key={m.label} style={{ position: 'absolute', left: MC - 60, top: mys[j] - MS / 2, width: 120, zIndex: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <MarkTile src={src(m.mark)} size={MS} />
          <span style={tag(15)}>{m.label}</span>
        </div>
      ))}
    </Frame>
  )
}

export const css = K.css()
