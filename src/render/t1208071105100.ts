import type { FullLook } from '../catalog/schema';
import { shade } from '../lib/util';
import { bezelShadow, flankBevel, lugTopLight } from './cases';
import { P } from './geom';
import { handRole } from './hands';
import { lu } from './night';
import { strokeDigits, type StrokeGlyphs } from './strokeDigits';

// Tissot Seastar 1000 Powermatic 80 40 mm (T120.807.11.051.00): 300 m Swiss automatic diver with brushed tapered lugs,
// sculpted crown guards around a fluted 3 o'clock screw-down crown, 120-tooth steel bezel with a glossy black mineral
// insert (minute hashes to 20, bold geometric 10–50 numerals and a lumed 12 triangle pip), vertically brushed grey-black
// fumé dial, applied framed Super-LumiNova dots, batons at 3 and 9, triangle at 12, framed black date at 6, faceted
// baton-pencil hands and a T-counterweight lollipop seconds hand, on a three-row steel bracelet with polished centre links.
//
// Geometry was measured on Tissot's front-on product photo at 19.525 px/mm (the scale at which the outer bezel is
// 40.0 mm across). The dial, bezel and hands are drawn in photo millimetres about the hand pivot and scaled by
// u = D / 40; the case maps onto D × LL with sx = D / 40 and sy = LL / 46. See docs/models/tissot-t120-807-11-051-00.md.

const f = (n: number) => +n.toFixed(3);
const pt = (r: number, a: number) => P(r, a).map(f).join(',');

type XY = [number, number];
const xy = ([x, y]: XY) => `${f(x)},${f(y)}`;
const dot = (x: number, y: number, r: number) =>
  `M${f(x - r)},${f(y)}a${f(r)},${f(r)} 0 1 0 ${f(2 * r)},0a${f(r)},${f(r)} 0 1 0 ${f(-2 * r)},0`;

const SPEC_D = 40, SPEC_LL = 46, CASE_R = 19.65;

const scales = (D: number, LL: number) => {
  const sx = D / SPEC_D, sy = LL / SPEC_LL;
  return { sx, sy, X: (x: number) => x * sx, Y: (y: number) => y * sy, S: ([x, y]: XY): XY => [x * sx, y * sy] };
};

/**
 * The whole case outline, closed, with lug openings exactly `lw` wide: substantial brushed lugs with angled outer tips
 * and straight tapered shoulders, circular midcase flanks at 19.65 mm, and compact sculpted crown guards flanking the
 * 3 o'clock crown recess.
 */
