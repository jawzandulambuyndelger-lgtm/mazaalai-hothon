<img src="public/images/mazaalai-bear.png" width="84" alt="Mazaalai bear">

# Мазаалай хотхон · MAZAALAI KHOTKHON

A Mongolian-first residential website built with Next.js App Router, TypeScript, Tailwind CSS, React Three Fiber, Drei, Three.js, GSAP and Framer Motion. The existing English route is preserved at `/en`; the header language switch and phone have been removed as requested.

## Run

Requires Node.js 22.18+ (Node.js 24 LTS recommended).

```sh
npm install
npm run dev
```

For deployment, copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL` to the verified public domain **before building**. This configures canonical URLs, language alternates, Open Graph URLs, sitemap and robots. No domain is invented in the project.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm start
```

Deploy to any platform supporting Next.js 16 and Node.js. The project is statically prerendered; no database, account, API key, map embed or external environment is required to browse it. Google Maps and Facebook use the exact supplied external references.

## Editable project information

- `data/project.ts`: blocks, handover periods, confirmed apartment plans, prices, contact references and unit assignments.
- `data/translations.ts`: all Mongolian and English copy.
- `public/floor-plans/`: original supplied images retained as sources. `isolated/` contains transparent footprint cutouts that remove poster logos, text, scenery and compasses while preserving the original interior pixels. Compact details show these images beside text; no oversized poster or zoom toolbar is displayed.
- `public/floor-plans/poster/`: archived poster crops retained as reference assets. The nine green-background variants have been removed from the published catalogue at the owner's request; only the ten individual plans are shown.
- `public/images/`: supplied references and the golden bear extracted from the supplied logo.
- `components/3d/`: lazy-loaded interactive scene, block/floor highlighting, camera transitions and fallback.
- `components/apartment-explorer/`: filtered catalogue, floor-plan chooser, shared plan cards, and compact keyboard-accessible details/3D dialog.
- `data/interiors.ts`: separate normalized, non-metric tracings of the ten individual furnished reference images. These power actual 3D meshes, not a rotated image. The horizontal selector summary and the nine-position sidebar grid have been removed at the owner's request. Block and floor controls remain, followed by direct floor-to-plan browsing.
- `data/plan-details.ts`: readable source-image room-area labels transcribed into text. Ambiguous source labels are omitted; missing values are never inferred from the total area.
- `data/locations.ts`: places explicitly named in the supplied location poster, with normalized **image** marker positions only. No latitude, longitude, distance or travel time is inferred.
- `data/scene.ts` and `lib/camera-navigation.ts`: five reusable camera destinations, including rear parking, and a cancellable animation shared with block navigation.

## Real architectural 3D model

The model was created in Blender 4.5 from the supplied aerial render and physical-scale-model photographs. It is actual mesh geometry, with three 12-floor towers, ivory facade panels, dark green window bands, balcony bays, mullions, brown two-floor commercial bases, parapets, rooftop volumes, central two-floor building, rooftop play structures, roads, parking, modeled cars, paths, trees, pergolas and benches.

- Editable source: `reference-assets/mazaalai-reference-model.blend`.
- Reproducible modeling script: `scripts/build-model.py`.
- Uncompressed export: `public/models/mazaalai-complex-source.glb`.
- Integrated, Meshopt-compressed asset: `public/models/mazaalai-complex.glb` (approximately 404 KiB including the owner-confirmed rear parking).
- The viewer lazily mounts near the viewport, uses demand rendering, capped pixel ratio, one shadow-casting light, shared materials and batched geometry.

Facade palette colors are converted from sRGB to linear before Blender export, so the ivory, forest-green and brown finishes are not washed out in the web renderer. Scene lighting is balanced separately from the material values. Floating labels are projected into a React-owned DOM overlay, avoiding independent HTML portal roots during model-loading transitions. Portrait camera framing fits the complete site, and mobile floor controls have at least 44px tap heights. Hover labels cover all twelve floors, including commercial levels 1–2. Horizontal roofs, paving and slabs do not produce floor hover labels.

To rebuild, install Blender 4.5 or later, then run `npm run model`. On Windows the script detects the standard Blender 4.5 installation. Otherwise use `BLENDER_PATH` to supply the executable path, or put `blender` on PATH. The source GLB is optimized with glTF Transform and Meshoptimizer after export. Regenerate reference image previews with `node scripts/prepare-assets.mjs`.

## Confirmed data and modeled assumptions

