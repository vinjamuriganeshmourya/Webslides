import { colors } from '@/design/tokens'
import { Ico3D, type Ico3DName } from '../icons3d'
import { Panel, Plinth, Show, Token, Wire, heading, keyframes, type Pt } from '../figkit'
import { Node, box, useIg, type P } from './common'

/**
 * ig-twin-env · TWO-WAY COMPARISON. Two identical environments side by side (the live one fed by user traffic, the
 * other holding the new release), joined by a switch medallion with a dotted switch arrow under it.
 * First deck: Session 26 (T07, T07-B: blue-green deployment). Canvas 566 x 380.
 *
 * Props (all words are the slide's):
 *   envs      [{ label, tone }, { label, tone }]  tone 'blue' | 'green' | 'brand' (rim colour), default Blue / Green
 *   users     { icon, label }  the traffic source (default users / Users)
 *   servers   identical servers per environment (default 3)
 *   release   { icon, label }  in the second env (feature `green`)       default package / Release
 *   live      { icon, label }  in the first env (feature `blue`)         default heartbeat / Live
 *   tested    { icon, label }  in the second env (feature `tested`)      default checklist / Tested
 *   rollback  { icon, label }  in the first env (feature `rollback`)     default target / Rollback
 *   items     this frame's presses (feature ids), the lit point lights items[lit]
 *   base      features built when the frame opens (a split frame's B half)
 * Features: blue (traffic into env 1 + its live tile), green (the release in env 2), tested (env 2's checklist),
 *           rollback (env 1 kept as the rollback target, a dashed return arrow from env 2).
 * Loop: traffic rides into the live env, the medallion breathes; held frames: all built, nothing lit.
 */

const W = 566
const PY = 120
const PH = 240
const PW = 233
const LX = 20
const RX = W - 20 - PW // 313
const MX = W / 2
const MY = 196
const UY = 40
const SY = 204 // server row centre
const NY = 292 // bottom row centre
const TONE: Record<string, string> = { blue: colors.brand, green: '#16A34A', brand: colors.brand }
const K = keyframes('igte')
const lc = LX + PW / 2
const rc = RX + PW / 2
const TRAFFIC: Pt[] = [[MX - 24, UY], [lc, UY], [lc, PY]]
const RIDES = [K.ride('t0', TRAFFIC, 0.1, 1.3, 2.4), K.ride('t1', TRAFFIC, 1.3, 2.5, 2.4)]
const LOOP = `
@keyframes igte-breathe { 0%, 100% { transform: scale(1); opacity: 0.85 } 50% { transform: scale(1.08); opacity: 1 } }
.igte-breathe { animation: igte-breathe 3.2s cubic-bezier(0.45,0,0.55,1) infinite }
@keyframes igte-tick { 0%, 100% { opacity: 0.25; transform: scale(0.8) } 30%, 70% { opacity: 1; transform: scale(1) } }
.igte-tick { animation: igte-tick 2.4s cubic-bezier(0.45,0,0.55,1) infinite }
.cc-still .igte, .deck-thumb .igte { animation: none !important }
@media (prefers-reduced-motion: reduce) { .igte { animation: none !important } }
`

type Feature = 'blue' | 'green' | 'tested' | 'rollback'
type It = { icon?: Ico3DName; label?: string }

