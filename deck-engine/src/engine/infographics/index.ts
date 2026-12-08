import type { ComponentType } from 'react'
import { ShareMultiples, css as c0 } from './share-multiples'
import { Timeline, css as c1 } from './timeline'
import { BatchWave, css as c2 } from './batch-wave'
import { TwinEnv, css as c3 } from './twin-env'
import { RailSwitch, css as c4 } from './rail-switch'
import { ShareStrips, css as c5 } from './share-strips'
import { Staircase, css as c6 } from './staircase'
import { Switchboard, css as c7 } from './switchboard'
import { Dashboard, css as c8 } from './dashboard'
import { Chain, css as c9 } from './chain'
import { Barriers, css as c10 } from './barriers'
import { Fanout, css as c11 } from './fanout'
import { Conveyor, css as c12 } from './conveyor'
import { Converge, css as cA1 } from './converge'
import { Trident, css as cA2 } from './trident'
import { RegionMap, css as cC1 } from './region-map'
import { SplitStreams, css as cD1 } from './split-streams'
import { Bridges, css as cD2 } from './bridges'
import { ImageFan, css as cE1 } from './image-fan'
import { FanRows, css as cE2 } from './fan-rows'
import { PriceBars, css as cB1 } from './price-bars'
import { Checklist, css as cB2 } from './checklist'
import { CodeCompare, css as cF1 } from './code-compare'
import { Spectrum, css as cF2 } from './spectrum'
import { TwinCloud, css as cG1 } from './twin-cloud'
import { Mirror, css as cG2 } from './mirror'
import { css as cPF } from './point-forms'
import { LaunchLoop, css as cH1 } from './launch-loop'
import { Temple, css as cH2 } from './temple'
import { Hub, css as cH3 } from './hub'

/** The infographic patterns, registered in the engine's KIT (`src/engine/figures.tsx`) under their `ig-` names.
 *  Registry with props and first deck: `.claude/skills/infographics/SKILL.md` §4. */
type Fig = ComponentType<Record<string, unknown>>
export const INFOGRAPHICS: Record<string, Fig> = {
  'ig-share-multiples': ShareMultiples as Fig,
  'ig-timeline': Timeline as Fig,
  'ig-batch-wave': BatchWave as Fig,
  'ig-twin-env': TwinEnv as Fig,
  'ig-rail-switch': RailSwitch as Fig,
  'ig-share-strips': ShareStrips as Fig,
  'ig-staircase': Staircase as Fig,
  'ig-switchboard': Switchboard as Fig,
  'ig-dashboard': Dashboard as Fig,
  'ig-chain': Chain as Fig,
  'ig-barriers': Barriers as Fig,
  'ig-fanout': Fanout as Fig,
  'ig-conveyor': Conveyor as Fig,
  'ig-converge': Converge as Fig,
  'ig-trident': Trident as Fig,
  'ig-region-map': RegionMap as Fig,
  'ig-split-streams': SplitStreams as Fig,
  'ig-bridges': Bridges as Fig,
  'ig-image-fan': ImageFan as Fig,
  'ig-fan-rows': FanRows as Fig,
  'ig-price-bars': PriceBars as Fig,
  'ig-checklist': Checklist as Fig,
  'ig-code-compare': CodeCompare as Fig,
  'ig-spectrum': Spectrum as Fig,
  'ig-twin-cloud': TwinCloud as Fig,
  'ig-mirror': Mirror as Fig,
  'ig-launch-loop': LaunchLoop as Fig,
  'ig-temple': Temple as Fig,
  'ig-hub': Hub as Fig,
}
export const igCss = c0 + c1 + c2 + c3 + c4 + c5 + c6 + c7 + c8 + c9 + c10 + c11 + c12 + cA1 + cA2 + cC1 + cD1 + cD2 + cE1 + cE2 + cB1 + cB2 + cF1 + cF2 + cG1 + cG2 + cPF + cH1 + cH2 + cH3