export function t1208071105100Case(D: number, LL: number, lw: number) {
  const { sx, X, Y, S } = scales(D, LL), H = LL / 2, slot = lw / 2;
  const rc = CASE_R * sx, rRoot = 18.6 * sx, yi = Math.sqrt(Math.max(1, rRoot * rRoot - slot * slot));
  const q = (r: number, a: number) => xy(S(P(r, a)));
  // Top-right lug: inner wall -> slightly sloped flat tip -> crisp chamfered outer corner -> straight tapered shoulder
  // down to the circular midcase at 54°.
  const tr = `M${f(slot)},${f(-yi)}V${f(-H + .3)}Q${f(slot)},${f(-H)} ${f(slot + .35)},${f(-H)}L${f(X(11.65))},${f(Y(-22.85))}`
    + `L${f(X(13.05))},${f(Y(-21.95))}Q${f(X(13.55))},${f(Y(-21.4))} ${f(X(13.8))},${f(Y(-20.1))}`
    + `L${f(X(15.45))},${f(Y(-14.0))}Q${f(X(15.85))},${f(Y(-12.6))} ${q(CASE_R, 54)}`;
  // Right flank: circular arc to 69°, compact upper crown guard swelling to x=21.1 at y=-3.25, recess at x=19.8,
  // lower crown guard mirrored, rejoining the lower circular flank at 111°.
  const right = `A${f(rc)},${f(rc)} 0 0 1 ${q(CASE_R, 69)}`
    + `C${f(X(19.45))},${f(Y(-5.9))} ${f(X(20.9))},${f(Y(-4.5))} ${f(X(21.1))},${f(Y(-3.25))}`
    + `Q${f(X(21.15))},${f(Y(-2.8))} ${f(X(20.55))},${f(Y(-2.72))}`
    + `L${f(X(19.8))},${f(Y(-2.55))}V${f(Y(2.55))}`
    + `L${f(X(20.55))},${f(Y(2.72))}Q${f(X(21.15))},${f(Y(2.8))} ${f(X(21.1))},${f(Y(3.25))}`
    + `C${f(X(20.9))},${f(Y(4.5))} ${f(X(19.45))},${f(Y(5.9))} ${q(CASE_R, 111)}`
    + `A${f(rc)},${f(rc)} 0 0 1 ${q(CASE_R, 126)}`;
  // Bottom-right lug -> bottom opening arc.
  const br = `Q${f(X(15.85))},${f(Y(12.6))} ${f(X(15.45))},${f(Y(14.0))}`
    + `L${f(X(13.8))},${f(Y(20.1))}Q${f(X(13.55))},${f(Y(21.4))} ${f(X(13.05))},${f(Y(21.95))}`
    + `L${f(X(11.65))},${f(Y(22.85))}L${f(slot + .35)},${f(H)}Q${f(slot)},${f(H)} ${f(slot)},${f(H - .3)}V${f(yi)}`
    + `A${f(rRoot)},${f(rRoot)} 0 0 1 ${f(-slot)},${f(yi)}`;
  // Left half: bottom-left lug -> smooth circular case side from 234° to 306° -> top-left lug -> top opening arc.
  const left = `V${f(H - .3)}Q${f(-slot)},${f(H)} ${f(-slot - .35)},${f(H)}L${f(X(-11.65))},${f(Y(22.85))}`
    + `L${f(X(-13.05))},${f(Y(21.95))}Q${f(X(-13.55))},${f(Y(21.4))} ${f(X(-13.8))},${f(Y(20.1))}`
    + `L${f(X(-15.45))},${f(Y(14.0))}Q${f(X(-15.85))},${f(Y(12.6))} ${q(CASE_R, 234)}`
    + `A${f(rc)},${f(rc)} 0 0 1 ${q(CASE_R, 306)}`
    + `Q${f(X(-15.85))},${f(Y(-12.6))} ${f(X(-15.45))},${f(Y(-14.0))}`
    + `L${f(X(-13.8))},${f(Y(-20.1))}Q${f(X(-13.55))},${f(Y(-21.4))} ${f(X(-13.05))},${f(Y(-21.95))}`
    + `L${f(X(-11.65))},${f(Y(-22.85))}L${f(-slot - .35)},${f(-H)}Q${f(-slot)},${f(-H)} ${f(-slot)},${f(-H + .3)}V${f(-yi)}`
    + `A${f(rRoot)},${f(rRoot)} 0 0 1 ${f(slot)},${f(-yi)}Z`;
  return tr + right + br + left;
}

/** Outer lug flanks, open, tip to shoulder on all four lugs: stroked inside the clip for the polished lug bevels. */
function flanks(D: number, LL: number) {
  const { X, Y, S } = scales(D, LL);
  const q = (r: number, a: number) => xy(S(P(r, a)));
  return `M${f(X(13.05))},${f(Y(-21.95))}Q${f(X(13.55))},${f(Y(-21.4))} ${f(X(13.8))},${f(Y(-20.1))}L${f(X(15.45))},${f(Y(-14.0))}Q${f(X(15.85))},${f(Y(-12.6))} ${q(CASE_R, 54)}`
    + `M${f(X(13.05))},${f(Y(21.95))}Q${f(X(13.55))},${f(Y(21.4))} ${f(X(13.8))},${f(Y(20.1))}L${f(X(15.45))},${f(Y(14.0))}Q${f(X(15.85))},${f(Y(12.6))} ${q(CASE_R, 126)}`
    + `M${f(X(-13.05))},${f(Y(21.95))}Q${f(X(-13.55))},${f(Y(21.4))} ${f(X(-13.8))},${f(Y(20.1))}L${f(X(-15.45))},${f(Y(14.0))}Q${f(X(-15.85))},${f(Y(12.6))} ${q(CASE_R, 234)}`
    + `M${f(X(-13.05))},${f(Y(-21.95))}Q${f(X(-13.55))},${f(Y(-21.4))} ${f(X(-13.8))},${f(Y(-20.1))}L${f(X(-15.45))},${f(Y(-14.0))}Q${f(X(-15.85))},${f(Y(-12.6))} ${q(CASE_R, 306)}`;
}