Confirmed: 3 blocks; 12 floors each; floors 1–2 commercial/services; floors 3–12 residential; 9 positions per residential floor; 90 apartments per block; 270 apartments total; the central building has 2 floors and a rooftop children's playground. The owner-provided 70% green landscaping statement is retained without claiming it was calculated from this model.

The supplied images do not contain measured architectural drawings. Tower dimensions, 3.2-unit modeled floor heights, unseen elevations, exact site spacing, tree/car/parking counts, road widths and block A/B/C placement are **visual modeling assumptions**, not architectural specifications. Window and rooftop details are interpreted from visible references. Rendered planting and vehicles illustrate the references; they are not promises of counts, parking inventory or specifications. The site discloses that the model is approximate. The redesigned location image is cropped directly from the supplied project poster, with its source identified. It is not replaced with stock imagery or an invented street map. Only Kindergarten No. 227, the family health centre label and the 7th khoroo administration label shown in that source are listed; this is project-supplied reference information, not an independent current directory audit. Shopping and transport categories deliberately show a missing-data state.

The data model retains all **270 positions** for future owner-approved assignments. The interface now follows **block → floor → plan catalogue → compact details / furnished 3D**. Clicking a residential floor (3–12) opens a plan chooser. Until the owner confirms unit mappings, that chooser explicitly identifies the ten individual plans as a reference catalogue, not plans assigned to the selected floor. Commercial floors 1–2 can be hovered and selected, but no residential plans are assigned to them. Touch uses a first tap to reveal the floor and a second tap (or explicit action) to confirm. No arbitrary plan, area, room count or inventory status is assigned.

### Data required for unit-specific plans

The only missing input for verified unit-specific details is a table containing:

```text
block | residentialFloor | position (1–9) | confirmedPlanId
A     | 3                | 1              | [verified ID from apartmentPlans]
```

Add verified records to `unitPlanAssignments` in `data/project.ts` (key format `A-3-1`). `getFloorPlans` will then use the distinct verified plans for the selected floor. Accurate unit orientations or floor diagrams require an owner-approved architectural floor key. They are not inferred from catalogue marketing images.

No inventory source is connected, and no available/reserved/sold labels are displayed. Connect an authenticated real inventory source before adding such labels. The advertised standard price and special offer are separate. At the owner's latest explicit request, public pricing is simplified to the two prices and the first-ten/full-payment condition, without the previous disclaimer paragraphs. `pricing.currentOfferConfirmed` remains false: the redesign does not create evidence that the offer is current. The handover paragraph has also been removed as requested; dates remain labeled planned handover. Older conflicting prices and technical claims are excluded.

## Interior experience and missing source assets

The ten original individual plans have distinct interactive furnished isometric interpretations: actual walls, door leaves, glazed windows, kitchen units, beds, seating, tables, wardrobes and bathroom fixtures. Furniture uses warm neutral fabrics and oak-toned finishes. All trace coordinates are normalized drawing coordinates derived visually from the supplied rendered plans, **not metres, measured room sizes, or certified layouts**. Cutaway wall heights and furnishing geometry are illustration choices. The UI identifies this limit and retains the original image as the reference. These are not construction-ready interior models. The nine poster variants are excluded from the catalogue and its modal navigation.

No genuine 360° interior panoramas were supplied. The 360° tab therefore honestly reports that source imagery is missing. A real panorama viewer is implemented, with mouse/touch rotation, wheel/pinch field-of-view zoom, and navigation back to the isometric/source plan. To enable it, place an owner-approved equirectangular panorama in `public/` and set that plan's `panorama` URL. Optional `interiorModel` URLs support owner-approved GLBs. No static floor-plan image is passed off as a tour.

For architectural-grade interiors, supply measured/CAD floor plans or approved interior GLBs, plus an exact unit-to-plan mapping. For verified nearby shopping or transport entries, supply names and an approved map/reference location. The uploaded archive does not include the mentioned JAVKHLANT URGOO screenshot; the two-column redesign follows the written layout requirements.

## Verification

Node tests validate all 270 unassigned data positions, exact verified areas, ten transparent plan cutouts, floor-to-catalogue behavior without false assignments, floor-band boundaries, independently selectable model roots, rear parking, linear-space facade colors and geometry/asset-size budgets. Playwright exercises desktop, tablet and touch-sized mobile layouts, actual WebGL rendering, all 36 floor hover targets, two-stage touch confirmation, floor-to-plan browsing, compact image-and-text details, furnished 3D viewing, room filtering, camera destinations, nearby map filters/markers and preserved contact/navigation behavior. Production browser checks run on port 3100 so the development site can remain on port 3000. Regenerate isolated images with `node scripts/isolate-plans.mjs`.