export function TwinEnv(p: P) {
  const { step, lit, held } = useIg(p)
  const items = (p.items as Feature[]) ?? []
  const base = (p.base as Feature[]) ?? []
  const has = (f: Feature) => base.includes(f) || items.slice(0, step).includes(f)
  const hot: Feature | undefined = lit >= 0 ? items[lit] : undefined
  const envs = (p.envs as { label: string; tone?: string }[]) ?? [{ label: 'Blue', tone: 'blue' }, { label: 'Green', tone: 'green' }]
  const it = (k: string, icon: Ico3DName, label: string): Required<It> => (((o: It) => ({ icon: (o.icon ? String(o.icon).replace(/^i3d:/, '') : icon) as Ico3DName, label: o.label ?? label }))((p[k] as It) ?? {})) as Required<It>
  const users = it('users', 'users', 'Users')
  const release = it('release', 'package', 'Release')
  const live = it('live', 'heartbeat', 'Live')
  const tested = it('tested', 'checklist', 'Tested')
  const rollback = it('rollback', 'target', 'Rollback')
  const n = Math.min(3, Number(p.servers ?? 3))
  const sx = (c: number) => Array.from({ length: n }, (_, i) => c + (i - (n - 1) / 2) * 62)

  const env = (k: 0 | 1) => {
    const x = k === 0 ? LX : RX
    const c = k === 0 ? lc : rc
    const tone = TONE[envs[k].tone ?? (k === 0 ? 'blue' : 'green')]
    const isLit = k === 0 ? hot === 'blue' : hot === 'green'
    return (
      <Panel x={x} y={PY} w={PW} h={PH} lit={isLit} edge={tone} radius={20}>
        <span style={{ ...box(0, 20, PW, 22), ...heading(18, tone), textAlign: 'center' }}>{envs[k].label}</span>
        {sx(c - x).map((cx, i) => (
          <div key={i} style={{ ...box(cx - 23, SY - PY - 23, 46, 46), display: 'grid', placeItems: 'center' }}>
            <Plinth size={46}><Ico3D name="server" size={33} loop="bob" d={i * 0.4 + k * 0.2} /></Plinth>
          </div>
        ))}
      </Panel>
    )
  }

  return (
    <div style={{ position: 'relative', width: W, height: 380 }}>
      <style>{LOOP + K.css()}</style>
      {env(0)}
      {env(1)}
      {/* users and their traffic into the live environment (feature blue) */}
      <Node x={MX} y={UY} icon={users.icon} label={users.label} size={48} w={90} tagSize={13} />
      <Wire pts={TRAFFIC} head={10} on={has('blue')} lit={hot === 'blue'} />
      {has('blue') && RIDES.map((c) => <Token key={c} cls={c} />)}
      <Node x={lc - 50} y={NY} icon={live.icon} label={live.label} size={46} w={90} tagSize={13} on={has('blue')} lit={hot === 'blue'} loop="beat" z={5} />
      {/* the release, loaded in the idle environment (feature green) */}
      <Node x={rc - 50} y={NY} icon={release.icon} label={release.label} size={46} w={90} tagSize={13} on={has('green')} lit={hot === 'green'} z={5} />
      {/* tested on the idle environment first (feature tested) */}
      <Node x={rc + 50} y={NY} icon={tested.icon} label={tested.label} size={46} w={90} tagSize={13} on={has('tested')} lit={hot === 'tested'} z={5}>
        {has('tested') && !held && (
          <span aria-hidden className="igte igte-tick" style={{ position: 'absolute', right: -9, top: -9, width: 20, height: 20, borderRadius: 99, background: '#16A34A', color: '#FFFFFF', display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 800, boxShadow: '0 0 0 3px #FFFFFF' }}>✓</span>
        )}
      </Node>
      {/* the live environment kept as the rollback target (feature rollback) */}
      <Node x={lc + 50} y={NY} icon={rollback.icon} label={rollback.label} size={46} w={90} tagSize={13} on={has('rollback')} lit={hot === 'rollback'} loop="pulse" z={5} />
      {/* the switch medallion between them, a dotted switch arrow under it, the dashed way back */}
      <Show on style={{ ...box(MX - 23, MY - 23, 46, 46), zIndex: 6 }}>
        <span aria-hidden className={held ? undefined : 'igte igte-breathe'} style={{ position: 'absolute', inset: -6, borderRadius: 99, background: `radial-gradient(closest-side, ${colors.brand}38, ${colors.brand}00)` }} />
        <span style={{ position: 'absolute', inset: 0, borderRadius: 99, background: 'linear-gradient(180deg, #FFFFFF 0%, #EEF3FF 100%)', boxShadow: 'inset 0 0 0 1.5px #D3DEF6, 0 10px 20px -12px rgba(31,64,140,0.5)', display: 'grid', placeItems: 'center' }}>
          <Ico3D name="toggle" size={30} loop="pulse" t={3.2} />
        </span>
      </Show>
      <Wire pts={[[LX + PW, MY + 46], [RX, MY + 46]]} head={9} width={2.2} dash="2 6" />
      <Wire pts={[[RX, MY + 70], [LX + PW, MY + 70]]} head={9} width={2.2} dash="6 5" on={has('rollback')} lit={hot === 'rollback'} color={colors.brand} />
    </div>
  )
}

export const css = ''