function defs(id: string, L: FullLook) {
  const m = L.caseColor;
  return `<defs><linearGradient id="${id}sc" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${shade(m, .16)}"/><stop offset=".52" stop-color="${m}"/><stop offset="1" stop-color="${shade(m, -.18)}"/></linearGradient>`
    // Fine vertical brushing along the lug tops and case body.
    + `<pattern id="${id}sb" patternUnits="userSpaceOnUse" width=".42" height="2"><path d="M.08,0V2M.26,0V2" stroke="#fff" stroke-width=".045" opacity=".18"/><path d="M.17,0V2" stroke="#4c5054" stroke-width=".035" opacity=".11"/></pattern>`
    // Polished steel for bezel teeth, rim and crown cap.
    + `<linearGradient id="${id}sp" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f8f9f9"/><stop offset=".28" stop-color="${shade(m, .32)}"/><stop offset=".54" stop-color="${shade(m, -.28)}"/><stop offset=".78" stop-color="${shade(m, .3)}"/><stop offset="1" stop-color="${shade(m, -.18)}"/></linearGradient>`
    // Crown barrel: cylindrical lighting across its diameter.
    + `<linearGradient id="${id}sy" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${shade(m, -.46)}"/><stop offset=".24" stop-color="${shade(m, .45)}"/><stop offset=".5" stop-color="#f9fafa"/><stop offset=".76" stop-color="${shade(m, .04)}"/><stop offset="1" stop-color="${shade(m, -.48)}"/></linearGradient>`
    // Vertically brushed grey-black fumé dial: gunmetal charcoal centre darkening smoothly to deep black near the markers.
    + `<radialGradient id="${id}sd" cx=".5" cy=".48" r=".52"><stop stop-color="${shade(L.dial, .32)}"/><stop offset=".48" stop-color="${shade(L.dial, .1)}"/><stop offset=".8" stop-color="${shade(L.dial, -.32)}"/><stop offset="1" stop-color="#090a0c"/></radialGradient>`
    // Fine silky vertical brushing across the fumé dial face (quiet at normal and thumbnail size).
    + `<pattern id="${id}sv" patternUnits="userSpaceOnUse" width=".38" height="4"><path d="M.06,0V4M.24,0V4" stroke="#fff" stroke-width=".035" opacity=".07"/><path d="M.15,0V4M.33,0V4" stroke="#000" stroke-width=".045" opacity=".14"/></pattern>`
    // Sloped dark chapter ring / flange.
    + `<radialGradient id="${id}sf" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="15.15"><stop offset=".88" stop-color="#131517"/><stop offset=".94" stop-color="#2a2d30"/><stop offset="1" stop-color="#17191c"/></radialGradient>`
    // Cool white Super-LumiNova fill.
    + `<radialGradient id="${id}sl" cx=".4" cy=".35" r=".8"><stop stop-color="${shade(L.lume, .04)}"/><stop offset="1" stop-color="${shade(L.lume, -.07)}"/></radialGradient>`
    // Polished rhodium marker frames and hands.
    + `<linearGradient id="${id}sm" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fcfdfd"/><stop offset=".48" stop-color="${shade(L.handColor, .1)}"/><stop offset="1" stop-color="${shade(L.handColor, -.36)}"/></linearGradient>`
    // Glossy mineral glass bezel sheen: soft upper-left and lower-right reflections over the black insert.
    + `<linearGradient id="${id}sg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".2"/><stop offset=".32" stop-color="#fff" stop-opacity=".02"/><stop offset=".68" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".14"/></linearGradient>`
    + `<radialGradient id="${id}sr" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="19.15"><stop offset=".79" stop-color="#000" stop-opacity=".35"/><stop offset=".84" stop-color="#000" stop-opacity="0"/><stop offset=".96" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient></defs>`;
}

