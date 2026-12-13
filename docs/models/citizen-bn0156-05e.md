# Citizen BN0156-05E "Promaster Diver Eco-Drive" — illustration notes

Drawn to the [watch illustration standard](../watch-illustration-standard.md), 13 December 2026 (replacing the earlier blue BN0151-09L target at the owner's request). The catalogue's first solar-quartz diver.

## Reference and dimensions

- **Reference:** BN0156-05E, the Japanese-market 44 mm Eco-Drive Promaster Marine Diver 200m with the matte black dial, black unidirectional aluminium bezel, orange-framed minute hand and black polyurethane strap.
- **Photos:** Citizen's front-on product photo for BN0156-05E (705 × 1024 px) and the identical-geometry BN0151-09L front photo supplied by the owner. Reference photos are not stored in the repository.
- **Specs:** [BN0156-05E on Citizen Japan](https://citizen.jp/shop/promaster/g/gBN0156-05E/), checked 13 December 2026:
  - **Case:** 44.0 mm width (explicitly excluding crown and crown guards), 11.5 mm thickness, stainless steel, unidirectional elapsed-time bezel, screw-lock crown at 4 o'clock.
  - **Lug width:** 20.0 mm.
  - **Crystal:** Mineral crystal with anti-reflective coating (`クリスタルガラス（無反射コーティング）`).
  - **Movement:** Citizen calibre E168 Eco-Drive (solar-powered quartz, 3-hand, date). Runs at 1 step per second (`beats: 1`). Approximately 6 months power reserve from a full charge (`フル充電時約6ヶ月可動`).
  - **Water resistance:** 200 m / 20 bar (`200m潜水用防水`, ISO 6425 compliant).
  - **Weight:** 94 g.
  - **Strap:** Black polyurethane strap with pin buckle.
- **Not published by Citizen:**
  - **Lug to lug:** 48.8 mm, consistent with the reviewed 48–49 mm range for this case (Long Island Watch lists 49 mm; The Time Bum lists 48 mm) and matching the front-on product photo's 48.7 mm at 44 mm bezel scale.
- **Scale:** geometry measured at one uniform 12.523 px/mm (551 px across 44 mm bezel/case; 252 px = 20.1 mm lug opening; 610 px = 48.7 mm lug-to-lug) and matched against Citizen's BN0156-05E product photo.

## Where it lives

- **Selection:** `shape: "bn015605e"` dispatches to `bn015605eSVG()` in [bn015605e.ts](../../src/render/bn015605e.ts).
- **Strap:** the strap renderer's `accordion` rubber style in [strap.ts](../../src/render/strap.ts). It runs at the exact 20 mm lug width between the lugs, then flares into two moulded accordion bellows ribs just outside the lug tips (first rib peaking ~2.6 mm wider than the lug width, second ~1.4 mm wider, separated by deep shadow valleys) before tapering smoothly along the flat band.
- **Maker domain:** `citizen.jp` (operated by Citizen Watch Co., Ltd. / シチズン時計株式会社 per its `特定商取引法に基づく表記` notice) was added to `MAKER_DOMAINS['Citizen']` in [makerSources.ts](../../src/lib/makerSources.ts).

## Measurements used

Photo millimetres about the hand pivot unless stated.

| Feature | Value |
|---|---|
| Case | Drawn at 44 × 48.8 mm with 20 mm lug openings. Gently tapered brushed lugs with softly rounded tips, circular midcase at 21.95 mm, and integrated crown guards flanking the 4 o'clock crown recess (101°–135°, peaking at 24.15 mm). Vertical fine brushing, `lugTopLight` at 0.78, quiet flank bevel (`opacity: 0.42`) and the shared `bezelShadow(22.1)`. |
| Crown | Screw-down fluted barrel at 4 o'clock (120°, `rotate(30)`), 5.85 mm tall from 21.9 to 25.2 mm with five bold flat-topped ridges and a chamfered end cap reaching 26.05 mm from the centre (4.05 mm proud of the bezel). |
| Bezel | Steel grip rim from 19.35 to 22.0 mm with Citizen's six smooth raised tabs (at 0°, 60°, 120°, 180°, 240°, 300°) alternating with six clusters of four sculpted concave notches (24 total, indenting 0.38 mm at ±12° and ±4° around the odd hours). Satin-black aluminium insert (`#141517`) from 15.95 to 19.28 mm with a restrained upper-left sheen, crisp white (`#F2F3F4`) five-minute radial bars, a continuous inner ring of minute dots at 16.32 mm (larger at the tens), chunky squared [stroke digits](../../src/render/strokeDigits.ts) (`10`–`50`) centred at 17.90 mm, and an inverted triangle at 12 housing a recessed circular lumed pip at −17.96 mm. |
| Chapter ring & dial | Sloped dark charcoal-black chapter ring from 13.75 to 15.35 mm with 60 crisp white radial ticks (13.92–14.96 mm), over a matte charcoal-black Eco-Drive dial (`#2D2F32`). |
| Markers | Applied polished silver surrounds with cool off-white lume (`#F1F3F2`): wide 12 o'clock shield (9.76–12.74 mm) with top metallic U-notch and a grooved silver chevron beneath; 3, 6 and 9 o'clock tapered shields (10.08–12.82 mm) with tightly hugged inward silver chevrons; circular lume plots (1.38 mm frame, 1.07 mm lume) centred at 11.60 mm for the remaining hours; and a truncated D-shaped lume plot outside the 4 o'clock date window. |
| Date | At 4 o'clock (`rotate(30)`), centred at 9.42 mm: crisp silver-white frame (3.04 × 2.84 mm), white date disc and bold black `7`. |
| Printing | `CITIZEN` in bold serif capitals at y = −5.15 (7.85 mm wide); `Eco-Drive` in italic semi-bold sans at y = +5.78 (6.35 mm wide); `DIVER’S 200m` in semi-bold sans at y = +7.06 (9.9 mm wide). |
| Hands | Posed at 10:10:35 as in Citizen's photo (hour 301.5°, minute 60°, seconds 211.5°). Hour: dark root into a broad faceted silver sword to 8.15 mm with a T-bar dividing three lume panels. Minute: dark root into a vivid safety-orange (`#F06E26`) framed broad arrow to 11.45 mm with two shaft lume panels and a triangular tip lume. Seconds: white needle to 13.45 mm with a 4.68 mm counterweight and an outer lumed spearhead arrow (9.68–12.68 mm). |

## Live time

The hour, minute and seconds hands are tagged for live time. The E168 solar-quartz movement runs with ordinary 1-second ticks (`beats: 1`); the low-charge 2-second warning cadence is not simulated.

## Lume

Citizen Japan's spec states `夜光(針＋インデックス)` (luminous hands and indices). Reviews of the BN0156-05E and its identical-case BN0150/BN0151 siblings describe bright aqua/ice-blue lume (`#8FD8FF`) across the hands, markers, seconds spearhead tip and 12 o'clock bezel pip. Several reviews describe a contrasting green bezel pip while others describe a matching blue pip; without an inspected calibrated night photo of this exact reference, all four parts (`hands`, `indices`, `bezel`, `seconds`) use the single blue glow with certainty `likely`.

## Prices

- **Japan (home market):** ¥47,300 (tax included; ¥43,000 excluding tax) on [Citizen Japan](https://citizen.jp/shop/promaster/g/gBN0156-05E/), checked 13 December 2026. Recorded as the primary currency (`JPY`, `taxIncluded: true`) so other display currencies convert from Citizen's home-market RRP at the ECB rate.
- **Other markets:** BN0156-05E is Citizen's Japanese domestic reference; Citizen US, Canada, Europe and Australia do not list it directly.

## Validation

- **Overlay & visual check:** compared side by side and overlaid at 50% against Citizen's BN0156-05E photo; silhouette, bezel notches and scale, matte charcoal dial vs jet-black bezel contrast, markers, 4 o'clock date, orange minute hand and black accordion polyurethane strap align cleanly.
- **Views:** inspected in Day, Dusk and Night, on alternate straps (Oyster bracelet, NATO, leather), as a thumbnail, in outline mode, on the wrist, side by side with the Seiko SPB317 and Omega Seamaster Diver 300M, and in `dist/share/citizen-bn0156-05e.jpg`.
- **Budget:** at `strapLen: 12`, **209 elements** and **32.5 KB** UTF-8, comfortably inside the 320-element and 50 KB limits.
- **Checks:** `npm run build` passes type checking, all tests (including schema, maker domains, unique IDs, bezel shadow, hand tags/beats and complexity budgets), production bundling and share-preview generation.

## Remaining approximations

- **Type:** `CITIZEN` uses bold Times New Roman/Tinos and `Eco-Drive` / `DIVER’S 200m` use Helvetica/Arimo rather than custom brand logotypes. The date shows a fixed `7`.
- **Microtext:** tiny movement text below 6 o'clock is omitted.
- **Strap printing:** any depth/NDL printing further down the stock polyurethane strap is not drawn.
- **Bezel pip lume colour:** drawn in the same blue as the dial and hands; some reviews report a contrasting green bezel pip.
