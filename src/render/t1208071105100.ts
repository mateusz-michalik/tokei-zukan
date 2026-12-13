import type { FullLook } from '../catalog/schema';
import { shade } from '../lib/util';
import { bezelShadow, lugTopLight } from './cases';
import { P } from './geom';
import { handRole } from './hands';
import { lu } from './night';
import { strokeDigits, type StrokeGlyphs } from './strokeDigits';

// Tissot Seastar 1000 Powermatic 80 40 mm (T120.807.11.051.00): 300 m Swiss automatic diver with brushed tapered lugs,
// compact sculpted crown guards around a fluted 3 o'clock screw-down crown, 120-tooth steel bezel with a glossy black
// mineral insert (minute hashes to 20, bold geometric 10–50 numerals and a lumed 12 triangle pip), vertically brushed
// gunmetal-to-black fumé dial, applied rhodium-framed Super-LumiNova dots, batons at 3 and 9, triangle at 12, stepped
// framed black date at 6, broad faceted baton hands and a T-counterweight lollipop seconds hand, on a three-row steel
// bracelet with wide polished centre links.
//
// Geometry was measured on Tissot's front-on product photo (outer bezel = 40.0 mm across). The dial, bezel and hands
// are drawn in photo millimetres about the hand pivot and scaled by u = D / 40; the case maps onto D × LL with
// sx = D / 40 and sy = LL / 46. See docs/models/tissot-t120-807-11-051-00.md.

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
 * The whole case outline, closed, with lug openings exactly `lw` wide: substantial vertically brushed lugs with gently
 * sloped tips, smooth outer corners and crisp straight tapered shoulders meeting the circular midcase at 53°, plus
 * compact sculpted crown guards hugging the 3 o'clock recess (73.5°–106.5°, peaking at 21.1 mm).
 */
export function t1208071105100Case(D: number, LL: number, lw: number) {
  const { sx, X, Y, S } = scales(D, LL), H = LL / 2, slot = lw / 2;
  const rc = CASE_R * sx, rRoot = 18.6 * sx, yi = Math.sqrt(Math.max(1, rRoot * rRoot - slot * slot));
  const q = (r: number, a: number) => xy(S(P(r, a)));
  // Top-right lug: inner wall -> gently sloped lug tip -> smooth rounded corner -> straight tapered shoulder into midcase.
  const tr = `M${f(slot)},${f(-yi)}V${f(-H + .28)}Q${f(slot)},${f(-H)} ${f(slot + .32)},${f(-H)}L${f(X(12.2))},${f(Y(-22.45))}`
    + `Q${f(X(12.95))},${f(Y(-22.2))} ${f(X(13.25))},${f(Y(-21.1))}`
    + `L${f(X(15.2))},${f(Y(-13.8))}Q${f(X(15.55))},${f(Y(-12.55))} ${q(CASE_R, 53)}`;
  // Right flank: circular arc to 73.5°, compact upper crown guard curving out to (21.1, -3.25), recess at x=19.8,
  // lower crown guard mirrored, rejoining the lower circular flank at 106.5°.
  const right = `A${f(rc)},${f(rc)} 0 0 1 ${q(CASE_R, 73.5)}`
    + `C${f(X(19.65))},${f(Y(-4.9))} ${f(X(20.9))},${f(Y(-4.15))} ${f(X(21.1))},${f(Y(-3.25))}`
    + `Q${f(X(21.15))},${f(Y(-2.78))} ${f(X(20.55))},${f(Y(-2.68))}`
    + `L${f(X(19.8))},${f(Y(-2.45))}V${f(Y(2.45))}`
    + `L${f(X(20.55))},${f(Y(2.68))}Q${f(X(21.15))},${f(Y(2.78))} ${f(X(21.1))},${f(Y(3.25))}`
    + `C${f(X(20.9))},${f(Y(4.15))} ${f(X(19.65))},${f(Y(4.9))} ${q(CASE_R, 106.5)}`
    + `A${f(rc)},${f(rc)} 0 0 1 ${q(CASE_R, 127)}`;
  // Bottom-right lug -> bottom opening arc.
  const br = `Q${f(X(15.55))},${f(Y(12.55))} ${f(X(15.2))},${f(Y(13.8))}`
    + `L${f(X(13.25))},${f(Y(21.1))}Q${f(X(12.95))},${f(Y(22.2))} ${f(X(12.2))},${f(Y(22.45))}`
    + `L${f(slot + .32)},${f(H)}Q${f(slot)},${f(H)} ${f(slot)},${f(H - .28)}V${f(yi)}`
    + `A${f(rRoot)},${f(rRoot)} 0 0 1 ${f(-slot)},${f(yi)}`;
  // Left half: bottom-left lug -> smooth circular case side from 233° to 307° -> top-left lug -> top opening arc.
  const left = `V${f(H - .28)}Q${f(-slot)},${f(H)} ${f(-slot - .32)},${f(H)}L${f(X(-12.2))},${f(Y(22.45))}`
    + `Q${f(X(-12.95))},${f(Y(22.2))} ${f(X(-13.25))},${f(Y(21.1))}`
    + `L${f(X(-15.2))},${f(Y(13.8))}Q${f(X(-15.55))},${f(Y(12.55))} ${q(CASE_R, 233)}`
    + `A${f(rc)},${f(rc)} 0 0 1 ${q(CASE_R, 307)}`
    + `Q${f(X(-15.55))},${f(Y(-12.55))} ${f(X(-15.2))},${f(Y(-13.8))}`
    + `L${f(X(-13.25))},${f(Y(-21.1))}Q${f(X(-12.95))},${f(Y(-22.2))} ${f(X(-12.2))},${f(Y(-22.45))}`
    + `L${f(-slot - .32)},${f(-H)}Q${f(-slot)},${f(-H)} ${f(-slot)},${f(-H + .28)}V${f(-yi)}`
    + `A${f(rRoot)},${f(rRoot)} 0 0 1 ${f(slot)},${f(-yi)}Z`;
  return tr + right + br + left;
}