/**
 * The screw-down crown at 3 o'clock: a fluted cylindrical barrel 5.8 mm tall from the recess at 19.8 to 22.65 mm,
 * stepping to a rounded chamfered end at 23.35 mm. Drawn in photo mm, scaled with the case.
 */
function crown(id: string, L: FullLook, outline: boolean, stroke: string) {
  const m = L.caseColor;
  const body = 'M19.8,-2.9H22.55Q23.02,-2.9 23.18,-2.2L23.35,-1.55V1.55L23.18,2.2Q23.02,2.9 22.55,2.9H19.8Z';
  if (outline) return `<path d="${body}" fill="none" ${stroke}/>`;
  let s = `<path d="${body}" fill="#000" opacity=".2" transform="translate(.14 .2)"/>`;
  s += `<rect x="19.55" y="-2.6" width=".55" height="5.2" fill="${shade(m, -.64)}"/>`;
  s += `<path d="${body}" fill="url(#${id}sy)" stroke="${shade(m, -.5)}" stroke-width=".08"/>`;
  // Fine horizontal knurling flutes along the barrel.
  let grooves = '', ridges = '';
  for (let i = -3; i <= 3; i++) {
    const y = i * .75;
    grooves += `M20.05,${f(y + .32)}H22.62`;
    ridges += `M20.05,${f(y - .08)}H22.55`;
  }
  s += `<path d="${grooves}" stroke="#2f353b" stroke-width=".26" opacity=".74"/><path d="${ridges}" stroke="#fff" stroke-width=".15" opacity=".62"/>`;
  s += `<path d="M22.62,-2.88V2.88" stroke="${shade(m, -.5)}" stroke-width=".1"/><path d="M22.66,-2.42L23.06,-2L23.28,-1.48V1.48L23.06,2L22.66,2.42Z" fill="#fff" opacity=".24"/>`;
  return s;
}

/**
 * Tissot Seastar 1000 bezel numerals (10, 20, 30, 40, 50): bold, wide geometric sans-serif with smooth rounded bowls,
 * a 1 with a crisp upper-left serif flag, and a closed angled 4. Centrelines in a box 1 tall for strokeDigits.
 */
const BEZEL_DIGITS: StrokeGlyphs = {
  '0': ['M.38,0L.66,0C.96,0 1.04,.22 1.04,.5C1.04,.78 .96,1 .66,1L.38,1C.08,1 0,.78 0,.5C0,.22 .08,0 .38,0Z', 1.04],
  '1': ['M.06,.2L.46,0L.46,1', .62],
  '2': ['M.04,.25C.08,.06 .26,0 .54,0C.86,0 1.02,.1 1.02,.28C1.02,.46 .76,.58 .04,1L1.04,1', 1.04],
  '3': ['M.06,.16C.16,.04 .34,0 .54,0C.84,0 1,.1 1,.25C1,.4 .8,.48 .48,.48C.84,.48 1.02,.58 1.02,.74C1.02,.9 .84,1 .52,1C.28,1 .12,.94 .04,.84', 1.02],
  '4': ['M.74,1L.74,0L.02,.68L1.04,.68', 1.04],
  '5': ['M.98,0L.12,0L.06,.45C.22,.39 .38,.37 .56,.37C.86,.37 1.04,.48 1.04,.68C1.04,.88 .86,1 .52,1C.28,1 .12,.94 .04,.84', 1.04],
};

/** Radial rectangle w wide from radius r0 to r1 along clock angle a. */
const radBar = (a: number, w: number, r0: number, r1: number) => {
  const p0 = P(r0, a), p1 = P(r1, a), nx = Math.cos(a * Math.PI / 180) * w / 2, ny = Math.sin(a * Math.PI / 180) * w / 2;
  return `M${f(p0[0] - nx)},${f(p0[1] - ny)}L${f(p1[0] - nx)},${f(p1[1] - ny)}L${f(p1[0] + nx)},${f(p1[1] + ny)}L${f(p0[0] + nx)},${f(p0[1] + ny)}Z`;
};

