import type { CSSProperties, ReactNode } from 'react'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Badge, type Ico3DName, type Loop } from '../icons3d'
import { EASE, MarkTile, Plinth, Show, tag, useHeld, useHot } from '../figkit'

/*
 * INFOGRAPHICS · shared helpers (`.claude/skills/infographics/SKILL.md`, first used by Session 26, 2026-12-02).
 *
 * Every pattern in this folder is a KIT figure: a slide uses it from deck.json as
 *   { "type": "kit", "name": "ig-<pattern>", "props": { "steps": n, ...the items, icons and numbers } }
 * and gets `step`, `steps`, `w`, `h` and (on a `pointsLoop` slide) `litAt` from the engine.
 * The words, numbers and icons are PROPS (the TR's), never typed into the pattern.
 *
 * Design canvas: a points frame with `pointsW` 520 gives the figure 566 x figH (380 by default); `Fit` scales it.
 * Palette and parts: `@/design/tokens` colours, `Ico3D` on `Plinth`, official marks on `MarkTile`, `Panel`, `Wire`
 * from `../figkit`; padding >= 20 (PAD); DOM text only. Loops: CSS transform / opacity on an HTML element or a root
 * <svg> only, never inside an svg; nothing moves on ?still (`useHeld`).
 */

export type P = Record<string, unknown>

/** a session image passed as a prop (`img:images/x.svg`, rewritten by the build into a URL) */
export const src = (s?: unknown) => (typeof s === 'string' ? s.replace(/^img:/, '') : '')

/**
 * The build state of an infographic.
 *  step   presses done (all of them on held frames)
 *  lit    the 0-based lit item: the slide's lit point (`litAt`) when the slide has `pointsLoop`, else the press
 *         being shown, then a walk last → first → …; -1 on held frames (nothing lit, standing corrections 16 and 20)
 *  s(k)   whether press k has happened
 */
/** how long one item stays highlighted (user, 2026-12-02, Session 26: "exactly 2.5s across the entire deck") */
export const HL_MS = 2500

export function useIg(p: P, periodMs = HL_MS) {
  const n = Math.max(1, Number(p.steps ?? 1))
  const raw = Number(p.step ?? 0)
  const held = useHeld()
  const hot = useHot(n, raw, periodMs)
  const litAt = p.litAt === undefined ? undefined : Number(p.litAt)
  const walk = hot >= 0 && raw >= n ? (hot + n - 1) % n : hot
  const lit = held ? -1 : litAt !== undefined ? litAt - 1 : walk
  const step = held ? n : raw
  return { n, step, lit, held, s: (k: number) => step >= k }
}

export const box = (x: number, y: number, w: number, h: number, extra?: CSSProperties): CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, height: h, ...extra })

/** a 3D icon (or an official mark) on its white plinth, centred on (x, y), with an optional one-word tag under it */
export function Node({ x, y, label, icon, mark, size = 52, k = 0.74, on = true, lit = false, loop = 'bob', d = 0, t, badge, w = 120, tagSize = 14, delay = 0, z = 4, dim = false, children }: { x: number; y: number; label?: string; icon?: Ico3DName; mark?: string; size?: number; k?: number; on?: boolean; lit?: boolean; loop?: Loop; d?: number; t?: number; badge?: Badge; w?: number; tagSize?: number; delay?: number; z?: number; dim?: boolean; children?: ReactNode }) {
  const instant = useInstant()
  const tile = mark ? <MarkTile src={src(mark)} size={size} lit={lit} /> : (
    <Plinth size={size} lit={lit}><Ico3D name={icon ?? 'doc'} size={Math.round(size * k)} loop={loop} d={d} t={t} badge={badge} /></Plinth>
  )
  const fade: CSSProperties = { opacity: dim ? 0.42 : 1, transition: instant ? 'none' : `opacity 520ms ${EASE}` }
  return (
    <Show on={on} delay={delay} style={{ position: 'absolute', left: x - w / 2, width: w, top: y - size / 2, zIndex: z, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ position: 'relative', width: size, height: size, display: 'grid', placeItems: 'center' }}>
        <div style={{ display: 'grid', placeItems: 'center', ...fade }}>{tile}</div>
        {children}
      </div>
      {label && <span style={{ ...tag(tagSize), marginTop: 6, ...fade }}>{label}</span>}
    </Show>
  )
}

/** a placeholder while a pattern is being built (never shipped: `check` + the screenshots catch it) */
export function Todo({ name, p }: { name: string; p: P }) {
  return (
    <div style={{ width: 566, height: 380, display: 'grid', placeItems: 'center', border: '2px dashed #CFDCF5', borderRadius: 18, fontFamily: 'DM Sans', color: '#0146C7' }}>
      {name} · {String(p.variant ?? '')} · step {String(p.step ?? 0)}
    </div>
  )
}