/** Outer lug flanks, open, tip corner to shoulder on all four lugs: stroked inside the clip for a tight outer chamfer. */
function flanks(D: number, LL: number) {
  const { X, Y, S } = scales(D, LL);
  const q = (r: number, a: number) => xy(S(P(r, a)));
  return `M${f(X(12.2))},${f(Y(-22.45))}Q${f(X(12.95))},${f(Y(-22.2))} ${f(X(13.25))},${f(Y(-21.1))}L${f(X(15.2))},${f(Y(-13.8))}Q${f(X(15.55))},${f(Y(-12.55))} ${q(CASE_R, 53)}`
    + `M${f(X(12.2))},${f(Y(22.45))}Q${f(X(12.95))},${f(Y(22.2))} ${f(X(13.25))},${f(Y(21.1))}L${f(X(15.2))},${f(Y(13.8))}Q${f(X(15.55))},${f(Y(12.55))} ${q(CASE_R, 127)}`
    + `M${f(X(-12.2))},${f(Y(22.45))}Q${f(X(-12.95))},${f(Y(22.2))} ${f(X(-13.25))},${f(Y(21.1))}L${f(X(-15.2))},${f(Y(13.8))}Q${f(X(-15.55))},${f(Y(12.55))} ${q(CASE_R, 233)}`
    + `M${f(X(-12.2))},${f(Y(-22.45))}Q${f(X(-12.95))},${f(Y(-22.2))} ${f(X(-13.25))},${f(Y(-21.1))}L${f(X(-15.2))},${f(Y(-13.8))}Q${f(X(-15.55))},${f(Y(-12.55))} ${q(CASE_R, 307)}`;
}

/** Lug tip edges for subtle end-face shading, matching the case silhouette. */
function tipEdges(D: number, LL: number, lw: number) {
  const { X, Y } = scales(D, LL), H = LL / 2, slot = lw / 2;
  let d = '';
  for (const v of [-1, 1]) for (const h of [-1, 1]) {
    d += `M${f(h * slot)},${f(v * H)}L${f(h * X(12.2))},${f(v * Y(22.45))}`;
  }
  return d;
}