/**
 * The unidirectional bezel: 120-tooth steel outer edge (19.35 to 20.0 mm), glossy black mineral insert (15.35 to
 * 19.15 mm) with crisp silver-white 12 triangle and recessed lumed pip, single-minute bars through 20, bold 5-minute
 * batons at 5, 15, 25, 35, 45 and 55, wide bold geometric 10–50 numerals, and a slim polished inner steel ring framing
 * the crystal.
 */
function bezel(id: string, L: FullLook) {
  const m = L.caseColor, ink = L.bezelText;
  let teeth = '';
  for (let i = 0; i < 120; i++) {
    const a = i * 3;
    teeth += `M${pt(19.45, a - 1.5)}L${pt(20.0, a - .7)}A20,20 0 0 1 ${pt(20.0, a + .7)}L${pt(19.45, a + 1.5)}Z`;
  }
  let s = `<circle r="19.55" fill="${shade(m, -.48)}"/><path d="${teeth}" fill="url(#${id}sp)" stroke="${shade(m, -.5)}" stroke-width=".04"/>`;
  s += `<circle r="19.35" fill="url(#${id}sp)" stroke="${shade(m, -.42)}" stroke-width=".08"/>`;
  // Glossy black mineral insert.
  s += `<circle r="19.15" fill="${L.bezel}"/><circle r="19.15" fill="url(#${id}sg)"/><circle r="19.15" fill="url(#${id}sr)"/>`;
  // Subtle curved studio reflection across the upper-left and lower-right mineral surface.
  const arc = (a0: number, a1: number) => `M${pt(19.1, a0)}A19.1,19.1 0 0 1 ${pt(19.1, a1)}L${pt(15.35, a1)}A15.35,15.35 0 0 0 ${pt(15.35, a0)}Z`;
  s += `<path d="${arc(250, 338)}" fill="#fff" opacity=".065"/><path d="${arc(95, 145)}" fill="#fff" opacity=".05"/>`;
  // Graduations: thin minute bars from 1 to 19 biased slightly outward, bold batons at 5, 15, 25, 35, 45, 55.
  let bars = '', ticks = '';
  for (let mnt = 1; mnt < 60; mnt++) {
    const a = mnt * 6;
    if (mnt % 10 === 0) continue;
    if (mnt % 5 === 0) {
      bars += radBar(a, .72, 15.72, 18.68);
    } else if (mnt < 20) {
      ticks += radBar(a, .26, 16.3, 18.38);
    }
  }
  // Bold wide geometric 10–50 numerals oriented tangentially (tops outward).
  let figs = '';
  for (let mnt = 10; mnt < 60; mnt += 10) {
    figs += `<path d="${strokeDigits(String(mnt), 0, -17.22, 2.08, 1.06, .28, BEZEL_DIGITS)}" transform="rotate(${mnt * 6})"/>`;
  }
  // 12 o'clock inverted triangle with recessed lumed pip seated high inside it.
  s += `<path d="${bars}${ticks}M-1.62,-18.68H1.62L0,-15.92Z" fill="${ink}"/>`;
  s += `<g fill="none" stroke="${ink}" stroke-width=".5" stroke-linecap="round" stroke-linejoin="round">${figs}</g>`;
  s += `<circle cy="-17.92" r=".66" fill="${shade(m, -.28)}" stroke="#222528" stroke-width=".06"/><circle cy="-17.92" r=".52" fill="url(#${id}sl)"${lu('bezel')}/>`;
  // Thin inner polished steel bezel ring framing the sapphire crystal.
  s += `<circle r="15.35" fill="#0d0e10"/><circle r="15.22" fill="none" stroke="url(#${id}sp)" stroke-width=".22" opacity=".82"/>`;
  return s;
}

