import type { FullLook } from '../catalog/schema';
import { shade } from '../lib/util';
import { bezelShadow, flankBevel, lugTopLight } from './cases';
import { P } from './geom';
import { handRole } from './hands';
import { lu } from './night';
import { strokeDigits, type StrokeGlyphs } from './strokeDigits';

// Citizen Promaster Diver Eco-Drive (BN0156-05E): 44 mm ISO-compliant 200 m solar-quartz diver with a matte black dial,
// black aluminium unidirectional bezel, orange-framed broad-arrow minute hand, 4 o'clock date and guarded screw-down
// crown, on a black polyurethane accordion diver strap.
//
// Geometry was measured on Citizen's front-on product photo at one uniform 12.523 px/mm, the scale at which the
// bezel/case is 44 mm across at 3 and 9, and verified directly against Citizen's BN0156-05E product photo (identical
// case, bezel, dial furniture, handset and strap in matte black). The dial, bezel and hands are drawn in photo
// millimetres about the hand pivot and scaled by u = D / 44; the case maps onto D × LL with sx = D / 44 and
// sy = LL / 48.8. See docs/models/citizen-bn0156-05e.md.

const f = (n: number) => +n.toFixed(3);
const pt = (r: number, a: number) => P(r, a).map(f).join(',');

type XY = [number, number];
const xy = ([x, y]: XY) => `${f(x)},${f(y)}`;
const dot = (x: number, y: number, r: number) =>
  `M${f(x - r)},${f(y)}a${f(r)},${f(r)} 0 1 0 ${f(2 * r)},0a${f(r)},${f(r)} 0 1 0 ${f(-2 * r)},0`;

