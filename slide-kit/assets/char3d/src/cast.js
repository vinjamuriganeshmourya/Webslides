// The cast: three characters on one skeleton and one rig.
//
//   mustard   the mustard-hoodie boy, the first character (approved). Built entirely by the original code:
//             nothing in this file changes him; every path below branches on castName() !== 'mustard'.
//   sporty    the boy in the colour-block puffer jacket and olive cargo joggers
//             (reference: char3d/Sporty 3D Boy Character Render.png)
//   varsity   the boy in the maroon varsity jacket and blue cargo jeans
//             (reference: char3d/Stylized Boy with Side-Swept Hair.png)
//   student   the curly-haired boy in glasses, an open blue zip hoodie over a white tee, slate jeans with
//             rolled cuffs, a backpack (reference: char3d/Tech Student Character Turnaround Sheet.png)
//
// Each reference is a style guide only: sizes, positions and colours are measured on it, nothing is
// traced or copied. Both new references are framed like the first one (1 px = 0.1222 cm). Picture
// rows and columns convert to the model's centimetres as
//   sporty    y = 170.8 - 0.1222 * row          x = (col - 535) * 0.1222
//   varsity   y = 172.55 - 0.1222 * row         x = (col - 536) * 0.1222      (his soles are 14 px lower)
// The varsity boy's neck and face are longer than the others': his chin is 2.7 cm higher, so the
// head and everything on it sits 2.7 cm higher on the same skeleton (headDY).
//
// This file is data only (no imports), so every other module can read it.

let NAME = 'mustard';
export const castName = () => NAME;
export const cast = () => CAST[NAME];
export function setCast(name) {
  if (!CAST[name]) throw new Error(`unknown character "${name}": ${Object.keys(CAST).join(', ')}`);
  NAME = name;
}

/* the first character: only what the picker shows. Everything else of his lives in the original modules. */
const mustard = { label: 'Mustard hoodie', headDY: 0 };

/* ================= sporty: puffer jacket, olive cargo joggers ================= */
const sporty = {
  label: 'Puffer jacket',
  headDY: 0,
  // sampled from the reference, lit surfaces; its darkest colours (the jacket's navy, the rib, the watch) are given a
  // little colour, because no black and no dark grey is a rule of this character set (10th / 50th / 90th percentile by luminance where three are given)
  palette: {
    'skin-hi': '#FED4AB', skin: '#FDC69C', 'skin-shade': '#EDA27C', 'skin-deep': '#C9704C', blush: '#F98A72', lip: '#D06752', 'lip-soft': '#F49E82', mouth: '#8A3438', tongue: '#E27F7A', nail: '#FDDCCB',
    'hair-light': '#6E4B45', hair: '#2E1B18', brow: '#24110C', lash: '#22100C', pupil: '#1A0A05',
    'iris-ring': '#3A1A08', 'iris-deep': '#5A2A0C', iris: '#8C4416', 'iris-mid': '#C26A24', 'iris-light': '#EE9A44', 'eye-white': '#FBF8F5', 'eye-shade': '#C9C2C6',
    navy: '#1E2050', 'navy-deep': '#151740', cream: '#F2E2D1', 'cream-deep': '#D9C2AE', orange: '#FF8C2C', 'orange-deep': '#D75C10', rib: '#252A64',
    hoodie: '#FFF7EE', 'hoodie-deep': '#DCC9B8', cord: '#EADFD0', copper: '#C27A4E',
    olive: '#69572F', 'olive-deep': '#4A3E21', 'olive-light': '#86743F',
    'shoe-white': '#FBF3EE', 'shoe-orange': '#F7802A', 'shoe-navy': '#4A424C', 'shoe-sole': '#F77A22', lace: '#F6EFE8', steel: '#8A92A6',
    strap: '#2B3352', 'watch-face': '#1E2440',            // the watch: near black in the picture, a deep navy here (no black or dark grey: the first character's rule)
  },
  // the face drawing: centimetres, the character's left eye (x > 0); mirrored for the right
  face: {
    uv: { x0: -10.25, y0: 134.4, size: 20.5 }, eyeUv: { x0: -9.5, y0: 143.0, w: 19, h: 9.5 },
    // an almond opening, 4.3 x 3.3 cm, centred 4.95 cm out at 147.4; a heavy upper lash line, a small wing
    top: [[2.7, 147.35], [3.2, 148.3], [3.95, 148.85], [4.9, 149.05], [5.85, 148.95], [6.6, 148.5], [7.05, 147.95], [7.25, 147.45]],
    bot: [[2.55, 147.05], [2.75, 146.45], [3.35, 145.95], [4.2, 145.7], [5.25, 145.72], [6.2, 146.0], [6.85, 146.55], [7.25, 147.15]],
    lash: [[2.6, 147.85], [3.15, 148.95], [3.95, 149.6], [4.9, 149.85], [5.9, 149.74], [6.75, 149.25], [7.5, 148.55], [8.05, 147.9]],
    wing: [0.36, -0.34],
    iris: { x: 4.9, y: 147.35, rx: 1.74, ry: 1.82, r: 1.7 },
    // straight thick brows with a soft arch: square inner end, tapered outer end
    browTop: [[2.2, 151.6], [3.2, 152.2], [4.6, 152.45], [6.0, 152.35], [7.4, 151.9], [8.75, 150.9], [9.2, 150.3]],
    browBot: [[8.65, 150.15], [7.3, 150.7], [6.0, 151.05], [4.6, 151.1], [3.3, 150.9], [2.3, 150.4]],
    browHinge: [5.2, 151.7],
    blush: [5.5, 143.6, 2.4, 1.35, 0.5],
    nose: { y: 143.15, w: 1.6, tip: [0.15, 143.9], nostril: 0.85 },
    // a closed smile: corners 3.2 cm out at 140.85, the line dips to 140.1
    mouth: { w: 3.2, y: 140.85, dip: 140.1, lower: 139.6, open: 1 },
    crease: 1.0, lowerLash: 0.55,
  },
  // the skull: front outline (half width) against height, measured on the picture; the side profile
  // is the first character's, slid to these landmarks (chin, eyes, crown)
  head: {
    chin: 136.95, eye: 147.4, crown: 162.3,
    a: [[136.95, 0.3], [137.25, 2.0], [137.81, 3.5], [138.54, 5.25], [139.27, 6.2], [140.0, 6.8], [140.74, 7.3], [141.47, 7.7], [142.2, 7.95], [143.4, 8.4], [144.8, 8.75], [146.6, 8.95], [149.5, 9.1], [152.5, 9.05], [155.5, 8.65], [158.4, 7.55], [160.4, 5.9], [161.8, 3.5], [162.3, 0.4]],
    nose: { at: [0, 143.35, 9.75], r: [1.05, 0.95, 1.3] },
    ear: { ctr: [10.3, 145.4, -1.2], r: [2.05, 3.45, 0.66], tilt: 13 },
    low: 0.25,
  },
  hair: 'sporty',
  outfit: 'sporty',
  shade: {
    face: { lit: [0.96, 0.84, 0.77], shade: [0.7, 0.47, 0.4] },
    hair: { lit: [1.08, 1.05, 1.02], shade: [0.6, 0.55, 0.52], band: [6.4, 2.2, 0.4] },
  },
};