/**
 * The sloped dark chapter ring (13.65 to 15.15 mm) with crisp white minute dashes (thicker at 5-minute marks, omitted
 * beside SWISS MADE at 6) and the vertically brushed grey-black fumé dial inside it.
 */
function dial(id: string) {
  let s = `<circle r="15.15" fill="url(#${id}sf)"/>`;
  s += `<circle r="13.65" fill="url(#${id}sd)"/><circle r="13.65" fill="url(#${id}sv)"/>`;
  // Subtle dark ring where the chapter ring meets the dial.
  s += `<circle r="13.65" fill="none" stroke="#000" stroke-width=".22" opacity=".45"/>`;
  let minor = '', major = '';
  for (let i = 0; i < 60; i++) {
    if (i === 28 || i === 29 || i === 31 || i === 32) continue;
    const a = i * 6;
    if (i % 5 === 0) {
      major += radBar(a, i === 30 ? .36 : .28, 13.85, 14.72);
    } else {
      minor += `M${pt(13.9, a)}L${pt(14.62, a)}`;
    }
  }
  s += `<path d="${minor}" stroke="#e2e6ea" stroke-width=".17" opacity=".88"/><path d="${major}" fill="#edf0f2" opacity=".95"/>`;
  // SWISS and MADE flanking the 6 o'clock tick on the chapter ring.
  const fnt = `font-family="Arimo,Helvetica,Arial,sans-serif" fill="#dce1e5" text-anchor="middle"`;
  s += `<text x="-2.4" y="14.48" ${fnt} font-size=".72" letter-spacing=".06" transform="rotate(9 -2.4 14.48)">SWISS</text>`;
  s += `<text x="2.4" y="14.48" ${fnt} font-size=".72" letter-spacing=".06" transform="rotate(-9 2.4 14.48)">MADE</text>`;
  return s;
}

/**
 * Applied rhodium-framed Super-LumiNova hour markers (inverted triangle at 12, rectangular batons at 3 and 9, circular
 * dots at the other hours), framed black date window at 6, and dial printing (TISSOT 1853, SEASTAR, POWERMATIC 80,
 * 30 bar (300m / 1000 ft)).
 */