function defs(id: string, L: FullLook) {
  const m = L.caseColor;
  const g1a = P(17.3, 250), g1b = P(17.3, 344);
  const g2a = P(17.3, 86), g2b = P(17.3, 152);
  return `<defs><linearGradient id="${id}sc" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${shade(m, .12)}"/><stop offset=".5" stop-color="${shade(m, -.06)}"/><stop offset="1" stop-color="${shade(m, -.22)}"/></linearGradient>`
    // Crisp vertical brushing along the lug tops and case body.
    + `<pattern id="${id}sb" patternUnits="userSpaceOnUse" width=".48" height="3"><path d="M.08,0V3M.29,0V3" stroke="#fff" stroke-width=".045" opacity=".2"/><path d="M.18,0V3M.4,0V3" stroke="#3c4044" stroke-width=".04" opacity=".16"/></pattern>`
    // Polished steel for bezel teeth, rim and crown guard chamfer.
    + `<linearGradient id="${id}sp" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fafbfb"/><stop offset=".26" stop-color="${shade(m, .36)}"/><stop offset=".52" stop-color="${shade(m, -.36)}"/><stop offset=".76" stop-color="${shade(m, .34)}"/><stop offset="1" stop-color="${shade(m, -.22)}"/></linearGradient>`
    // Crown barrel: cylindrical gunmetal-steel lighting across its diameter.
    + `<linearGradient id="${id}sy" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${shade(m, -.6)}"/><stop offset=".22" stop-color="${shade(m, .16)}"/><stop offset=".44" stop-color="${shade(m, .48)}"/><stop offset=".7" stop-color="${shade(m, -.24)}"/><stop offset="1" stop-color="${shade(m, -.64)}"/></linearGradient>`
    // Vertically brushed gunmetal-charcoal dial base (respects L.dial; smooth horizontal metallic sheen under the fumé vignette).
    + `<linearGradient id="${id}sd" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${shade(L.dial, .2)}"/><stop offset=".28" stop-color="${shade(L.dial, .38)}"/><stop offset=".5" stop-color="${shade(L.dial, .42)}"/><stop offset=".74" stop-color="${shade(L.dial, .37)}"/><stop offset="1" stop-color="${shade(L.dial, .18)}"/></linearGradient>`
    // Silky vertical brushed grain across the dial: staggered fine hairlines in 5 compound paths inside one tile.
    + `<pattern id="${id}sv" patternUnits="userSpaceOnUse" width="3.6" height="10">`
    + `<path d="M.14,0V10M.68,0V10M1.32,0V10M1.96,0V10M2.62,0V10M3.24,0V10" stroke="#fff" stroke-width=".05" opacity=".15"/>`
    + `<path d="M.42,0V10M1.02,0V10M1.64,0V10M2.28,0V10M2.92,0V10M3.5,0V10" stroke="#000" stroke-width=".06" opacity=".28"/>`
    + `<path d="M.26,1V7.5M.86,3V9.5M1.48,.5V6.5M2.12,2.5V9M2.78,0V5.5M3.38,4V10" stroke="#fff" stroke-width=".07" opacity=".13"/>`
    + `<path d="M.55,2V8.5M1.18,0V6M1.8,3.5V10M2.45,1V7.5M3.08,2.5V8.5" stroke="#000" stroke-width=".09" opacity=".3"/>`
    + `<path d="M.05,4V9M1.72,1.5V6.5M2.36,5V10M3.15,0V4.5" stroke="#dfe4e8" stroke-width=".045" opacity=".13"/></pattern>`
    // Fumé vignette laid over the brushed dial: clear gunmetal across the centre, darkening smoothly to deep black at the rim.
    + `<radialGradient id="${id}sfv" gradientUnits="userSpaceOnUse" cx="0" cy="-.2" r="13.65"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#000" stop-opacity=".06"/><stop offset=".75" stop-color="#060708" stop-opacity=".34"/><stop offset=".91" stop-color="#050607" stop-opacity=".72"/><stop offset="1" stop-color="#040506" stop-opacity=".9"/></radialGradient>`
    // Sloped charcoal chapter ring / flange: visibly lighter than the jet-black bezel insert and outer dial rim.
    + `<radialGradient id="${id}sf" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="15.28"><stop offset=".88" stop-color="#222427"/><stop offset=".92" stop-color="#44474b"/><stop offset=".975" stop-color="#3a3d41"/><stop offset="1" stop-color="#1d1f22"/></radialGradient>`
    // Cool white Super-LumiNova fill.
    + `<radialGradient id="${id}sl" cx=".4" cy=".35" r=".8"><stop stop-color="${shade(L.lume, .05)}"/><stop offset="1" stop-color="${shade(L.lume, -.05)}"/></radialGradient>`
    // Bright polished rhodium for marker frames, date surround and seconds hand.
    + `<linearGradient id="${id}sm" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffffff"/><stop offset=".36" stop-color="${shade(L.handColor, .18)}"/><stop offset=".68" stop-color="${shade(L.handColor, -.24)}"/><stop offset="1" stop-color="${shade(L.handColor, .14)}"/></linearGradient>`
    // Smooth studio reflections across the glossy black mineral bezel insert (aligned to each sector's chord so ends fade cleanly to 0).
    + `<linearGradient id="${id}sg1" gradientUnits="userSpaceOnUse" x1="${f(g1a[0])}" y1="${f(g1a[1])}" x2="${f(g1b[0])}" y2="${f(g1b[1])}"><stop stop-color="#d8dde2" stop-opacity="0"/><stop offset=".25" stop-color="#d8dde2" stop-opacity=".17"/><stop offset=".75" stop-color="#c6ccd2" stop-opacity=".14"/><stop offset="1" stop-color="#c6ccd2" stop-opacity="0"/></linearGradient>`
    + `<linearGradient id="${id}sg2" gradientUnits="userSpaceOnUse" x1="${f(g2a[0])}" y1="${f(g2a[1])}" x2="${f(g2b[0])}" y2="${f(g2b[1])}"><stop stop-color="#d8dde2" stop-opacity="0"/><stop offset=".25" stop-color="#d8dde2" stop-opacity=".13"/><stop offset=".75" stop-color="#c6ccd2" stop-opacity=".11"/><stop offset="1" stop-color="#c6ccd2" stop-opacity="0"/></linearGradient></defs>`;
}