/* ================= varsity: varsity jacket, baggy blue cargo jeans ================= */
const varsity = {
  label: 'Varsity jacket',
  headDY: 2.7,
  palette: {
    'skin-hi': '#FFC7A6', skin: '#F7B793', 'skin-shade': '#E3977A', 'skin-deep': '#C0664A', blush: '#F28C80', lip: '#D06A5C', 'lip-soft': '#F2A08E', mouth: '#86343C', tongue: '#E07E7A', nail: '#F9D4C4',
    'hair-light': '#6E4B45', hair: '#2F1C19', brow: '#26100D', lash: '#200C0A', pupil: '#180804',
    'iris-ring': '#341406', 'iris-deep': '#52240A', iris: '#86400F', 'iris-mid': '#B8621F', 'iris-light': '#E0913E', 'eye-white': '#FBF8F5', 'eye-shade': '#C9C2C6',
    maroon: '#72001B', 'maroon-deep': '#4A0518', cream: '#FBE9DE', 'cream-deep': '#DCC3B5', snap: '#B8BCC8',
    hoodie: '#FFF8F0', 'hoodie-deep': '#DCC8BA', cord: '#F6ECE2', steel: '#A3A9B6',
    jeans: '#21386C', 'jeans-deep': '#172A52', 'jeans-light': '#3A5896',
    'shoe-white': '#FCF1F2', 'shoe-maroon': '#A81C47', 'shoe-sole': '#FBF4F2', lace: '#FBF3F2',
    strap: '#2B3352', 'watch-face': '#1E2440',            // the watch: near black in the picture, a deep navy here (no black or dark grey: the first character's rule)
  },
  face: {
    uv: { x0: -10.5, y0: 137.0, size: 21.5 }, eyeUv: { x0: -9.5, y0: 146.8, w: 19, h: 9.5 },
    // a rounder opening, 4.6 x 3.4 cm, 4.65 cm out at 151.3; brows very thick and nearly straight
    top: [[2.45, 151.45], [2.95, 152.35], [3.7, 152.85], [4.65, 153.05], [5.6, 152.95], [6.4, 152.55], [6.95, 151.95], [7.1, 151.45]],
    bot: [[2.3, 151.1], [2.5, 150.45], [3.05, 149.95], [3.9, 149.65], [5.0, 149.62], [6.0, 149.9], [6.7, 150.5], [7.1, 151.15]],
    lash: [[2.35, 151.75], [2.9, 152.75], [3.7, 153.3], [4.65, 153.52], [5.65, 153.42], [6.55, 152.95], [7.25, 152.3], [7.6, 151.75]],
    wing: [0.36, -0.3],
    iris: { x: 4.6, y: 151.3, rx: 1.62, ry: 1.7, r: 1.62 },
    browTop: [[2.1, 155.5], [3.2, 155.9], [4.7, 156.0], [6.2, 155.85], [7.4, 155.4], [8.2, 154.75], [8.45, 154.3]],
    browBot: [[8.0, 154.25], [7.0, 154.35], [5.8, 154.4], [4.5, 154.3], [3.2, 154.1], [2.15, 153.95]],
    browHinge: [5.0, 155.1],
    blush: [5.4, 147.0, 2.5, 1.4, 0.55],
    nose: { y: 146.55, w: 1.75, tip: [0.15, 147.35], nostril: 0.95, bridge: true },
    // a gentle closed smile, 3.4 cm out each side at 144.25, dipping to 143.75; a fuller lower lip
    mouth: { w: 3.4, y: 144.25, dip: 143.75, lower: 143.1, open: 0.9 },
    crease: 1.0, lowerLash: 0.45,
  },
  head: {
    chin: 139.3, eye: 151.3, crown: 166.4,
    a: [[139.3, 0.3], [139.56, 2.3], [140.29, 4.15], [141.02, 4.75], [141.76, 5.45], [142.49, 6.2], [143.22, 6.8], [143.96, 7.15], [144.7, 7.45], [145.4, 7.7], [146.2, 7.95], [147.6, 8.25], [149.1, 8.4], [150.6, 8.5], [153.0, 8.5], [156.5, 8.3], [159.6, 7.5], [162.6, 6.0], [165.2, 3.6], [166.4, 0.4]],
    nose: { at: [0, 146.75, 10.0], r: [0.85, 1.05, 1.2] },
    ear: { ctr: [10.2, 149.2, -1.2], r: [2.0, 3.55, 0.66], tilt: 12 },
    low: 0.25,
  },
  hair: 'varsity',
  outfit: 'varsity',
  shade: {
    face: { lit: [0.95, 0.82, 0.76], shade: [0.69, 0.45, 0.4] },
    hair: { lit: [1.08, 1.05, 1.02], shade: [0.6, 0.55, 0.52], band: [6.4, 2.2, 0.4] },
  },
};

