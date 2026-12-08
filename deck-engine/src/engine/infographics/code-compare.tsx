import { useMemo, type ReactNode } from 'react'
import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Ico3DName } from '../icons3d'
import { EASE, Frame, MarkTile, ORANGE, Panel, Plinth, Show, Token, Wire, body, keyframes, type Pt } from '../figkit'
import { src, useIg, type P } from './common'

/**
 * ig-code-compare · SAME AND DIFFERENT (original). Two code cards side by side, the same HCL skeleton in blue on both,
 * the words that differ set in their own chips (navy; orange only while their callout is the lit point). The slide's
 * callouts stand in a column BETWEEN the cards, each wired left and right to the lines it names, so "`aws` becomes
 * `azurerm`" sits literally between the two versions. A continued frame can add a shared workflow strip under both
 * cards and a wrapper-module lid closing over the top of both (each card stays visible underneath).
 *
 * Canvas: the slide's figure box (`w` x `h`, a full-width `lead` frame: 1110 x figH). Every coordinate below is computed
 * from the code size and the line counts, so the cards, the wires and the column never drift apart.
 *
 * Props (the callout WORDS come from the slide; the code and the layout from the deck's props file):
 *   items     [{ text, icon }]           the callouts, one per press (`code` spans in backticks become code chips)
 *   lights    [group]                    per item what it lights: a line group ('provider', 'resource', ...), 'strip'
 *                                        or 'module'
 *   mark      'img:…'                    the tool's mark on every card's head (e.g. the Terraform logo)
 *   cards     [{ mark, lines }] (2)      `mark` the provider's mark; `lines` [{ t, g }]: `t` one line of real code with the
 *                                        differing tokens written [[like_this]], `g` its group; `{ gap: true }` is a half row
 *   codeSize  13 | 14 | 15               mono size (default 14); rows are 1.38 x that
 *   top       the cards' top (default 20)
 *   calloutH  [h, …]                     each callout's height (they stack down the middle column from `colTop`)
 *   colTop    the column's top (default the cards' top)
 *   calloutY  [y, …]                     optional fixed tops (a callout wired down to the strip sits low, one wired up
 *                                        to the lid sits high, whatever their press order)
 *   stripY    the strip's top (default 16 under the taller card)
 *   strip     { vars: [..], flow: [..] } optional shared strip under both cards (code words, e.g. variable / output,
 *                                        terraform init → plan → apply), with a flow dot along the flow
 *   module    { label, icon }            optional wrapper-module lid over both cards (label in mono, e.g. module "vm")
 *   base      presses of the previous frame (a continued frame: the cards are already there, no entrance stagger)
 * Held frames: everything built, nothing lit, nothing moving.
 *
 * First deck: Session 27 Multi-Cloud Deployment (T08, T08-B).
 */

type Line = { t?: string; g?: string; gap?: boolean }
type Card = { mark?: string; lines: Line[] }
type Item = { text: string; icon?: string }

const ic = (v: unknown) => String(v ?? 'doc').replace(/^i3d:/, '') as Ico3DName
const MONO = "'Fira Code', ui-monospace, monospace"
const PADC = 20 // padding inside a code card
const GAPROW = 8 // a half row between blocks
const GUT = 22 // the gap between a card and the middle column (the wires run in it)
const MARK = 28 // the marks on a card's head
const BLUE = colors.brand
const DEEP = colors.brandDeep
const INK = colors.ink
const SOFT = '#7E95C8' // braces and operators

/* ---------------------------------------------------------------- the code, coloured from the words themselves */

type Tok = { s: string; k: 'kw' | 'str' | 'var' | 'op' | 'diff' | 'com' | 'txt' }