/**
 * The screw-down crown at 3 o'clock: a compact fluted barrel 5.3 mm tall from the recess at 19.8 to 22.5 mm, stepping
 * to a chamfered rounded end cap at 23.35 mm. Drawn in photo mm, scaled with the case.
 */
function crown(id: string, L: FullLook, outline: boolean, stroke: string) {
  const m = L.caseColor;
  const body = 'M19.8,-2.65H22.4Q22.92,-2.65 23.12,-1.95L23.35,-1.25V1.25L23.12,1.95Q22.92,2.65 22.4,2.65H19.8Z';
  if (outline) return `<path d="${body}" fill="none" ${stroke}/>`;
  let s = `<path d="${body}" fill="#000" opacity=".22" transform="translate(.12 .18)"/>`;
  s += `<rect x="19.55" y="-2.4" width=".55" height="4.8" fill="${shade(m, -.68)}"/>`;
  s += `<path d="${body}" fill="url(#${id}sy)" stroke="${shade(m, -.56)}" stroke-width=".08"/>`;
  // Fine horizontal grip flutes along the crown barrel.
  let grooves = '', ridges = '';
  for (let i = -4; i <= 4; i++) {
    const y = i * .54;
    grooves += `M20.05,${f(y + .22)}H22.52`;
    ridges += `M20.05,${f(y - .06)}H22.44`;
  }
  s += `<path d="${grooves}" stroke="#23272b" stroke-width=".2" opacity=".78"/><path d="${ridges}" stroke="#f2f4f6" stroke-width=".11" opacity=".52"/>`;
  s += `<path d="M22.52,-2.62V2.62" stroke="${shade(m, -.56)}" stroke-width=".1"/>`;
  s += `<path d="M22.58,-2.18L23.0,-1.76L23.26,-1.2V1.2L23.0,1.76L22.58,2.18Z" fill="${shade(m, .25)}" opacity=".32"/>`;
  return s;
}

/**
 * Tissot Seastar 1000 bezel numerals (10, 20, 30, 40, 50): bold, chunky squircle-geometric sans-serif with flat
 * terminals, crisp angled top flag on 1, and wide balanced bowls. Uses coordinate pairs only (L, C, Q — no H/V) for
 * strokeDigits; stroked 0.56 mm wide on h = 1.90 mm they span 2.46 mm radially, matching the bezel's 5-minute bars.
 */
const BEZEL_DIGITS: StrokeGlyphs = {
  '0': ['M.32,0L.66,0C.9,0 .98,.18 .98,.5C.98,.82 .9,1 .66,1L.32,1C.08,1 0,.82 0,.5C0,.18 .08,0 .32,0Z', .98],
  '1': ['M.02,.18L.42,.02L.42,1', .54],
  '2': ['M.04,.24C.08,.04 .26,0 .52,0C.82,0 .96,.1 .96,.27C.96,.45 .72,.57 .06,1L.98,1', .98],
  '3': ['M.04,.14C.14,.02 .32,0 .52,0C.8,0 .94,.09 .94,.24C.94,.39 .78,.47 .46,.47C.8,.47 .96,.57 .96,.74C.96,.92 .8,1 .5,1C.26,1 .1,.94 .02,.84', .96],
  '4': ['M.72,1L.72,.02L.02,.7L.98,.7', .98],
  '5': ['M.94,0L.12,0L.06,.45C.22,.39 .38,.37 .54,.37C.82,.37 .98,.48 .98,.68C.98,.89 .82,1 .5,1C.26,1 .1,.94 .02,.84', .98],
};