/* ================= student: open blue zip hoodie, white tee, slate jeans, backpack, glasses =================
 * Reference: char3d/Tech Student Character Turnaround Sheet.png (a turnaround: front, back, sides, three close-up
 * heads, hands, the props). Its front figure is small (soles on row 560, hair top on row 27, centre column 121.5),
 * so the body is measured on it at 0.317 cm per pixel and the head on the front close-up (column 137, chin on row
 * 841) at 0.133 cm per pixel:
 *   figure     y = (560 - row) * 0.317          x = (col - 121.5) * 0.317
 *   close-up   y = 137.0 + (841 - row) * 0.133  x = (col - 137) * 0.133
 * His charcoal jeans, backpack and black glasses are given a little blue: no black and no dark grey is a rule of
 * this character set (a colour is "dark-neutral" below 25 % lightness with under 20 % saturation). */
// The close-up head is drawn larger than the figure's: measured on the close-up at 0.133 cm per pixel, then
// scaled to the figure (chin 137, hair top 165, head 16.5 cm wide): 0.94 across, 0.887 up from the chin.
const KX = 0.94, KY = 0.887, sx = x => +(x * KX).toFixed(3), sy = y => +(137 + (y - 137) * KY).toFixed(3), pt = ([x, y]) => [sx(x), sy(y)];
const student = {
  label: 'Tech student',
  headDY: 0,
  palette: {
    'skin-hi': '#FFD2AE', skin: '#FFC49C', 'skin-shade': '#EEA27C', 'skin-deep': '#CC7452', blush: '#F48A70', lip: '#C9604E', 'lip-soft': '#F2A084', mouth: '#86343A', tongue: '#E07E7A', nail: '#FCD8C6',
    'hair-light': '#64463E', hair: '#2C1C19', brow: '#24120E', lash: '#1E0E0B', pupil: '#160906',
    'iris-ring': '#2A1008', 'iris-deep': '#45200F', iris: '#6A3418', 'iris-mid': '#94532A', 'iris-light': '#C07A44', 'eye-white': '#FBF8F5', 'eye-shade': '#C9C2C6',
    blue: '#2059D9', 'blue-deep': '#1445B9', 'blue-light': '#2E67E7', string: '#2A63E0',
    hoodie: '#FBF9FC', 'hoodie-deep': '#DCDCE6',                       // the white tee (it takes the inner garment's place)
    jeans: '#343957', 'jeans-deep': '#282C46', 'jeans-light': '#454A68', sock: '#353A5A',
    'shoe-white': '#FAFAFC', 'shoe-blue': '#2353C5', 'shoe-sole': '#F4F4F8', lace: '#F6F6F8', steel: '#A3A9B6',
    pack: '#343A60', 'pack-deep': '#262B4A', led: '#3D8BFF', frame: '#2C3048',
    strap: '#2B3352', 'watch-face': '#1E2440',
  },
  face: {
    uv: { x0: -10.25, y0: 136.2, size: 20.5 }, eyeUv: { x0: -9.5, y0: 143.0, w: 19, h: 9.5 },
    // a big round opening behind the lenses (close-up: 5.0 x 3.5 cm, centred 4.4 cm out at 148.75)
    top: [[1.95, 148.75], [2.45, 149.75], [3.3, 150.35], [4.35, 150.55], [5.4, 150.45], [6.25, 150.0], [6.75, 149.4], [6.95, 148.85]].map(pt),
    bot: [[1.85, 148.45], [2.05, 147.8], [2.7, 147.3], [3.6, 147.05], [4.75, 147.05], [5.75, 147.35], [6.45, 147.95], [6.95, 148.55]].map(pt),
    lash: [[1.9, 149.25], [2.4, 150.35], [3.3, 151.0], [4.35, 151.25], [5.45, 151.15], [6.4, 150.7], [7.15, 150.0], [7.6, 149.35]].map(pt),
    wing: [0.3, -0.3],
    iris: { x: sx(4.4), y: sy(148.75), rx: 1.55 * KX, ry: 1.62 * KY, r: 1.5 },
    // thick, nearly straight brows just above the frames, the inner ends close together
    browTop: [[1.5, 152.9], [2.6, 153.55], [4.0, 153.85], [5.4, 153.8], [6.8, 153.45], [7.9, 152.75], [8.4, 152.2]].map(pt),
    browBot: [[8.0, 152.0], [6.9, 152.45], [5.5, 152.65], [4.1, 152.6], [2.7, 152.35], [1.6, 151.95]].map(pt),
    browHinge: pt([4.6, 153.1]),
    blush: [sx(5.6), sy(145.4), 2.4 * KX, 1.3 * KY, 0.45],
    nose: { y: sy(144.6), w: 1.8 * KX, tip: pt([0.15, 145.4]), nostril: 0.95 * KX },
    // a closed smile, corners 3.1 cm out (close-up), the line dipping 0.55 cm
    mouth: { w: 3.1 * KX, y: sy(142.4), dip: sy(141.85), lower: sy(141.3), open: 1 },
    crease: 1.0, lowerLash: 0.5,
  },
  head: {
    chin: 137.0, eye: sy(148.75), crown: sy(163.8), depth: 0.94,
    // wide cheeks, a short rounded chin (close-up rows 838 to 700)
    a: [[137.0, 0.3], [137.4, 2.5], [138.2, 4.3], [139.0, 5.5], [140.6, 7.0], [142.2, 7.8], [143.6, 8.35], [145.2, 8.75], [147.5, 8.9], [150.5, 8.95], [153.5, 8.8], [156.5, 8.3], [159.5, 7.2], [161.8, 5.4], [163.3, 3.0], [163.8, 0.4]].map(([y, v]) => [sy(y), sx(v)]),
    nose: { at: [0, sy(144.8), 9.3], r: [1.2, 1.0, 1.3] },
    ear: { ctr: [sx(10.5), sy(146.0), -1.1], r: [1.9, 3.0, 0.62], tilt: 12 },
    low: 0.25,
  },
  hair: 'student',
  outfit: 'student',
  shade: {
    face: { lit: [0.99, 0.87, 0.8], shade: [0.71, 0.48, 0.42] },
    hair: { lit: [1.08, 1.05, 1.02], shade: [0.6, 0.55, 0.52], band: [6.4, 2.2, 0.4] },
  },
};

export const CAST = { mustard, sporty, varsity, student };