/** one line into tokens: [[x]] is a differing token, the rest coloured by what it is (shared structure) */
function tokens(t: string): Tok[] {
  const out: Tok[] = []
  const parts = t.split(/(\[\[[^\]]+\]\])/g)
  let comment = false
  for (const part of parts) {
    if (!part) continue
    if (part.startsWith('[[')) {
      out.push({ s: part.slice(2, -2), k: 'diff' })
      continue
    }
    if (comment) {
      out.push({ s: part, k: 'com' })
      continue
    }
    const re = /(#.*$)|("[^"]*")|(\bvar\.[A-Za-z_]+)|(\b(?:provider|resource|module|variable|output|source)\b)|([{}=])/g
    let last = 0
    let m: RegExpExecArray | null
    while ((m = re.exec(part))) {
      if (m.index > last) out.push({ s: part.slice(last, m.index), k: 'txt' })
      if (m[1]) {
        out.push({ s: m[1], k: 'com' })
        comment = true
      } else if (m[2]) {
        // a quoted label: the quotes are structure, a [[diff]] inside was already split out above
        out.push({ s: m[2], k: 'str' })
      } else if (m[3]) out.push({ s: m[3], k: 'var' })
      else if (m[4]) out.push({ s: m[4], k: 'kw' })
      else out.push({ s: m[5], k: 'op' })
      last = m.index + m[0].length
    }
    if (last < part.length) out.push({ s: part.slice(last), k: comment ? 'com' : 'txt' })
  }
  return out
}

const plain = (t: string) => t.replace(/\[\[|\]\]/g, '')

function CodeLine({ t, lit, size }: { t: string; lit: boolean; size: number }) {
  const instant = useInstant()
  const tr = instant ? 'none' : `opacity 420ms ${EASE}, color 420ms ${EASE}`
  return (
    <>
      {tokens(t).map((k, i) => {
        if (k.k === 'diff')
          return (
            <span key={i} style={{ position: 'relative', color: lit ? '#FFFFFF' : INK, fontWeight: 600, transition: tr }}>
              {/* two layers switched by opacity (cheap on slow PCs), never an animated background */}
              <span aria-hidden style={{ position: 'absolute', left: -2, right: -2, top: -1, bottom: -1, borderRadius: 4, background: '#E3ECFF', boxShadow: 'inset 0 0 0 1px #CFDCF5', zIndex: -1 }} />
              <span aria-hidden style={{ position: 'absolute', left: -2, right: -2, top: -1, bottom: -1, borderRadius: 4, background: ORANGE, opacity: lit ? 1 : 0, transition: tr, zIndex: -1 }} />
              {k.s}
            </span>
          )
        const color = k.k === 'kw' ? BLUE : k.k === 'str' ? BLUE : k.k === 'var' ? DEEP : k.k === 'op' ? SOFT : k.k === 'com' ? '#6B7FA8' : INK
        return (
          <span key={i} style={{ color, fontWeight: k.k === 'kw' ? 600 : 500 }}>
            {k.s}
          </span>
        )
      })}
      {/* keeps an empty line one row tall */}
      {size > 0 && '\u200b'}
    </>
  )
}

/* ---------------------------------------------------------------- the callout words (code spans as chips) */