function markersAndText(id: string, L: FullLook) {
  const frame = `url(#${id}sm)`, lume = `url(#${id}sl)`, rim = shade(L.handColor, -.5);
  let s = '';
  // 12 o'clock inverted triangle.
  s += `<path d="M-1.78,-12.85H1.78L0,-9.75Z" fill="#000" opacity=".32" transform="translate(.14 .18)"/>`;
  s += `<path d="M-1.78,-12.85H1.78L0,-9.75Z" fill="${frame}" stroke="${rim}" stroke-width=".09" stroke-linejoin="round"/>`;
  s += `<path d="M-1.32,-12.56H1.32L0,-10.26Z" fill="${lume}"${lu('indices')}/>`;
  // 3 and 9 o'clock horizontal rectangular batons.
  for (const sx of [-1, 1]) {
    const x0 = sx < 0 ? -12.85 : 9.65;
    s += `<rect x="${f(x0)}" y="-.82" width="3.2" height="1.64" rx=".16" fill="#000" opacity=".3" transform="translate(.12 .16)"/>`;
    s += `<rect x="${f(x0)}" y="-.82" width="3.2" height="1.64" rx=".16" fill="${frame}" stroke="${rim}" stroke-width=".09"/>`;
    s += `<rect x="${f(x0 + .28)}" y="-.54" width="2.64" height="1.08" rx=".08" fill="${lume}"${lu('indices')}/>`;
  }
  // 1, 2, 4, 5, 7, 8, 10, 11 o'clock circular dots.
  let dotSh = '', dotFr = '', dotLu = '';
  for (const h of [1, 2, 4, 5, 7, 8, 10, 11]) {
    const [x, y] = P(11.65, h * 30);
    dotSh += dot(x + .12, y + .16, 1.06);
    dotFr += dot(x, y, 1.06);
    dotLu += dot(x, y, .78);
  }
  s += `<path d="${dotSh}" fill="#000" opacity=".3"/><path d="${dotFr}" fill="${frame}" stroke="${rim}" stroke-width=".09"/><path d="${dotLu}" fill="${lume}"${lu('indices')}/>`;
  // 6 o'clock vertical rectangular framed date window (black wheel, white '8').
  s += `<rect x="-1.68" y="8.42" width="3.36" height="3.98" rx=".2" fill="${frame}" stroke="${rim}" stroke-width=".09"/>`;
  s += `<rect x="-1.32" y="8.78" width="2.64" height="3.26" rx=".08" fill="#0c0d0f" stroke="#2d3034" stroke-width=".08"/>`;
  s += `<text y="11.24" font-family="Arimo,Helvetica,Arial,sans-serif" font-size="2.55" font-weight="600" fill="#f2f4f6" text-anchor="middle">8</text>`;
  // Upper dial printing: TISSOT / 1853.
  const fnt = `font-family="Arimo,Helvetica,Arial,sans-serif" text-anchor="middle"`;
  s += `<text y="-7.32" ${fnt} font-size="1.62" font-weight="700" letter-spacing=".24" fill="#f0f3f5">TISSOT</text>`;
  s += `<text y="-5.85" ${fnt} font-size="1.12" font-weight="400" letter-spacing=".14" fill="#dce1e5">1853</text>`;
  // Lower dial printing: SEASTAR / POWERMATIC 80 / 30 bar (300m / 1000 ft).
  s += `<text y="5.02" ${fnt} font-size=".96" font-weight="700" letter-spacing=".36" fill="#eef1f3">SEASTAR</text>`;
  s += `<text y="6.15" ${fnt} font-size=".78" font-weight="600" letter-spacing=".12" fill="#dde2e6">POWERMATIC 80</text>`;
  s += `<text y="7.22" ${fnt} font-size=".62" font-weight="400" letter-spacing=".04" fill="#cfd5da">30 bar (300m / 1000 ft)</text>`;
  return s;
}

/**
 * Faceted baton-pencil hour and minute hands with broad bright Super-LumiNova inlays, and the slim seconds needle with
 * Tissot's T-shaped counterweight and outer lumed lollipop dot. Drawn at the photo's 10:08:37 pose (304°, 50°, 221°).
 */