/** Radial rectangle w wide from radius r0 to r1 along clock angle a. */
const radBar = (a: number, w: number, r0: number, r1: number) => {
  const p0 = P(r0, a), p1 = P(r1, a), nx = Math.cos(a * Math.PI / 180) * w / 2, ny = Math.sin(a * Math.PI / 180) * w / 2;
  return `M${f(p0[0] - nx)},${f(p0[1] - ny)}L${f(p1[0] - nx)},${f(p1[1] - ny)}L${f(p1[0] + nx)},${f(p1[1] + ny)}L${f(p0[0] + nx)},${f(p0[1] + ny)}Z`;
};

/**
 * The unidirectional bezel: 120-tooth steel outer edge (19.35 to 20.0 mm), deep glossy black mineral insert (15.42 to
 * 19.12 mm) with smooth studio reflections, silver-white 12 triangle housing a recessed lumed pip, single-minute bars
 * through 20, bold 5-minute batons, chunky geometric 10–50 numerals, and a slim polished inner bezel ring.
 */
function bezel(id: string, L: FullLook) {
  const m = L.caseColor, ink = L.bezelText;
  let teeth = '';
  for (let i = 0; i < 120; i++) {
    const a = i * 3;
    teeth += `M${pt(19.44, a - 1.45)}L${pt(20.0, a - .65)}A20,20 0 0 1 ${pt(20.0, a + .65)}L${pt(19.44, a + 1.45)}Z`;
  }
  let s = `<circle r="19.6" fill="${shade(m, -.56)}"/><path d="${teeth}" fill="url(#${id}sp)" stroke="${shade(m, -.54)}" stroke-width=".045"/>`;
  s += `<circle r="19.36" fill="url(#${id}sp)" stroke="${shade(m, -.48)}" stroke-width=".08"/>`;
  // Glossy jet-black mineral insert with smooth studio reflections and a crisp outer glass-bevel highlight.
  s += `<circle r="19.12" fill="${shade(L.bezel, -.38)}"/>`;
  const sector = (a0: number, a1: number) => `M${pt(19.1, a0)}A19.1,19.1 0 0 1 ${pt(19.1, a1)}L${pt(15.44, a1)}A15.44,15.44 0 0 0 ${pt(15.44, a0)}Z`;
  s += `<path d="${sector(250, 344)}" fill="url(#${id}sg1)"/><path d="${sector(86, 152)}" fill="url(#${id}sg2)"/>`;
  s += `<circle r="19.04" fill="none" stroke="#fff" stroke-width=".11" opacity=".24"/>`;
  s += `<circle r="15.52" fill="none" stroke="#000" stroke-width=".2" opacity=".5"/>`;
  // Graduations: crisp minute bars 1–19, bold 5-minute batons at 5, 15, 25, 35, 45, 55.
  let bars = '', ticks = '';
  for (let mnt = 1; mnt < 60; mnt++) {
    const a = mnt * 6;
    if (mnt % 10 === 0) continue;
    if (mnt % 5 === 0) {
      bars += radBar(a, .86, 16.22, 18.62);
    } else if (mnt < 20) {
      ticks += radBar(a, .3, 16.46, 18.32);
    }
  }
  // Chunky geometric 10–50 numerals oriented tangentially (tops outward), matching the 5-minute bars' radial span.
  let figs = '';
  for (let mnt = 10; mnt < 60; mnt += 10) {
    figs += `<path d="${strokeDigits(String(mnt), 0, -17.42, 1.9, 1.0, .38, BEZEL_DIGITS)}" transform="rotate(${mnt * 6})"/>`;
  }
  // 12 o'clock inverted triangle with recessed lumed pip seated high inside it.
  s += `<path d="${bars}${ticks}M-1.78,-18.72H1.78L0,-15.92Z" fill="${ink}"/>`;
  s += `<g fill="none" stroke="${ink}" stroke-width=".56" stroke-linecap="butt" stroke-linejoin="round">${figs}</g>`;
  s += `<circle cy="-17.9" r=".66" fill="${shade(m, -.12)}" stroke="#3b3f44" stroke-width=".07"/><circle cy="-17.9" r=".5" fill="url(#${id}sl)"${lu('bezel')}/>`;
  // Thin inner dark bevel and subtle metallic rim framing the sapphire crystal.
  s += `<circle r="15.42" fill="#0c0d0f"/><circle r="15.31" fill="none" stroke="url(#${id}sp)" stroke-width=".16" opacity=".68"/>`;
  return s;
}

