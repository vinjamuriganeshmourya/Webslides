"""Builds the infographic shape library from the user's reference SVGs.

    python3 -I make.py        (run from this folder or anywhere: paths are relative to this file)

reference/  the six SVGs exactly as supplied (user, 2026-12-04, from a Figma "Python Full Stack
            Project - Thumbnail" frame). Never edited: they are the evidence.
brand/      the same six, recoloured onto the NxtWave blue ramp below. Geometry untouched.
drafts/     new textless shapes drawn in the same language (rounded solids, white gaps, a light-to-dark
            ramp, near-white circles to hold a number or icon), generated here.

Palette (deck-engine/src/design/tokens.ts and the infographics skill: a sequence uses tints of the
blue, never a rainbow; orange #FF8A3D only for the one lit part, added on a slide, not baked in here).
"""
from __future__ import annotations

import math
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent

# light -> dark, the five steps every sequence uses
RAMP = ['#8AABFD', '#4C7AFD', '#2D63FB', '#0146C7', '#00254B']
# the darker fold of each step (a tab's turned-over corner, a badge rim)
FOLD = ['#6A90F0', '#335FE0', '#1A4FD6', '#013A9E', '#001A36']
SURFACE = '#F5F8FF'   # the near-white circle that holds a number
SURFACE2 = '#E8F0FF'  # an empty track
LINE = '#CFDCF5'      # a rail or connector

# every colour in the references, by family: sky, periwinkle, royal, indigo, violet (their 1..5)
RECOLOUR = {
    # sky -> step 1
    '#07A3FA': RAMP[0], '#04A2FC': RAMP[0], '#04A1FA': RAMP[0], '#03A5F8': RAMP[0],
    '#03A1FB': RAMP[0], '#01A0FC': RAMP[0], '#0099FC': '#82A4FC',
    '#0583D7': FOLD[0],
    # periwinkle -> step 2
    '#5368F9': RAMP[1], '#546AFB': RAMP[1], '#5269FA': RAMP[1], '#516BFA': RAMP[1],
    '#4558D3': FOLD[1],
    # royal -> step 3 (brand)
    '#2045F3': RAMP[2], '#1D46F3': RAMP[2], '#1D44F3': RAMP[2], '#1C47F5': RAMP[2],
    '#1C45F2': RAMP[2], '#1C44F3': RAMP[2], '#1B45F2': RAMP[2],
    '#1836C4': FOLD[2],
    # indigo -> step 4 (brandDark)
    '#4438C8': RAMP[3], '#4438CA': RAMP[3], '#423AC4': RAMP[3],
    '#32299A': FOLD[3],
    # violet -> step 5 (brandDeep)
    '#7111B9': RAMP[4], '#6E12B9': RAMP[4], '#6E12B7': RAMP[4],
    # the mint-white number circle -> surface
    '#F4FDF8': SURFACE,
}
KEEP = {'#D9D9D9', '#FFFFFF', 'WHITE'}  # clip-path masks and hidden slivers, not visible paint


def recolour() -> None:
    for src in sorted((HERE / 'reference').glob('*.svg')):
        text = src.read_text()

        def swap(m: re.Match) -> str:
            hexv = m.group(0).upper()
            if hexv in RECOLOUR:
                return RECOLOUR[hexv]
            if hexv in KEEP:
                return m.group(0)
            raise SystemExit(f'{src.name}: no brand colour for {hexv}; add it to RECOLOUR')

        out = re.sub(r'#[0-9A-Fa-f]{6}\b', swap, text)
        (HERE / 'brand' / src.name).write_text(out)


# ---------------------------------------------------------------- drafts

def svg(w: float, h: float, body: list[str]) -> str:
    return (f'<svg width="{w:g}" height="{h:g}" viewBox="0 0 {w:g} {h:g}" fill="none" '
            f'xmlns="http://www.w3.org/2000/svg">\n' + '\n'.join(body) + '\n</svg>\n')


def f(v: float) -> str:
    return f'{v:.2f}'.rstrip('0').rstrip('.')


def poly(pts: list[tuple[float, float]], fill: str, r: float = 4) -> str:
    """A polygon with its corners rounded by a same-colour stroke of width 2r (grows the shape by r)."""
    d = 'M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in pts) + ' Z'
    return (f'<path d="{d}" fill="{fill}" stroke="{fill}" stroke-width="{f(2 * r)}" '
            f'stroke-linejoin="round"/>')


def circle(cx: float, cy: float, r: float, fill: str, extra: str = '') -> str:
    return f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" fill="{fill}"{extra}/>'


def rect(x: float, y: float, w: float, h: float, rx: float, fill: str) -> str:
    return f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx="{f(rx)}" fill="{fill}"/>'