/** like the engine's Rich, but a long identifier may wrap after an underscore (a narrow column, Session 27 T08) */
function Words({ text }: { text: string }): ReactNode {
  return text.split(/(`[^`]+`)/g).map((p, i) =>
    p.startsWith('`') && p.endsWith('`') ? (
      <code key={i} style={{ fontFamily: MONO, fontVariantLigatures: 'none', fontSize: '0.9em', background: '#EEF3FF', color: '#1D3FD6', borderRadius: 6, padding: '1px 5px', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>
        {p
          .slice(1, -1)
          .split(/(?<=_)/)
          .map((s, j, a) => (
            <span key={j}>
              {s}
              {j < a.length - 1 && <wbr />}
            </span>
          ))}
      </code>
    ) : (
      <span key={i}>{p}</span>
    ),
  )
}

/* ---------------------------------------------------------------- the figure */

const LOOP = `
@keyframes igcc-lid { 0%, 100% { transform: translateY(0) } 50% { transform: translateY(-2px) } }
.igcc-lid { animation: igcc-lid 3.2s cubic-bezier(0.45,0,0.55,1) infinite }
.cc-still .igcc, .deck-thumb .igcc { animation: none !important }
@media (prefers-reduced-motion: reduce) { .igcc { animation: none !important } }
`

export function CodeCompare(p: P) {
  const { lit, held, s } = useIg(p)
  const instant = useInstant()
  const W = Number(p.w ?? 1110)
  const H = Number(p.h ?? 400)
  const items = (p.items ?? []) as Item[]
  const lights = (p.lights ?? []) as string[]
  const cards = ((p.cards ?? []) as Card[]).slice(0, 2)
  const base = Number(p.base ?? 0)
  const cs = Number(p.codeSize ?? 14)
  const lh = Math.round(cs * 1.38)
  const chw = cs * 0.6 // Fira Code advance
  const top = Number(p.top ?? 20)
  const strip = p.strip as { vars?: string[]; flow?: string[] } | undefined
  const mod = p.module as { label: string; icon?: string } | undefined
  const hot = lit >= 0 ? lights[lit] : undefined
  const variant = String(p.variant ?? 'x').replace(/[^A-Za-z0-9]/g, '')

  /* card geometry from the code itself */
  const geo = cards.map((c) => {
    const chars = Math.max(...c.lines.map((l) => plain(l.t ?? '').length))
    const w = Math.ceil(chars * chw) + 2 * PADC
    let y = PADC
    const rows = c.lines.map((l) => {
      const r = { y, h: l.gap ? GAPROW : lh }
      y += r.h
      return r
    })
    return { w, h: y + PADC, rows }
  })
  const x0 = 20
  const x1 = W - 20 - (geo[1]?.w ?? 0)
  const cardX = [x0, x1]
  const colL = x0 + (geo[0]?.w ?? 0) + GUT
  const colR = x1 - GUT
  const colW = colR - colL
  const calloutH = (p.calloutH ?? []) as number[]
  const colTop = Number(p.colTop ?? top)
  const cy: number[] = []
  {
    let y = colTop
    const at = (p.calloutY ?? []) as number[]
    items.forEach((_, k) => {
      cy.push(at[k] ?? y)
      y = (at[k] ?? y) + (calloutH[k] ?? 100) + 14
    })
  }

  /** the rows of a card in a group: their vertical span in frame coordinates */
  const span = (k: number, g: string) => {
    const idx = cards[k].lines.map((l, i) => (l.g === g && !l.gap ? i : -1)).filter((i) => i >= 0)
    if (!idx.length) return undefined
    const r = geo[k].rows
    return [top + r[idx[0]].y, top + r[idx[idx.length - 1]].y + r[idx[idx.length - 1]].h] as [number, number]
  }

  /* strip and lid geometry */
  const cardsBottom = Math.max(...geo.map((g) => top + g.h))
  const SH = 64
  const stripY = Number(p.stripY ?? cardsBottom + 16)
  const lidY = 20
  const LH = 30

  /* every wire, and its flow dot (keyframes per slide, so they match the computed geometry) */
  const { wires, css } = useMemo(() => {
    const K = keyframes(`igcc${variant}`)
    const ws: { pts: Pt[]; item: number; ride: string; on: (st: number) => boolean }[] = []
    items.forEach((_, k) => {
      const g = lights[k]
      const ct = cy[k]
      const ch = calloutH[k] ?? 100
      const inside = (y: number) => Math.max(ct + 20, Math.min(ct + ch - 20, y))
      if (g === 'strip' && strip) {
        const pts: Pt[] = [[colL + colW / 2, ct + ch], [colL + colW / 2, stripY]]
        ws.push({ pts, item: k, ride: K.ride(`s${k}`, pts, 0.2, 1.0, 2.6), on: () => true })
      } else if (g === 'module' && mod) {
        const pts: Pt[] = [[colL + colW / 2, ct], [colL + colW / 2, lidY + LH]]
        ws.push({ pts, item: k, ride: K.ride(`m${k}`, pts, 0.2, 1.0, 2.6), on: () => true })
      } else {
        ;[0, 1].forEach((c) => {
          const sp = span(c, g)
          if (!sp) return
          const ty0 = (sp[0] + sp[1]) / 2
          /* straight when the callout and the named lines share a height, else one elbow in the gap */
          const lo = Math.max(sp[0] + 4, ct + 14)
          const hi = Math.min(sp[1] - 4, ct + ch - 14)
          const ty = lo <= hi ? Math.max(lo, Math.min(hi, ty0)) : ty0
          const fy = lo <= hi ? ty : inside(ty)
          const edge = c === 0 ? cardX[0] + geo[0].w : cardX[1]
          const from = c === 0 ? colL : colR
          const mid = (from + edge) / 2
          const pts: Pt[] = Math.abs(fy - ty) < 1 ? [[from, fy], [edge, ty]] : [[from, fy], [mid, fy], [mid, ty], [edge, ty]]
          ws.push({ pts, item: k, ride: K.ride(`c${k}${c}`, pts, 0.15 + c * 0.2, 0.95 + c * 0.2, 2.6), on: () => true })
        })
      }
    })
    return { wires: ws, css: K.css() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant, W, H, cs, top, colTop, JSON.stringify(calloutH), items.length, JSON.stringify(lights), !!strip, !!mod])
  const legs = useMemo(() => {
    const out: { strip: { pts: Pt[]; ride: string }[]; module: { pts: Pt[]; ride: string }[] } = { strip: [], module: [] }
    const K = keyframes(`igccl${variant}`)
    if (strip)
      geo.forEach((g, c) => {
        const x = cardX[c] + g.w / 2
        const pts: Pt[] = [[x, stripY], [x, top + g.h]]
        out.strip.push({ pts, ride: K.ride(`s${c}`, pts, 0.3 + c * 0.3, 1.1 + c * 0.3, 2.8) })
      })
    if (mod)
      geo.forEach((g, c) => {
        const x = cardX[c] + g.w / 2
        const pts: Pt[] = [[x, lidY + LH], [x, top]]
        out.module.push({ pts, ride: K.ride(`m${c}`, pts, 0.2 + c * 0.3, 0.9 + c * 0.3, 2.6) })
      })
    return { ...out, css: K.css() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant, W, cs, top, !!strip, !!mod, stripY])

  /* the strip's flow: init → plan → apply */
  const flow = strip?.flow ?? []
  const vars = strip?.vars ?? []
  const chipW = (t: string) => Math.ceil(t.length * 15 * 0.6) + 28
  const flowGap = 46
  const varGap = 14
  const flowWidth = flow.reduce((a, t) => a + chipW(t), 0) + flowGap * Math.max(0, flow.length - 1)
  const varWidth = vars.reduce((a, t) => a + chipW(t), 0) + varGap * Math.max(0, vars.length - 1)
  const DIV = 56
  const stripInner = varWidth + (vars.length && flow.length ? DIV : 0) + flowWidth
  const sx0 = Math.round((W - stripInner) / 2)
  const chipsAt: { t: string; x: number; w: number; kind: 'var' | 'flow' }[] = []
  {
    let x = sx0
    vars.forEach((t) => {
      chipsAt.push({ t, x, w: chipW(t), kind: 'var' })
      x += chipW(t) + varGap
    })
    if (vars.length && flow.length) x += DIV - varGap
    flow.forEach((t) => {
      chipsAt.push({ t, x, w: chipW(t), kind: 'flow' })
      x += chipW(t) + flowGap
    })
  }
  const flowChips = chipsAt.filter((c) => c.kind === 'flow')
  const scy = stripY + SH / 2
  const flowCss = useMemo(() => {
    const K = keyframes(`igccf${variant}`)
    const pts: Pt[] = flowChips.length ? [[flowChips[0].x + flowChips[0].w / 2, scy], [flowChips[flowChips.length - 1].x + flowChips[flowChips.length - 1].w / 2, scy]] : [[0, 0], [1, 0]]
    const ride = K.ride('f', pts, 0.2, 2.4, 3.2)
    return { ride, css: K.css() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant, sx0, scy, flowChips.length])

  /* this frame's callouts arrive one per press (a continued frame's `base` only says the cards were built before) */
  const itemOn = (k: number) => s(k + 1)
  const stripOn = strip ? lights.indexOf('strip') < 0 || itemOn(lights.indexOf('strip')) : false
  const modOn = mod ? lights.indexOf('module') < 0 || itemOn(lights.indexOf('module')) : false
  const live = !held
  const tool = typeof p.mark === 'string' ? p.mark : undefined

  return (
    <Frame w={W} h={H}>
      <style>{css + legs.css + flowCss.css + LOOP}</style>

      {/* the two code cards: the same skeleton in blue, the differing words in chips */}
      {cards.map((c, k) => {
        const g = geo[k]
        const x = cardX[k]
        return (
          <Panel key={k} x={x} y={top} w={g.w} h={g.h} radius={16} delay={base ? 0 : k * 130}>
            {/* lit rows: a soft band behind the lines the lit callout names */}
            {c.lines.map((l, i) =>
              l.gap || !l.g ? null : (
                <span key={`b${i}`} aria-hidden style={{ position: 'absolute', left: 8, right: 8, top: g.rows[i].y, height: g.rows[i].h, borderRadius: 6, background: '#FFF1E6', opacity: hot === l.g ? 1 : 0, transition: instant ? 'none' : `opacity 420ms ${EASE}` }} />
              ),
            )}
            <div className="font-mono" style={{ position: 'absolute', left: PADC, top: PADC, right: PADC, fontFamily: MONO, fontVariantLigatures: 'none', fontSize: cs, lineHeight: `${lh}px`, whiteSpace: 'pre', isolation: 'isolate' }}>
              {c.lines.map((l, i) => (l.gap ? <div key={i} style={{ height: GAPROW }} /> : <div key={i} style={{ height: lh, position: 'relative' }}><CodeLine t={l.t ?? ''} lit={!!hot && hot === l.g} size={cs} /></div>))}
            </div>
            {/* head: the tool's mark and the provider's mark, top right, clear of the code */}
            <div style={{ position: 'absolute', right: 14, top: 14, display: 'flex', gap: 6 }}>
              {tool && <MarkTile src={src(tool)} size={MARK} scale={0.72} />}
              {c.mark && <MarkTile src={src(c.mark)} size={MARK} scale={0.72} />}
            </div>
          </Panel>
        )
      })}

      {/* the wrapper-module lid, closing over the top of both cards */}
      {mod && (
        <>
          <Show on={modOn} lift={-14} style={{ position: 'absolute', left: 20, top: lidY, width: W - 40, height: LH, zIndex: 3 }}>
            <div className={live ? 'igcc igcc-lid' : undefined} style={{ position: 'absolute', inset: 0, borderRadius: 12, background: 'linear-gradient(180deg, #FFFFFF 0%, #EEF3FF 100%)', boxShadow: hot === 'module' ? `inset 0 0 0 2.5px ${ORANGE}, 0 10px 22px -12px rgba(255,138,61,0.7)` : `inset 0 0 0 2px ${BLUE}, 0 10px 20px -14px rgba(31,64,140,0.5)`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, transition: instant ? 'none' : `box-shadow 420ms ${EASE}` }}>
              <Ico3D name={ic(mod.icon ?? 'layers')} size={24} loop="bob" />
              <span className="font-mono" style={{ fontFamily: MONO, fontVariantLigatures: 'none', fontSize: 15, fontWeight: 600, color: BLUE, whiteSpace: 'pre' }}>
                <CodeLine t={mod.label} lit={false} size={0} />
              </span>
            </div>
          </Show>
          {legs.module.map((l, c) => (
            <Wire key={`lm${c}`} pts={l.pts} on={modOn} lit={hot === 'module'} head={8} width={2.2} delay={300 + c * 130} />
          ))}
          {live && modOn && legs.module.map((l, c) => <Token key={`tlm${c}`} cls={l.ride} size={8} tone={hot === 'module' ? ORANGE : BLUE} />)}
        </>
      )}

      {/* the shared strip under both cards: the same workflow for both clouds */}
      {strip && (
        <>
          {legs.strip.map((l, c) => (
            <Wire key={`ls${c}`} pts={l.pts} on={stripOn} lit={hot === 'strip'} head={8} width={2.2} delay={300 + c * 130} />
          ))}
          {live && stripOn && legs.strip.map((l, c) => <Token key={`tls${c}`} cls={l.ride} size={8} tone={hot === 'strip' ? ORANGE : BLUE} />)}
          <Panel x={20} y={stripY} w={W - 40} h={SH} radius={16} on={stripOn} lit={hot === 'strip'} tint="linear-gradient(180deg, #FFFFFF 0%, #F2F6FF 100%)" />
          {chipsAt.map((c, i) => (
            <Show key={i} on={stripOn} delay={160 + i * 130} style={{ position: 'absolute', left: c.x, top: scy - 15, width: c.w, height: 30, zIndex: 4 }}>
              <span className="font-mono" style={{ display: 'grid', placeItems: 'center', height: 30, borderRadius: 9, fontFamily: MONO, fontVariantLigatures: 'none', fontSize: 15, fontWeight: 600, whiteSpace: 'nowrap', color: c.kind === 'var' ? BLUE : '#FFFFFF', background: c.kind === 'var' ? '#FFFFFF' : `linear-gradient(180deg, ${BLUE} 0%, ${DEEP} 100%)`, boxShadow: c.kind === 'var' ? `inset 0 0 0 1.5px ${BLUE}` : '0 8px 16px -10px rgba(1,70,199,0.8)' }}>
                {c.t}
              </span>
            </Show>
          ))}
          {vars.length > 0 && flow.length > 0 && <Show on={stripOn} style={{ position: 'absolute', left: chipsAt[vars.length - 1].x + chipsAt[vars.length - 1].w + (DIV - 2) / 2, top: scy - 16, width: 2, height: 32, borderRadius: 2, background: '#CFDCF5', zIndex: 4 }}><span /></Show>}
          {/* above the strip's card (an svg wire under a Panel is hidden by its z-index) */}
          <div style={{ position: 'absolute', left: 0, top: 0, zIndex: 4 }}>
            {flowChips.slice(1).map((c, i) => (
              <Wire key={`fa${i}`} pts={[[flowChips[i].x + flowChips[i].w + 6, scy], [c.x - 4, scy]]} on={stripOn} lit={hot === 'strip'} head={8} width={2.4} delay={420 + i * 130} />
            ))}
          </div>
          {/* the dot runs UNDER the chips (its own stacking context below them), visible on the arrows between */}
          {live && stripOn && <div style={{ position: 'absolute', left: 0, top: 0, zIndex: 3 }}><Token cls={flowCss.ride} size={9} tone={hot === 'strip' ? ORANGE : DEEP} /></div>}
        </>
      )}

      {/* the callouts, down the middle, each wired to the lines it names */}
      {items.map((it, k) => {
        const on = itemOn(k)
        const isLit = lit === k
        return (
          <div key={`c${k}`}>
            <Panel x={colL} y={cy[k]} w={colW} h={calloutH[k] ?? 100} on={on} lit={isLit} radius={16} delay={200}>
              <div style={{ position: 'absolute', inset: 20, display: 'flex', alignItems: 'center' }}>
                <div style={{ ...body(17, INK), lineHeight: 1.32, width: '100%' }}>
                  <span style={{ float: 'left', marginRight: 10, marginTop: 1 }}>
                    <Plinth size={32} lit={isLit}>
                      <Ico3D name={ic(it.icon)} size={22} loop="bob" d={k * 0.6} />
                    </Plinth>
                  </span>
                  <Words text={it.text} />
                </div>
              </div>
            </Panel>
            {wires
              .filter((w) => w.item === k)
              .map((w, j) => (
                <div key={j}>
                  <Wire pts={w.pts} on={on} lit={isLit} head={7} width={2.2} delay={420} />
                  {live && on && <Token cls={w.ride} size={7} tone={isLit ? ORANGE : BLUE} />}
                </div>
              ))}
          </div>
        )
      })}
    </Frame>
  )
}

export const css = ''