/**
 * The sloped charcoal chapter ring (13.65 to 15.22 mm) with crisp white minute dashes (bolder at 5-minute marks,
 * omitted beside SWISS MADE at 6) and the vertically brushed gunmetal-to-black fumé dial inside it.
 */
function dial(id: string) {
  let s = `<circle r="15.22" fill="url(#${id}sf)"/>`;
  // Soft directional highlight on the upper-left chapter ring slope.
  s += `<path d="M${pt(14.55, 275)}A14.55,14.55 0 0 1 ${pt(14.55, 345)}" fill="none" stroke="#fff" stroke-width=".6" stroke-linecap="round" opacity=".08"/>`;
  // Vertically brushed dial base -> brushed grain pattern -> smoky fumé radial vignette on top.
  s += `<circle r="13.65" fill="url(#${id}sd)"/><circle r="13.65" fill="url(#${id}sv)"/><circle r="13.65" fill="url(#${id}sfv)"/>`;
  // Subtle dark recess where the sloped chapter ring meets the dial face.
  s += `<circle r="13.65" fill="none" stroke="#000" stroke-width=".2" opacity=".52"/>`;
  let minor = '', major = '';
  for (let i = 0; i < 60; i++) {
    if (i === 28 || i === 29 || i === 31 || i === 32) continue;
    const a = i * 6;
    if (i % 5 === 0) {
      major += radBar(a, i === 30 ? .38 : .3, 13.86, 14.74);
    } else {
      minor += `M${pt(13.9, a)}L${pt(14.66, a)}`;
    }
  }
  s += `<path d="${minor}" stroke="#e6eaee" stroke-width=".17" opacity=".9"/><path d="${major}" fill="#f1f4f6" opacity=".96"/>`;
  // SWISS and MADE flanking the 6 o'clock bar on the chapter ring.
  const fnt = `font-family="Arimo,Helvetica,Arial,sans-serif" fill="#e2e6ea" text-anchor="middle"`;
  s += `<text x="-2.15" y="14.5" ${fnt} font-size=".76" letter-spacing=".05" transform="rotate(8.4 -2.15 14.5)">SWISS</text>`;
  s += `<text x="2.15" y="14.5" ${fnt} font-size=".76" letter-spacing=".05" transform="rotate(-8.4 2.15 14.5)">MADE</text>`;
  return s;
}

/**
 * Applied polished rhodium-framed Super-LumiNova hour markers (inverted triangle at 12, horizontal batons at 3 and 9,
 * circular dots at the other hours), stepped framed black date window at 6, and crisp dial printing.
 */