def chevron_steps_5() -> str:
    w, h, d, gap, x, y = 62, 56, 16, 16, 8, 12
    body = []
    for i in range(5):
        x0 = x + i * (w + gap)
        pts = [(x0, y), (x0 + w, y), (x0 + w + d, y + h / 2), (x0 + w, y + h), (x0, y + h)]
        if i:
            pts.append((x0 + d, y + h / 2))
        body.append(poly(pts, RAMP[i]))
    return svg(x + 4 * (w + gap) + w + d + 8, 80, body)


def stair_bars_5() -> str:
    body, bw, gap, base = [], 44, 14, 172
    for i in range(5):
        hgt = 70 + 20 * i
        x0 = 8 + i * (bw + gap)
        body.append(rect(x0, base - hgt, bw, hgt, bw / 2, RAMP[i]))
        body.append(circle(x0 + bw / 2, base - hgt + bw / 2, 15, SURFACE))
    return svg(8 + 5 * bw + 4 * gap + 8, 180, body)


def ring_segments_4() -> str:
    cx = cy = 80
    r, sw, gap = 58, 26, 6
    body = []
    for i in range(4):
        a0 = math.radians(-90 + i * 90 + gap / 2)
        a1 = math.radians(-90 + (i + 1) * 90 - gap / 2)
        p0 = (cx + r * math.cos(a0), cy + r * math.sin(a0))
        p1 = (cx + r * math.cos(a1), cy + r * math.sin(a1))
        body.append(f'<path d="M{f(p0[0])} {f(p0[1])} A{r} {r} 0 0 1 {f(p1[0])} {f(p1[1])}" '
                    f'stroke="{RAMP[i + (1 if i == 3 else 0)]}" stroke-width="{sw}"/>')
    body.append(circle(cx, cy, 34, SURFACE))
    return svg(160, 160, body)


def hexagon(cx: float, cy: float, R: float) -> list[tuple[float, float]]:
    return [(cx + R * math.cos(math.radians(-90 + 60 * k)), cy + R * math.sin(math.radians(-90 + 60 * k)))
            for k in range(6)]


def honeycomb_7() -> str:
    cx, cy, R, pitch = 100, 90, 30, 62
    tones = ['#8AABFD', '#4C7AFD', '#2D63FB', '#1A4FD6', '#0146C7', '#013A9E']
    body = [poly(hexagon(cx, cy, R), RAMP[4], 3)]
    for k in range(6):
        a = math.radians(60 * k)
        body.append(poly(hexagon(cx + pitch * math.cos(a), cy + pitch * math.sin(a), R), tones[k], 3))
    return svg(200, 180, body)


def pyramid_layers_4() -> str:
    top, base, hw, gap = 10, 182, 104, 13
    band = (base - top - 3 * gap) / 4
    cx = 110
    half = lambda y: hw * (y - top) / (base - top)  # noqa: E731
    body = []
    for i in range(4):
        y0 = top + i * (band + gap)
        y1 = y0 + band
        if i == 0:
            pts = [(cx, y0), (cx + half(y1), y1), (cx - half(y1), y1)]
        else:
            pts = [(cx - half(y0), y0), (cx + half(y0), y0), (cx + half(y1), y1), (cx - half(y1), y1)]
        body.append(poly(pts, RAMP[i], 3))
    return svg(220, 190, body)


def funnel_4() -> str:
    top, bottom, cx, gap = 8, 186, 110, 14
    band = (bottom - top - 3 * gap) / 4
    width = lambda y: 204 - (y - top) * (204 - 48) / (bottom - top)  # noqa: E731
    body = []
    for i in range(4):
        y0 = top + i * (band + gap)
        y1 = y0 + band
        pts = [(cx - width(y0) / 2, y0), (cx + width(y0) / 2, y0), (cx + width(y1) / 2, y1), (cx - width(y1) / 2, y1)]
        body.append(poly(pts, RAMP[i], 4))
    return svg(220, 196, body)


def pin(x: float, tip: float, up: bool, fill: str) -> list[str]:
    r, d = 22, 34
    s = -1 if up else 1                     # head above the tip (up) or below it
    cy = tip + s * d
    phi = math.acos(r / d)
    lx, rx_ = x - r * math.sin(phi), x + r * math.sin(phi)
    ty = cy - s * r * math.cos(phi)
    sweep = 1 if up else 0
    path = (f'<path d="M{f(x)} {f(tip)} L{f(lx)} {f(ty)} A{r} {r} 0 1 {sweep} {f(rx_)} {f(ty)} Z" '
            f'fill="{fill}"/>')
    return [path, circle(x, cy, 12, SURFACE)]