function mix(a: string, b: string, t: number) {
  const c = (h: string) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const [p, q] = [c(a), c(b)];
  return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

const SPEC_D = 44, SPEC_LL = 48.8, CASE_R = 21.95;

const scales = (D: number, LL: number) => {
  const sx = D / SPEC_D, sy = LL / SPEC_LL;
  return { sx, sy, X: (x: number) => x * sx, Y: (y: number) => y * sy, S: ([x, y]: XY): XY => [x * sx, y * sy] };
};

/**
 * The whole case outline, closed, with lug openings exactly `lw` wide: brushed tapered lugs with softly rounded tips,
 * circular midcase flanks at 21.95 mm, and integrated crown guards flanking the 4 o'clock crown recess (120°).
 */
export function bn015605eCase(D: number, LL: number, lw: number) {
  const { sx, X, Y, S } = scales(D, LL), H = LL / 2, slot = lw / 2;
  const rc = CASE_R * sx, rRoot = 20.8 * sx, yi = Math.sqrt(Math.max(1, rRoot * rRoot - slot * slot));
  const q = (r: number, a: number) => xy(S(P(r, a)));
  // Top-right lug: inner wall -> softly rounded tip -> sweeping flank down to the circular case side at 44°.
  const tr = `M${f(slot)},${f(-yi)}V${f(-H + .5)}Q${f(slot)},${f(-H)} ${f(slot + .6)},${f(-H)}L${f(X(11.75))},${f(-H)}Q${f(X(12.65))},${f(-H)} ${f(X(12.95))},${f(Y(-23.25))}`
    + `C${f(X(13.65))},${f(Y(-20.9))} ${f(X(14.5))},${f(Y(-18.2))} ${q(CASE_R, 44)}`;
  // Right flank: circular arc down to 101°, upper crown guard swelling out to 24.15 mm at 108.5°, recess at 22.1 mm
  // around 120°, lower crown guard to 24.05 mm at 131°, rejoining the lower flank cleanly at 135°.
  const right = `A${f(rc)},${f(rc)} 0 0 1 ${q(CASE_R, 101)}`
    + `C${q(22.6, 104.5)} ${q(24.1, 106.8)} ${q(24.15, 108.8)}`
    + `Q${q(24.12, 111.2)} ${q(23.45, 111.8)}`
    + `L${q(22.1, 113.2)}A${f(22.1 * sx)},${f(22.1 * sx)} 0 0 1 ${q(22.1, 126.8)}`
    + `L${q(23.4, 128.2)}Q${q(24.05, 128.8)} ${q(24.05, 130.9)}`
    + `C${q(23.95, 132.6)} ${q(22.5, 134)} ${q(CASE_R, 135)}`;
  // Bottom-right lug: flank out to bottom tip -> inner wall -> opening arc to bottom-left inner root.
  const br = `C${f(X(14.5))},${f(Y(18.2))} ${f(X(13.65))},${f(Y(20.9))} ${f(X(12.95))},${f(Y(23.25))}`
    + `Q${f(X(12.65))},${f(H)} ${f(X(11.75))},${f(H)}L${f(slot + .6)},${f(H)}Q${f(slot)},${f(H)} ${f(slot)},${f(H - .5)}V${f(yi)}`
    + `A${f(rRoot)},${f(rRoot)} 0 0 1 ${f(-slot)},${f(yi)}`;
  // Left half: bottom-left lug -> smooth circular case side from 224° to 316° -> top-left lug -> top opening arc.
  const left = `V${f(H - .5)}Q${f(-slot)},${f(H)} ${f(-slot - .6)},${f(H)}L${f(X(-11.75))},${f(H)}Q${f(X(-12.65))},${f(H)} ${f(X(-12.95))},${f(Y(23.25))}`
    + `C${f(X(-13.65))},${f(Y(20.9))} ${f(X(-14.5))},${f(Y(18.2))} ${q(CASE_R, 224)}`
    + `A${f(rc)},${f(rc)} 0 0 1 ${q(CASE_R, 316)}`
    + `C${f(X(-14.5))},${f(Y(-18.2))} ${f(X(-13.65))},${f(Y(-20.9))} ${f(X(-12.95))},${f(Y(-23.25))}`
    + `Q${f(X(-12.65))},${f(-H)} ${f(X(-11.75))},${f(-H)}L${f(-slot - .6)},${f(-H)}Q${f(-slot)},${f(-H)} ${f(-slot)},${f(-H + .5)}V${f(-yi)}`
    + `A${f(rRoot)},${f(rRoot)} 0 0 1 ${f(slot)},${f(-yi)}Z`;
  return tr + right + br + left;
}

/** Outer lug flanks, open, tip to shoulder on all four lugs: stroked quietly for a satin tool-watch edge. */
function flanks(D: number, LL: number) {
  const { X, Y, S } = scales(D, LL);
  const q = (r: number, a: number) => xy(S(P(r, a)));
  return `M${f(X(12.95))},${f(Y(-23.25))}C${f(X(13.65))},${f(Y(-20.9))} ${f(X(14.5))},${f(Y(-18.2))} ${q(CASE_R, 44)}`
    + `M${f(X(12.95))},${f(Y(23.25))}C${f(X(13.65))},${f(Y(20.9))} ${f(X(14.5))},${f(Y(18.2))} ${q(CASE_R, 135)}`
    + `M${f(X(-12.95))},${f(Y(23.25))}C${f(X(-13.65))},${f(Y(20.9))} ${f(X(-14.5))},${f(Y(18.2))} ${q(CASE_R, 224)}`
    + `M${f(X(-12.95))},${f(Y(-23.25))}C${f(X(-13.65))},${f(Y(-20.9))} ${f(X(-14.5))},${f(Y(-18.2))} ${q(CASE_R, 316)}`;
}

function defs(id: string, L: FullLook) {
  const m = L.caseColor;
  return `<defs><linearGradient id="${id}pc" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${shade(m, .16)}"/><stop offset=".52" stop-color="${m}"/><stop offset="1" stop-color="${shade(m, -.18)}"/></linearGradient>`
    // Fine vertical brushing along the lug tops and case body.
    + `<pattern id="${id}pb" patternUnits="userSpaceOnUse" width=".46" height="2"><path d="M.08,0V2M.28,0V2" stroke="#fff" stroke-width=".045" opacity=".18"/><path d="M.18,0V2" stroke="#4c5054" stroke-width=".035" opacity=".11"/></pattern>`
    // Satin-polished steel for the bezel outer ring.
    + `<linearGradient id="${id}pp" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f6f7f7"/><stop offset=".3" stop-color="${shade(m, .32)}"/><stop offset=".58" stop-color="${shade(m, -.18)}"/><stop offset=".8" stop-color="${shade(m, .28)}"/><stop offset="1" stop-color="${shade(m, -.2)}"/></linearGradient>`
    // Crown barrel: cylindrical lighting across its diameter.
    + `<linearGradient id="${id}py" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${shade(m, -.42)}"/><stop offset=".24" stop-color="${shade(m, .48)}"/><stop offset=".5" stop-color="#f9fafa"/><stop offset=".76" stop-color="${shade(m, .06)}"/><stop offset="1" stop-color="${shade(m, -.48)}"/></linearGradient>`
    // Matte deep charcoal-black Eco-Drive dial.
    + `<radialGradient id="${id}pd" cx=".44" cy=".38" r=".72"><stop stop-color="${shade(L.dial, .09)}"/><stop offset="1" stop-color="${shade(L.dial, -.16)}"/></radialGradient>`
    // Cool off-white lume fill.
    + `<radialGradient id="${id}pl" cx=".4" cy=".35" r=".8"><stop stop-color="${shade(L.lume, .05)}"/><stop offset="1" stop-color="${shade(L.lume, -.07)}"/></radialGradient>`
    // Polished silver marker surrounds and hour hand metal.
    + `<linearGradient id="${id}pm" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fbfcfc"/><stop offset=".45" stop-color="${shade(L.handColor, .14)}"/><stop offset="1" stop-color="${shade(L.handColor, -.34)}"/></linearGradient>`
    // Soft metallic sheen across the upper-left and sides of the black anodised aluminium bezel insert.
    + `<linearGradient id="${id}pz1" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".22"/><stop offset=".38" stop-color="#fff" stop-opacity=".04"/><stop offset=".68" stop-color="#000" stop-opacity=".14"/><stop offset="1" stop-color="#fff" stop-opacity=".08"/></linearGradient>`
    + `<radialGradient id="${id}pz2" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="19.35"><stop offset=".83" stop-color="#000" stop-opacity=".4"/><stop offset=".89" stop-color="#000" stop-opacity="0"/><stop offset=".97" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient></defs>`;
}

/**
 * The screw-down crown at 4 o'clock (120°, rotated 30° from +x): a deeply fluted cylindrical barrel 5.85 mm tall from
 * 21.85 to 25.3 mm with five bold flat-topped ridges, stepping to a chamfered end at 26.05 mm.
 */
function crown(id: string, L: FullLook, outline: boolean, stroke: string) {
  const m = L.caseColor;
  const body = 'M21.9,-2.92H25.2Q25.65,-2.92 25.78,-2.35L26.05,-1.88V1.88L25.78,2.35Q25.65,2.92 25.2,2.92H21.9Z';
  if (outline) return `<path d="${body}" fill="none" ${stroke} transform="rotate(30)"/>`;
  let s = `<g transform="rotate(30)">`;
  s += `<path d="${body}" fill="#000" opacity=".2" transform="translate(.14 .22)"/>`;
  s += `<rect x="21.55" y="-2.78" width=".62" height="5.56" fill="${shade(m, -.62)}"/>`;
  s += `<path d="${body}" fill="url(#${id}py)" stroke="${shade(m, -.5)}" stroke-width=".08"/>`;
  // Five bold flat-topped grip flutes across the barrel.
  let grooves = '', ridges = '';
  for (let i = -2; i <= 2; i++) {
    const y = i * 1.02;
    grooves += `M22.15,${f(y + .42)}H25.28`;
    ridges += `M22.15,${f(y - .12)}H25.22`;
  }
  s += `<path d="${grooves}" stroke="#2f353b" stroke-width=".32" opacity=".7"/><path d="${ridges}" stroke="#fff" stroke-width=".18" opacity=".62"/>`;
  s += `<path d="M25.28,-2.9V2.9" stroke="${shade(m, -.52)}" stroke-width=".12"/><path d="M25.32,-2.52L25.72,-2.18L26,-1.82V1.82L25.72,2.18L25.32,2.52Z" fill="#fff" opacity=".24"/>`;
  return s + '</g>';
}

/**
 * Citizen's distinctive blocky bezel numerals (10, 20, 30, 40, 50): chunky squared strokes, a 1 with top flag and flat
 * base serif, and a closed angled 4. Centrelines in a box 1 tall for strokeDigits.
 */
const BEZEL_DIGITS: StrokeGlyphs = {
  '0': ['M.2,0L1.16,0Q1.36,0 1.36,.2L1.36,.8Q1.36,1 1.16,1L.2,1Q0,1 0,.8L0,.2Q0,0 .2,0Z', 1.36],
  '1': ['M.08,.18L.46,0L.46,1M.06,1L.86,1', .9],
  '2': ['M0,.22Q0,0 .22,0L1.14,0Q1.36,0 1.36,.22L1.36,.32Q1.36,.5 1.14,.5L.22,.5Q0,.5 0,.72L0,1L1.36,1', 1.36],
  '3': ['M0,0L1.14,0Q1.36,0 1.36,.22L1.36,.32Q1.36,.49 1.14,.49L.36,.49M1.14,.49Q1.36,.49 1.36,.72L1.36,.78Q1.36,1 1.14,1L0,1', 1.36],
  '4': ['M.98,1L.98,0L.02,.68L1.38,.68', 1.38],
  '5': ['M1.34,0L.04,0L.04,.46L1.12,.46Q1.36,.46 1.36,.7L1.36,.78Q1.36,1 1.12,1L.02,1', 1.36],
};

/** Radial rectangle w wide from radius r0 to r1 along clock angle a. */
const radBar = (a: number, w: number, r0: number, r1: number) => {
  const p0 = P(r0, a), p1 = P(r1, a), nx = Math.cos(a * Math.PI / 180) * w / 2, ny = Math.sin(a * Math.PI / 180) * w / 2;
  return `M${f(p0[0] - nx)},${f(p0[1] - ny)}L${f(p1[0] - nx)},${f(p1[1] - ny)}L${f(p1[0] + nx)},${f(p1[1] + ny)}L${f(p0[0] + nx)},${f(p0[1] + ny)}Z`;
};

/**
 * The steel bezel's outer silhouette: 22.0 mm across the six smooth raised tabs (0°, 60°, 120°, 180°, 240°, 300°),
 * indenting 0.38 mm in four shallow concave scallops per cluster around 30°, 90°, 150°, 210°, 270° and 330°.
 */
function bezelRimPath() {
  const rOut = 22.0, rDip = 21.62;
  let d = `M${pt(rOut, 0)}`;
  for (let g = 0; g < 6; g++) {
    const base = g * 60 + 30;
    for (const off of [-12, -4, 4, 12]) {
      const a = base + off;
      d += `A${rOut},${rOut} 0 0 1 ${pt(rOut, a - 2.6)}Q${pt(rDip, a)} ${pt(rOut, a + 2.6)}`;
    }
    d += `A${rOut},${rOut} 0 0 1 ${pt(rOut, (g + 1) * 60)}`;
  }
  return d + 'Z';
}

/**
 * The unidirectional bezel: sculpted steel grip rim (19.35 to 22.0 mm) with six smooth tabs and 24 concave notches;
 * satin-black aluminium insert (15.95 to 19.28 mm) with crisp white inverted 12 triangle and recessed lumed pip,
 * five-minute bars, continuous inner ring of minute dots (slightly larger under the tens) and chunky squared 10–50
 * numerals.
 */
function bezel(id: string, L: FullLook) {
  const m = L.caseColor, ink = L.bezelText;
  // Sculpted steel bezel rim with its 24 subtle perimeter indentations.
  let s = `<path d="${bezelRimPath()}" fill="url(#${id}pp)" stroke="${shade(m, -.5)}" stroke-width=".12" stroke-linejoin="round"/>`;
  s += `<circle r="21.25" fill="none" stroke="#fff" stroke-width=".2" opacity=".32"/>`;
  s += `<circle r="19.95" fill="none" stroke="${shade(m, -.35)}" stroke-width=".16" opacity=".42"/>`;
  // Machined inner concave scoops at each of the 24 notches (6 clusters of 4).
  let notchFloor = '', notchWall = '', notchHi = '';
  for (let g = 0; g < 6; g++) {
    const base = g * 60 + 30;
    for (const off of [-12, -4, 4, 12]) {
      const a = base + off, a0 = a - 2.5, a1 = a + 2.5;
      notchFloor += `M${pt(21.75, a0)}Q${pt(21.62, a)} ${pt(21.75, a1)}L${pt(20.6, a + 1.45)}Q${pt(20.1, a)} ${pt(20.6, a - 1.45)}Z`;
      notchWall += `M${pt(20.65, a - 1.5)}Q${pt(20.08, a)} ${pt(20.65, a + 1.5)}`;
      notchHi += `M${pt(21.6, a - 2.1)}L${pt(20.65, a - 1.3)}`;
    }
  }
  s += `<path d="${notchFloor}" fill="${shade(m, -.32)}" opacity=".42"/><path d="${notchWall}" fill="none" stroke="${shade(m, -.6)}" stroke-width=".22" opacity=".6"/><path d="${notchHi}" fill="none" stroke="#fff" stroke-width=".16" opacity=".48"/>`;
  // Raised inner steel lip framing the aluminium insert.
  s += `<circle r="19.55" fill="${shade(m, .24)}" stroke="${shade(m, -.42)}" stroke-width=".09"/><circle r="19.36" fill="${shade(L.bezel, -.55)}"/>`;
  // Black aluminium insert with a restrained upper-left satin sheen.
  s += `<circle r="19.28" fill="${L.bezel}"/><circle r="19.28" fill="url(#${id}pz1)"/><circle r="19.28" fill="url(#${id}pz2)"/>`;
  // Five-minute radial bars and the continuous inner ring of minute dots.
  let bars = '', dots = '';
  for (let mnt = 1; mnt < 60; mnt++) {
    const a = mnt * 6;
    if (mnt % 5 === 0 && mnt % 10 !== 0) {
      bars += radBar(a, .56, 16.05, 19.12);
    } else {
      const [x, y] = P(16.32, a);
      dots += dot(x, y, mnt % 10 === 0 ? .36 : .25);
    }
  }
  s += `<path d="${bars}${dots}" fill="${ink}"/>`;
  // Chunky squared numerals 10, 20, 30, 40, 50 centered radially at 17.90 mm.
  let figs = '';
  for (let mnt = 10; mnt < 60; mnt += 10) {
    figs += `<path d="${strokeDigits(String(mnt), 0, -17.9, 1.54, 1.04, .42, BEZEL_DIGITS)}" transform="rotate(${mnt * 6})"/>`;
  }
  s += `<g fill="none" stroke="${ink}" stroke-width=".6" stroke-linecap="square" stroke-linejoin="round">${figs}</g>`;
  // 12 o'clock inverted triangle following the outer insert curve, with recessed circular luminous pip.
  s += `<path d="M-2.96,-19.04A19.25,19.25 0 0 1 2.96,-19.04L.32,-16.06H-.32Z" fill="${ink}" stroke="${shade(m, -.32)}" stroke-width=".06" stroke-linejoin="round"/>`;
  s += `<circle cy="-17.96" r="1.02" fill="url(#${id}pm)" stroke="#4c535a" stroke-width=".07"/>`;
  s += `<circle cy="-17.96" r=".84" fill="#464d55"/><circle cy="-17.96" r=".76" fill="url(#${id}pl)"${lu('bezel')}/>`;
  // Inner bezel steel wall and crystal edge down to the chapter ring.
  return s + `<circle r="15.95" fill="none" stroke="${shade(m, -.15)}" stroke-width=".34"/><circle r="15.62" fill="none" stroke="${mix(L.bezel, '#9ca2a8', .36)}" stroke-width=".36"/>`;
}

/**
 * The sloped charcoal-black chapter ring (13.75 to 15.35 mm) with 60 crisp white minute ticks, over the matte black dial.
 */
function dial(id: string, L: FullLook) {
  let s = `<circle r="15.35" fill="${shade(L.dial, -.32)}"/><circle r="15.22" fill="none" stroke="${shade(L.dial, .25)}" stroke-width=".12" opacity=".4"/>`;
  let ticks = '', fiveTicks = '';
  for (let i = 0; i < 60; i++) {
    const a = i * 6;
    if (i % 5 === 0) fiveTicks += `M${pt(13.92, a)}L${pt(14.96, a)}`;
    else ticks += `M${pt(14.0, a)}L${pt(14.94, a)}`;
  }
  s += `<path d="${ticks}" stroke="#e4e7ea" stroke-width=".16"/><path d="${fiveTicks}" stroke="#f3f5f7" stroke-width=".24"/>`;
  return s + `<circle r="13.75" fill="url(#${id}pd)" stroke="${shade(L.dial, -.5)}" stroke-width=".16"/>`;
}

/**
 * Applied markers with polished silver frames and cool off-white lume:
 * - 12 o'clock wide shield with top metallic U-notch and a grooved silver chevron bar beneath it
 * - 3, 6 and 9 o'clock tapered shields with tightly hugged inward-pointing silver chevrons
 * - Circular lume plots at 1, 2, 5, 7, 8, 10 and 11 (plus 4 when date is off)
 * - Outer truncated D-shaped lume plot beyond the 4 o'clock date window
 */
function markers(id: string, L: FullLook) {
  let frame = '', lume = '', accent = '', innerRim = '';
  // 12 o'clock shield (r = 9.76..12.74) + top U-notch + grooved chevron beneath (r = 8.58..9.56).
  frame += 'M-2.22,-12.74H2.22L1.84,-9.98Q1.8,-9.76 1.56,-9.76H-1.56Q-1.8,-9.76 -1.84,-9.98Z';
  lume += 'M-1.88,-12.46H-.52V-11.34Q-.52,-11.16 0,-11.16Q.52,-11.16 .52,-11.34V-12.46H1.88L1.54,-10.06H-1.54Z';
  accent += 'M-1.84,-9.56L0,-8.98L1.84,-9.56L1.7,-9.16L0,-8.58L-1.7,-9.16Z';
  // 3, 6 and 9 o'clock tapered shields + tightly hugged inward silver chevrons.
  const shield = (a: number) => {
    const tr = (x: number, y: number): XY => {
      const r = a * Math.PI / 180, ca = Math.cos(r), sa = Math.sin(r);
      return [x * ca - y * sa, x * sa + y * ca];
    };
    const poly = (pts: XY[]) => 'M' + pts.map(p => xy(tr(p[0], p[1]))).join('L') + 'Z';
    frame += poly([[-1.74, -12.82], [1.74, -12.82], [1.34, -10.08], [-1.34, -10.08]]);
    lume += poly([[-1.4, -12.5], [1.4, -12.5], [1.04, -10.36], [-1.04, -10.36]]);
    accent += poly([[-1.32, -9.85], [0, -9.38], [1.32, -9.85], [1.22, -9.5], [0, -9.02], [-1.22, -9.5]]);
  };
  shield(90);
  shield(180);
  shield(270);
  // Circular plots at the remaining hours (r = 11.60 mm).
  for (let h = 1; h < 12; h++) {
    if (h % 3 === 0 || (h === 4 && L.date)) continue;
    const [x, y] = P(11.6, h * 30);
    frame += dot(x, y, 1.38);
    innerRim += dot(x, y, 1.11);
    lume += dot(x, y, 1.07);
  }
  // Truncated D-shaped silver-framed lume plot outside the 4 o'clock date window (rotated 30° so +x is 4 o'clock).
  let mini = '';
  if (L.date) {
    mini = `<g transform="rotate(30)">`
      + `<path d="M11.24,-1.28H11.65A1.32,1.28 0 0 1 11.65,1.28H11.24Z" fill="#000" opacity=".35" transform="translate(.08 .1)"/>`
      + `<path d="M11.24,-1.28H11.65A1.32,1.28 0 0 1 11.65,1.28H11.24Z" fill="url(#${id}pm)" stroke="#555e66" stroke-width=".07"/>`
      + `<path d="M11.5,-1.0H11.64A1.04,1.0 0 0 1 11.64,1.0H11.5Z" fill="url(#${id}pl)"${lu('indices')}/></g>`;
  }
  return `<path d="${frame}${accent}" fill="#000" opacity=".38" transform="translate(.1 .14)"/>`
    + `<path d="${frame}${accent}" fill="url(#${id}pm)" stroke="#555e66" stroke-width=".07" stroke-linejoin="round"/>`
    + `<path d="M-1.56,-9.32L0,-8.82L1.56,-9.32" fill="none" stroke="#454d54" stroke-width=".11" opacity=".75"/>`
    + `<path d="${innerRim}" fill="none" stroke="#4c545c" stroke-width=".09" opacity=".6"/>`
    + `<path d="${lume}" fill="url(#${id}pl)"${lu('indices')}/>` + mini;
}

/** The 4 o'clock date window, oriented radially along 120° (rotate 30° from +x), with a crisp silver-white frame and black 7. */
function date(L: FullLook) {
  if (!L.date) return '';
  return `<g transform="rotate(30)">`
    + `<rect x="7.88" y="-1.42" width="3.04" height="2.84" rx=".14" fill="#eaedf0" stroke="#535c64" stroke-width=".06"/>`
    + `<rect x="8.16" y="-1.14" width="2.48" height="2.28" rx=".05" fill="#f7f8f6" stroke="#2c353e" stroke-width=".16"/>`
    + `<text x="9.42" y=".72" font-family="'Helvetica Neue',Arial,Helvetica,sans-serif" font-weight="700" font-size="2.05" text-anchor="middle" fill="#15181c">7</text></g>`;
}

/** CITIZEN in bold serif capitals above the centre; Eco-Drive (italic) and DIVER'S 200m below. */
function printing() {
  const ink = '#f2f5f7';
  return `<text y="-5.15" font-family="'Times New Roman',Times,Georgia,serif" font-weight="700" font-size="2.02" text-anchor="middle" fill="${ink}" textLength="7.85" lengthAdjust="spacingAndGlyphs">CITIZEN</text>`
    + `<text y="5.78" font-family="'Helvetica Neue',Arial,Helvetica,sans-serif" font-style="italic" font-weight="600" font-size="1.48" text-anchor="middle" fill="${ink}" textLength="6.35" lengthAdjust="spacingAndGlyphs">Eco-Drive</text>`
    + `<text y="7.06" font-family="'Helvetica Neue',Arial,Helvetica,sans-serif" font-weight="600" font-size="1.32" text-anchor="middle" fill="${ink}" textLength="9.9" lengthAdjust="spacingAndGlyphs">DIVER’S 200m</text>`;
}

/**
 * Iconic Promaster Diver handset, posed at 10:10:35 as in Citizen's photo (hour 301.5°, minute 60°, seconds 211.5°):
 * - Hour: dark root into a broad silver-framed faceted sword with a T-bar dividing three lume panels.
 * - Minute: dark root into a vivid orange-framed broad arrow with two shaft lume panels and a triangular tip lume.
 * - Seconds: white needle with a rectangular counterweight and an outer lumed spearhead arrow (9.7 to 12.6 mm).
 */
function hands(id: string, L: FullLook) {
  const ha = 301.5, ma = 60, sa = 211.5, lume = `url(#${id}pl)`, edge = '#485058';
  const hourRoot = 'M-.74,.75L-.74,-2.05L.74,-2.05L.74,.75Z';
  const hourBody = 'M-.72,-1.72L-1.45,-2.35L-1.45,-6.18L0,-8.15L1.45,-6.18L1.45,-2.35L.72,-1.72Z';
  const hourHalf = 'M0,-8.15L1.45,-6.18L1.45,-2.35L.72,-1.72H0Z';
  const hourLume = 'M-.6,-2.05L-1.1,-2.48V-3.54H1.1V-2.48L.6,-2.05ZM-1.1,-3.9V-6.02L-.1,-7.38V-3.9ZM.1,-3.9V-7.38L1.1,-6.02V-3.9Z';

  const minRoot = 'M-.68,.75L-.68,-1.85L.68,-1.85L.68,.75Z';
  const minBody = 'M-.78,-1.52L-1.05,-2.12L-.96,-7.85L-1.95,-7.95L0,-11.45L1.95,-7.95L.96,-7.85L1.05,-2.12L.78,-1.52Z';
  const minLume = 'M-.55,-1.92L-.64,-2.22V-3.44H.64V-2.22L.55,-1.92ZM-.62,-3.78L-.54,-7.58H.54L.62,-3.78ZM-1.22,-8.3L0,-10.45L1.22,-8.3Z';

  const secShaft = 'M-.28,4.68L-.38,0L-.11,-9.75L-.6,-10.35L0,-12.6L-.07,-13.45H.07L0,-12.6L.6,-10.35L.11,-9.75L.38,0L.28,4.68Z';
  const secArrow = 'M-.11,-9.68L-.62,-10.32L0,-12.68L.62,-10.32L.11,-9.68Z';
  const secLume = 'M-.4,-10.36L0,-12.1L.4,-10.36L0,-9.95Z';

  // Drop shadows, tagged for live time so they turn with the hands.
  let s = `<g fill="#000" opacity=".28" transform="translate(.18 .25)">`
    + `<path d="${hourRoot}${hourBody}" ${handRole('hour')}transform="rotate(${ha})"/>`
    + `<path d="${minRoot}${minBody}" ${handRole('minute')}transform="rotate(${ma})"/>`
    + `<path d="${secShaft}${secArrow}" ${handRole('second')}transform="rotate(${sa})"/></g>`;
  // Hour hand.
  s += `<g ${handRole('hour')}transform="rotate(${ha})"><path d="${hourRoot}" fill="#232930"/>`
    + `<path d="${hourBody}" fill="${shade(L.handColor, .22)}" stroke="${edge}" stroke-width=".07" stroke-linejoin="round"/>`
    + `<path d="${hourHalf}" fill="${shade(L.handColor, -.2)}" opacity=".6"/>`
    + `<path d="${hourLume}" fill="${lume}"${lu('hands')} stroke="#707880" stroke-width=".04"/></g>`;
  // Minute hand (vivid safety-orange frame).
  s += `<g ${handRole('minute')}transform="rotate(${ma})"><path d="${minRoot}" fill="#232930"/>`
    + `<path d="${minBody}" fill="${L.accent}" stroke="${shade(L.accent, -.42)}" stroke-width=".07" stroke-linejoin="round"/>`
    + `<path d="M-.8,-2.1L-.75,-7.8L-1.65,-7.9L0,-11.05" fill="none" stroke="#ffac6e" stroke-width=".12" opacity=".35"/>`
    + `<path d="${minLume}" fill="${lume}"${lu('hands')}/></g>`;
  // Seconds hand.
  s += `<g ${handRole('second')}transform="rotate(${sa})"><path d="M-.28,4.68L-.38,0L-.11,-13.45H.11L.38,0L.28,4.68Z" fill="#f2f4f6" stroke="#8c949c" stroke-width=".03"/>`
    + `<path d="${secArrow}" fill="#f2f4f6" stroke="#7c858e" stroke-width=".05" stroke-linejoin="round"/>`
    + `<path d="${secLume}" fill="${lume}"${lu('seconds')}/></g>`;
  // Centre cap.
  return s + `<circle r=".86" fill="#eef1f3" stroke="#5a626a" stroke-width=".06"/><circle r=".42" fill="#464d54"/><circle r=".2" fill="#20252a"/>`;
}

export interface Bn015605eOptions { D: number; LL: number; lw: number; id: string; L: FullLook; outline: boolean; stroke: string; outlineColor: string; sw: number }

/** Everything above the strap for the Citizen Promaster Diver Eco-Drive BN0156-05E. */
export function bn015605eSVG(o: Bn015605eOptions) {
  const { D, LL, lw, id, L, outline } = o;
  const d = bn015605eCase(D, LL, lw), u = D / SPEC_D, m = L.caseColor;
  let s = outline ? '' : defs(id, L);
  // Case body.
  s += `<path d="${d}" fill="${outline ? 'none' : `url(#${id}pc)`}" ${outline ? o.stroke : `stroke="${shade(m, -.48)}" stroke-width=".12"`}/>`;
  if (outline) {
    return s + `<g transform="scale(${f(u)})">${crown(id, L, true, o.stroke)}<circle r="22" fill="none" ${o.stroke}/><circle r="15.35" fill="none" stroke="${o.outlineColor}" stroke-width="${f(o.sw * .6)}" stroke-dasharray="1.2 .8"/></g>`;
  }
  // Brushed tool-watch case finish, lug-top lighting, quiet flank bevel and shared bezel shadow.
  s += `<defs><clipPath id="${id}pcc"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id}pcc)">`;
  s += `<path d="${d}" fill="url(#${id}pb)"/>` + lugTopLight(id, D, LL, .78) + `<g opacity=".42">${flankBevel(id, flanks(D, LL), m)}</g>` + bezelShadow(22.1 * u) + '</g>';
  // Everything in photo millimetres (crown, bezel, dial, markers, date, print, hands, subtle crystal glare).
  s += `<g transform="scale(${f(u)})">`;
  s += crown(id, L, false, '') + bezel(id, L) + dial(id, L) + markers(id, L) + date(L) + printing() + hands(id, L);
  s += `<path d="M-12.6,-4.2A13.5,13.5 0 0 1 -4.2,-12.6A15.6,15.6 0 0 0 -12.6,-4.2Z" fill="#fff" opacity=".05"/>`;
  return s + '</g>';
}