function hands(id: string, L: FullLook) {
  const m = L.handColor, rim = shade(m, -.48), hi = shade(m, .28), lo = shade(m, -.22), lume = `url(#${id}sl)`;
  // Hour hand: broad parallel-sided baton with a crisp chamfered tip to -8.75 mm.
  const hBody = 'M-.76,1.8L-.98,-7.6L-.42,-8.75H.42L.98,-7.6L.76,1.8Z';
  const hLeft = 'M0,1.8L-.76,1.8L-.98,-7.6L-.42,-8.75L0,-8.75Z';
  const hRight = 'M0,1.8L.76,1.8L.98,-7.6L.42,-8.75L0,-8.75Z';
  const hLume = 'M-.62,-1.9L-.72,-7.45L-.24,-8.25H.24L.72,-7.45L.62,-1.9Z';
  const hour = `<g ${handRole('hour')}transform="rotate(304)">`
    + `<path d="${hBody}" fill="#000" opacity=".28" transform="translate(.22 .3)"/>`
    + `<path d="${hLeft}" fill="${hi}"/><path d="${hRight}" fill="${lo}"/>`
    + `<path d="${hBody}" fill="none" stroke="${rim}" stroke-width=".09" stroke-linejoin="round"/>`
    + `<path d="${hLume}" fill="${lume}"${lu('hands')}/></g>`;

  // Minute hand: long sleek parallel-sided baton with a chamfered tip to -13.55 mm.
  const mBody = 'M-.6,2.0L-.78,-12.35L-.3,-13.55H.3L.78,-12.35L.6,2.0Z';
  const mLeft = 'M0,2.0L-.6,2.0L-.78,-12.35L-.3,-13.55L0,-13.55Z';
  const mRight = 'M0,2.0L.6,2.0L.78,-12.35L.3,-13.55L0,-13.55Z';
  const mLume = 'M-.46,-2.05L-.55,-12.2L-.18,-13.05H.18L.55,-12.2L.46,-2.05Z';
  const minute = `<g ${handRole('minute')}transform="rotate(50)">`
    + `<path d="${mBody}" fill="#000" opacity=".28" transform="translate(.24 .32)"/>`
    + `<path d="${mLeft}" fill="${hi}"/><path d="${mRight}" fill="${lo}"/>`
    + `<path d="${mBody}" fill="none" stroke="${rim}" stroke-width=".09" stroke-linejoin="round"/>`
    + `<path d="${mLume}" fill="${lume}"${lu('hands')}/></g>`;

  // Seconds hand: slender silver needle, Tissot 'T' counterweight at tail, and outer lumed lollipop dot at -11.9 mm.
  const secPath = 'M-.24,3.15H-1.22V3.92H1.22V3.15H.24L.14,-13.9H-.14Z';
  const second = `<g ${handRole('second')}transform="rotate(221)">`
    + `<g opacity=".26" transform="translate(.26 .34)"><path d="${secPath}" fill="#000"/><circle cy="-11.9" r=".7" fill="#000"/></g>`
    + `<path d="${secPath}" fill="url(#${id}sm)" stroke="${rim}" stroke-width=".06" stroke-linejoin="round"/>`
    + `<circle cy="-11.9" r=".7" fill="url(#${id}sm)" stroke="${rim}" stroke-width=".07"/>`
    + `<circle cy="-11.9" r=".48" fill="${lume}"${lu('seconds')}/>`
    + `<circle r=".84" fill="url(#${id}sm)" stroke="${rim}" stroke-width=".08"/><circle r=".32" fill="${shade(m, -.35)}"/></g>`;

  return hour + minute + second;
}

export interface T1208071105100Options {
  D: number;
  LL: number;
  lw: number;
  id: string;
  L: FullLook;
  outline: boolean;
  stroke: string;
  outlineColor: string;
  sw: number;
}

/** Complete Tissot Seastar 1000 Powermatic 80 40 mm illustration, in mm, centred on the dial at (0, 0). */
export function t1208071105100SVG({ D, LL, lw, id, L, outline, stroke, outlineColor, sw }: T1208071105100Options) {
  const u = D / SPEC_D, d = t1208071105100Case(D, LL, lw);
  if (outline) {
    return `<g transform="scale(${f(u)})">${crown(id, L, true, stroke)}</g>`
      + `<path d="${d}" fill="none" ${stroke}/>`
      + `<circle r="${f(20 * u)}" fill="none" ${stroke}/>`
      + `<circle r="${f(15.2 * u)}" fill="none" stroke="${outlineColor}" stroke-width="${f(sw * .6)}" stroke-dasharray="1.2 .8"/>`;
  }
  const m = L.caseColor;
  let s = defs(id, L);
  // Crown sits behind the case so the guards overlap its root cleanly.
  s += `<g transform="scale(${f(u)})">${crown(id, L, false, stroke)}</g>`;
  // Case body + finish inside its clip path.
  s += `<path d="${d}" fill="url(#${id}sc)" stroke="${shade(m, -.42)}" stroke-width=".2"/>`;
  s += `<defs><clipPath id="${id}scc"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id}scc)">`;
  s += `<path d="${d}" fill="url(#${id}sb)"/>`;
  s += lugTopLight(id, D, LL);
  s += flankBevel(id, flanks(D, LL), m);
  s += bezelShadow(20.1 * u) + '</g>';
  // Bezel, dial, markers, hands and subtle crystal highlight in photo mm scaled by u.
  s += `<g transform="scale(${f(u)})">${bezel(id, L)}${dial(id)}${markersAndText(id, L)}${hands(id, L)}`;
  s += `<path d="M-11.2,-9.6A14.8,14.8 0 0 1 9.6,-11.2" fill="none" stroke="#fff" stroke-width=".75" stroke-linecap="round" opacity=".09"/>`;
  return s + '</g>';
}