def pin_timeline_5() -> str:
    body = [rect(10, 72, 340, 6, 3, LINE)]
    for i, x in enumerate([40, 110, 180, 250, 320]):
        up = i % 2 == 0
        body += pin(x, 71 if up else 79, up, RAMP[i])
        body.append(circle(x, 75, 4.5, RAMP[i], f' stroke="{SURFACE}" stroke-width="2"'))
    return svg(360, 150, body)


def venn_3() -> str:
    r = 56
    body = [circle(70, 70, r, RAMP[0], ' fill-opacity="0.82"'),
            circle(130, 70, r, RAMP[2], ' fill-opacity="0.82"'),
            circle(100, 122, r, RAMP[4], ' fill-opacity="0.82"')]
    return svg(200, 186, body)


def hub_spokes_6() -> str:
    cx = cy = 110
    body, sats = [], []
    tones = ['#8AABFD', '#4C7AFD', '#2D63FB', '#1A4FD6', '#0146C7', '#013A9E']
    for k in range(6):
        a = math.radians(-90 + 60 * k)
        sx, sy = cx + 78 * math.cos(a), cy + 78 * math.sin(a)
        p0 = (cx + 40 * math.cos(a), cy + 40 * math.sin(a))
        p1 = (cx + 54 * math.cos(a), cy + 54 * math.sin(a))
        body.append(f'<path d="M{f(p0[0])} {f(p0[1])} L{f(p1[0])} {f(p1[1])}" stroke="{LINE}" '
                    f'stroke-width="6" stroke-linecap="round"/>')
        sats += [circle(sx, sy, 20, tones[k]), circle(sx, sy, 10, SURFACE)]
    body += sats + [circle(cx, cy, 34, RAMP[4]), circle(cx, cy, 22, SURFACE)]
    return svg(220, 220, body)


def ribbon_list_4() -> str:
    body, h, gap, y0 = [], 40, 14, 8
    for i in range(4):
        y = y0 + i * (h + gap)
        step = i + 1                                   # steps 2..5 read darker down the list
        body.append(rect(30, y, 252, h, h / 2, RAMP[step]))
        body.append(circle(30, y + h / 2, 22, FOLD[step]))
        body.append(circle(30, y + h / 2, 14, SURFACE))
    return svg(290, y0 + 4 * h + 3 * gap + 8, body)


def arrow_cycle_3() -> str:
    cx = cy = 100
    r, sw, head = 62, 22, 22
    body = []
    for i, tone in enumerate([RAMP[0], RAMP[2], RAMP[4]]):
        a0 = math.radians(-90 + 120 * i + 8)
        a1 = math.radians(-90 + 120 * i + 120 - 30)
        p0 = (cx + r * math.cos(a0), cy + r * math.sin(a0))
        p1 = (cx + r * math.cos(a1), cy + r * math.sin(a1))
        body.append(f'<path d="M{f(p0[0])} {f(p0[1])} A{r} {r} 0 0 1 {f(p1[0])} {f(p1[1])}" '
                    f'stroke="{tone}" stroke-width="{sw}"/>')
        t = (-math.sin(a1), math.cos(a1))
        n = (math.cos(a1), math.sin(a1))
        tip = (p1[0] + t[0] * head, p1[1] + t[1] * head)
        body.append(poly([(p1[0] + n[0] * head, p1[1] + n[1] * head), tip,
                          (p1[0] - n[0] * head, p1[1] - n[1] * head)], tone, 2.5))
    body.append(circle(cx, cy, 30, SURFACE))
    return svg(200, 200, body)


def progress_tracks_4() -> str:
    body = []
    for i, p in enumerate([0.86, 0.66, 0.48, 0.3]):
        y = 14 + i * 40
        body.append(rect(10, y, 280, 24, 12, SURFACE2))
        body.append(rect(10, y, 280 * p, 24, 12, RAMP[i + 1]))
        body.append(circle(10 + 280 * p - 12, y + 12, 7, SURFACE))
    return svg(300, 170, body)


DRAFTS = {
    'chevron-steps-5': chevron_steps_5,
    'stair-bars-5': stair_bars_5,
    'ring-segments-4': ring_segments_4,
    'honeycomb-7': honeycomb_7,
    'pyramid-layers-4': pyramid_layers_4,
    'funnel-4': funnel_4,
    'pin-timeline-5': pin_timeline_5,
    'venn-3': venn_3,
    'hub-spokes-6': hub_spokes_6,
    'ribbon-list-4': ribbon_list_4,
    'arrow-cycle-3': arrow_cycle_3,
    'progress-tracks-4': progress_tracks_4,
}


if __name__ == '__main__':
    recolour()
    for name, fn in DRAFTS.items():
        (HERE / 'drafts' / f'{name}.svg').write_text(fn())
    print('brand:', len(list((HERE / 'brand').glob('*.svg'))), 'drafts:', len(DRAFTS))