function markersAndText(id: string, L: FullLook) {
  const frame = `url(#${id}sm)`, lume = `url(#${id}sl)`, rim = shade(L.handColor, -.52);
  let s = '';
  // 12 o'clock inverted triangle (3.84 × 3.20 mm) with bright rhodium surround.
  s += `<path d="M-1.92,-12.85H1.92L0,-9.65Z" fill="#000" opacity=".36" transform="translate(.12 .16)"/>`;
  s += `<path d="M-1.92,-12.85H1.92L0,-9.65Z" fill="${frame}" stroke="${rim}" stroke-width=".08" stroke-linejoin="round"/>`;
  s += `<path d="M-1.36,-12.5H1.36L0,-10.22Z" fill="${lume}"${lu('indices')}/>`;
  // 3 and 9 o'clock horizontal rectangular batons.
  for (const sx of [-1, 1]) {
    const x0 = sx < 0 ? -12.85 : 9.65;
    s += `<rect x="${f(x0)}" y="-.86" width="3.2" height="1.72" rx=".14" fill="#000" opacity=".34" transform="translate(.1 .15)"/>`;
    s += `<rect x="${f(x0)}" y="-.86" width="3.2" height="1.72" rx=".14" fill="${frame}" stroke="${rim}" stroke-width=".08"/>`;
    s += `<rect x="${f(x0 + .3)}" y="-.56" width="2.6" height="1.12" rx=".06" fill="${lume}"${lu('indices')}/>`;
  }
  // 1, 2, 4, 5, 7, 8, 10, 11 o'clock circular dots at r = 11.75 mm with crisp rhodium surrounds.
  let dotSh = '', dotFr = '', dotLu = '';
  for (const h of [1, 2, 4, 5, 7, 8, 10, 11]) {
    const [x, y] = P(11.75, h * 30);
    dotSh += dot(x + .11, y + .15, .97);
    dotFr += dot(x, y, .97);
    dotLu += dot(x, y, .67);
  }
  s += `<path d="${dotSh}" fill="#000" opacity=".34"/><path d="${dotFr}" fill="${frame}" stroke="${rim}" stroke-width=".08"/><path d="${dotLu}" fill="${lume}"${lu('indices')}/>`;
  // 6 o'clock vertical stepped rhodium-framed date window (black wheel, crisp white '8').
  s += `<rect x="-1.62" y="8.48" width="3.24" height="4.08" rx=".18" fill="#000" opacity=".35" transform="translate(.1 .14)"/>`;
  s += `<rect x="-1.62" y="8.48" width="3.24" height="4.08" rx=".18" fill="${frame}" stroke="${rim}" stroke-width=".08"/>`;
  s += `<path d="M-1.38,8.72H1.38V12.32H-1.38ZM-1.15,8.95V12.09H1.15V8.95Z" fill-rule="evenodd" fill="${shade(L.handColor, -.28)}"/>`;
  s += `<path d="M-1.38,12.32H1.38V8.72L1.15,8.95V12.09H-1.15Z" fill="${shade(L.handColor, .3)}"/>`;
  s += `<rect x="-1.15" y="8.95" width="2.3" height="3.14" fill="#08090b"/>`;
  s += `<text y="11.4" font-family="Arimo,Helvetica,Arial,sans-serif" font-size="2.48" font-weight="400" fill="#f4f6f8" text-anchor="middle">8</text>`;
  // Upper dial printing: TISSOT / 1853, sized to Tissot's exact horizontal footprints.
  const fnt = `font-family="Arimo,Helvetica,Arial,sans-serif" text-anchor="middle"`;
  s += `<text y="-7.74" ${fnt} font-size="1.62" font-weight="400" textLength="6.7" lengthAdjust="spacingAndGlyphs" fill="#f3f5f7">TISSOT</text>`;
  s += `<text y="-6.3" ${fnt} font-size="1.12" font-weight="400" textLength="2.65" lengthAdjust="spacingAndGlyphs" fill="#e4e8ec">1853</text>`;
  // Lower dial printing: wide geometric SEASTAR / POWERMATIC 80 / 30 bar (300m / 1000 ft).
  s += `<text y="5.14" ${fnt} font-size=".98" font-weight="700" textLength="7.45" lengthAdjust="spacingAndGlyphs" fill="#f2f5f7">SEASTAR</text>`;
  s += `<text y="6.24" ${fnt} font-size=".82" font-weight="400" textLength="8.75" lengthAdjust="spacingAndGlyphs" fill="#e4e8ec">POWERMATIC 80</text>`;
  s += `<text y="7.28" ${fnt} font-size=".68" font-weight="400" textLength="8.55" lengthAdjust="spacingAndGlyphs" fill="#d6dbe0">30 bar (300m / 1000 ft)</text>`;
  return s;
}

/**
 * Broad faceted baton diver hands with generous Super-LumiNova panels and compact hub collars, plus the slim seconds
 * needle with Tissot's wide 'T' counterweight and outer lumed lollipop dot. Posed at 10:08:37 (304°, 48.5°, 221°).
 */
function hands(id: string, L: FullLook) {
  const m = L.handColor, rim = shade(m, -.5), hi = shade(m, .34), lo = shade(m, -.22), lume = `url(#${id}sl)`;
  // Hour hand: broad parallel-sided baton (2.08 mm wide) with chamfered obelisk tip to -8.80 mm and compact collar base.
  const hBody = 'M-.68,1.1L-1.04,-1.8V-7.7L-.44,-8.8H.44L1.04,-7.7V-1.8L.68,1.1Z';
  const hLeft = 'M0,1.1H-.68L-1.04,-1.8V-7.7L-.44,-8.8H0Z';
  const hRight = 'M0,1.1H.68L1.04,-1.8V-7.7L.44,-8.8H0Z';
  const hLume = 'M-.72,-2.05V-7.55L-.28,-8.3H.28L.72,-7.55V-2.05Z';
  const hour = `<g ${handRole('hour')}transform="rotate(304)">`
    + `<path d="${hBody}" fill="#000" opacity=".3" transform="translate(.2 .28)"/>`
    + `<path d="${hLeft}" fill="${hi}"/><path d="${hRight}" fill="${lo}"/>`
    + `<path d="${hBody}" fill="none" stroke="${rim}" stroke-width=".08" stroke-linejoin="round"/>`
    + `<path d="${hLume}" fill="${lume}"${lu('hands')}/></g>`;

  // Minute hand: substantial parallel-sided baton (1.72 mm wide) with chamfered tip to -13.52 mm and compact collar base.
  const mBody = 'M-.58,1.1L-.86,-1.85V-12.42L-.36,-13.52H.36L.86,-12.42V-1.85L.58,1.1Z';
  const mLeft = 'M0,1.1H-.58L-.86,-1.85V-12.42L-.36,-13.52H0Z';
  const mRight = 'M0,1.1H.58L.86,-1.85V-12.42L.36,-13.52H0Z';
  const mLume = 'M-.58,-2.1V-12.28L-.2,-12.98H.2L.58,-12.28V-2.1Z';
  const minute = `<g ${handRole('minute')}transform="rotate(48.5)">`
    + `<path d="${mBody}" fill="#000" opacity=".3" transform="translate(.22 .3)"/>`
    + `<path d="${mLeft}" fill="${hi}"/><path d="${mRight}" fill="${lo}"/>`
    + `<path d="${mBody}" fill="none" stroke="${rim}" stroke-width=".08" stroke-linejoin="round"/>`
    + `<path d="${mLume}" fill="${lume}"${lu('hands')}/></g>`;

  // Seconds hand: slim silver needle to -14.25 mm, Tissot 'T' counterweight (2.76 mm across), outer lollipop at -13.05 mm.
  const secPath = 'M-.24,2.88H-1.38V3.56H1.38V2.88H.24L.12,-14.25H-.12Z';
  const second = `<g ${handRole('second')}transform="rotate(221)">`
    + `<g opacity=".28" transform="translate(.24 .32)"><path d="${secPath}" fill="#000"/><circle cy="-13.05" r=".66" fill="#000"/></g>`
    + `<path d="${secPath}" fill="url(#${id}sm)" stroke="${rim}" stroke-width=".06" stroke-linejoin="round"/>`
    + `<circle cy="-13.05" r=".66" fill="url(#${id}sm)" stroke="${rim}" stroke-width=".07"/>`
    + `<circle cy="-13.05" r=".39" fill="${lume}"${lu('seconds')}/>`
    + `<circle r=".94" fill="url(#${id}sm)" stroke="${rim}" stroke-width=".08"/><circle r=".4" fill="${shade(m, -.28)}"/></g>`;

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
  // Crown sits behind the case so the sculpted guards overlap its root cleanly.
  s += `<g transform="scale(${f(u)})">${crown(id, L, false, stroke)}</g>`;
  // Case body + finish inside its clip path.
  s += `<path d="${d}" fill="url(#${id}sc)" stroke="${shade(m, -.48)}" stroke-width=".16"/>`;
  s += `<defs><clipPath id="${id}scc"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id}scc)">`;
  s += `<path d="${d}" fill="url(#${id}sb)"/>`;
  s += lugTopLight(id, D, LL);
  // Tight crisp outer lug chamfer (bright brushed top meeting a slender bevelled flank) and shaded tip faces.
  const fl = flanks(D, LL);
  s += `<path d="${fl}" fill="none" stroke="${shade(m, -.28)}" stroke-width="1.05" opacity=".45"/>`
    + `<path d="${fl}" fill="none" stroke="#f4f6f7" stroke-width=".42" opacity=".78"/>`
    + `<path d="${fl}" fill="none" stroke="${shade(m, -.52)}" stroke-width=".18"/>`
    + `<path d="${tipEdges(D, LL, lw)}" stroke="${shade(m, -.5)}" stroke-width=".36" opacity=".55"/>`;
  s += bezelShadow(20.1 * u) + '</g>';
  // Bezel, dial, markers, hands and restrained sapphire reflection in photo mm scaled by u.
  s += `<g transform="scale(${f(u)})">${bezel(id, L)}${dial(id)}${markersAndText(id, L)}${hands(id, L)}`;
  s += `<path d="M-12.2,-4.0A13.0,13.0 0 0 1 -4.0,-12.2A15.0,15.0 0 0 0 -12.2,-4.0Z" fill="#fff" opacity=".055"/>`;
  return s + '</g>';
}
