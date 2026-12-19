# Chai Chapter Jaipur — advanced menu visual upgrade

## What changed

The menu's original category helper defaulted every item without an explicit image to its category key. Those repeated mappings included cold coffee, fries, momos, pizza, cakes, and several incorrect flavor references. Product media now resolves from `PRODUCT_ASSET_MANIFEST` in `src/data/menuData.ts`. Every entry has an explicit product image or a documented pending-photo state. Category visuals have their own asset paths and rendering component.

The previous icon sizing and ±2°/4° motion produced minimal visual movement. Steam used three small gradient lines, and the compact sidebar allocated only 56px to each visual. The upgraded sidebar allocates 72–90px, with larger mobile icons and an approximately 142–150px active-category showcase. The animation layers have distinct position, float, rotation and steam responsibilities. The fixed navbar's measured size now determines sticky and scrolling offsets. Category changes use the stable section position, and unique React keys keep exactly one active showcase and product grid mounted.

### Product imagery

| Metric | Result |
| --- | ---: |
| Categories | 13 |
| Menu entries | 76 |
| Distinct product references mapped | 73 |
| New individual product renders generated with ImageGen | 49 |
| Suitable existing references assigned to one corresponding product each | 24 |
| Unique local WebP files verified by SHA-256 | 146 (256px and 640px) |
| Product photo placeholders | 3 |
| Confirmed numeric prices | 60 |
| Price on request | 16 |

The new product images are isolated transparent photorealistic renders with distinct food colors, portions as illustrations, textures, vessels and presentation. Existing references reused for an individual product were manually checked for appropriate subject matter. No product pairs share file contents. The 146 product files total approximately 6.15 MiB across both resolutions. Only the appropriate images for the visible view are loaded.

All food imagery is illustrative. The central manifest records the product name, ID, category, asset type, source, local responsive paths, verification status and illustrative status. Branded cold beverages have distinct unbranded poured-drink references, pending exact Indian packaging or café serving photographs. The actual café recipes, toppings and serving quantities remain unconfirmed. The unknown 5 In 1 Special Chai, Chapter Special Combo, and Energy Drinks (Monster, Red Bull, Hell) entries intentionally show a neutral pending-photo state. The client must confirm those product visuals or provide appropriate photographs before replacing them.

The development [product asset review](scripts/menu-asset-review.html) shows all 76 entries, image paths and status. Run `npm run validate:menu` to regenerate it and check original names, category membership, prices, IDs, six featured selections, valid local WebP paths, missing images and duplicate content hashes. Browser decoding and manual visual review complement the hash check. A same-category average-hash comparison also flagged similar silhouettes among related drinks, pizza and pastries. The color, toppings, vessel, texture and food-shape differences were manually reviewed in the four product contact sheets in `scripts/menu-qa/`.

### Animated food categories

| Category | Animation method |
| --- | --- |
| Chai Chapter Specials | Real Three.js lathe geometry with terracotta detail, tea surface, 360° pre-rendered turntable, floating and independent steam |
| Steamed & Fried Momos | Real rotating bamboo basket geometry with photographic texture, raised momo relief, floating and independent steam |
| Pizzas & Bites | Real rotating plate and pizza geometry with photographic top texture, floating and restrained steam |
| Specialty Cakes | Real rotating cake and plate geometry with photographic chocolate top texture and floating |
| Cold Coffee, Thick Shakes, French Fries, Chai Leaves & Specialty Combos, Quick Snacks, Patties & Sandwiches, Chaach/Lassi/Dahi, Desserts & Pastries, Cold & Energy Drinks | Realistic transparent category references with continuous depth-style perspective tilt, floating and contact shadows. Quick Snacks and Patties & Sandwiches include steam. |

The four true turntable models use 96 different view angles per 9.6-second loop rendered with the existing Three.js dependency. Each transparent atlas has a 192px-per-frame showcase variant and a 128px-per-frame compact variant. The browser displays the frame sequence without running live WebGL contexts, while distinct CSS wrappers provide floating, turntable playback and separate shadow/steam. The other nine categories require additional realistic 3D models or turntable assets for true full-object rotation. Their present motion is perspective animation of the food render.

The reusable steam effect has four differently timed SVG trails, independent upward drift, expansion, faded ends, soft blur and theme-aware color. Steam is applied to representative hot categories. Cold beverages omit hot steam. Intersection-based playback suspends motion off-screen, and the reduced-motion setting displays a still reference.

### Responsive experience

- Desktop: approximately 260–310px sticky category selector, compact animated showcase and width-adaptive product grid. The panel supports three to five columns depending on available space. Cards use shorter image areas and compact information layouts.
- Mobile: two-column animated category selection, category-specific animated showcase and two-column product grid with a compact horizontal single-column card at the narrowest width. Tablet layouts adapt to three product columns where practical. All Categories restores the previous scroll position, and browser Back/Forward and shareable category links remain functional.
- Themes: existing Morning, Day, Evening and Night color tokens drive surfaces, typography, borders, shadows, highlights and steam. Automatic and manual switching use the existing theme implementation.
- Homepage: all six featured products use their corresponding updated product assets and retain the original names, prices, links and full-menu CTA.

## Files and assets

Modified `src/data/menuData.ts`, `src/components/MenuVisual.tsx`, `src/components/MenuItemCard.tsx`, `src/components/MenuPage.tsx`, `src/components/Navbar.tsx`, `src/menu.css`, and `package.json`.

Created `public/images/menu/products/` (146 WebP files) and `public/images/menu/turntables/` (eight transparent responsive turntable atlases). The three overhead ImageGen texture sources are in `scripts/menu-textures/`, outside the production public directory.

Created `scripts/menu-data-baseline.json`, `scripts/validate-menu-assets.mjs`, `scripts/menu-asset-review.html`, `scripts/menu-turntable-scenes.mjs`, `scripts/render-menu-turntables.mjs` and `scripts/qa-menu-browser.mjs`. The offline renderer builds the existing Three.js scene code in a dedicated Chrome debugging session. Its generated atlases are saved as static files and can be served without Three.js at runtime. Browser QA captures and machine-readable results are in `scripts/menu-qa/`.

### Asset generation prompts

The built-in ImageGen tool was used for individual food renders. Prompt direction included photorealistic high-end commercial café food studio references, fully transparent background, realistic proportions, soft directional light and natural textures, centered complete food arrangement, without typography or watermarks. Each subject was the exact named dish or a representative grouped variant, with visual distinctions specified in the supplied brief. The three category textures were generated as directly overhead centered photographs of pizza on a plate, steamed momos in a bamboo basket, and chocolate truffle cake. The original generated files remain in the ImageGen output directory. The optimized local deliverables are the files listed above. Rotating assets were produced from original Three.js geometry and those textures.

## Price confirmation

The existing 16 missing prices remain unchanged. They are listed by category in the earlier [menu implementation report](MENU_IMPLEMENTATION.md#prices-awaiting-client-confirmation-16).

## Implemented and verified

- `npm run validate:menu`: PASS. Original menu structure and prices, 73 assigned product references, 146 distinct image hashes, three explicit pending-photo entries.
- `npm run build`: PASS. TypeScript and Vite production build succeeded for the home, menu, FAQ and privacy routes. The final shared production bundle is 145.12 KB gzipped JavaScript and 18.67 KB gzipped CSS.
- Chrome browser QA: **108 of 108 assertions passed**, with zero runtime exceptions or console errors. All 146 product WebPs decoded successfully. Category and product layouts were checked at 1280×720, 1366×768, 1440×900, 1536×864, 1920×1080, 320×568, 360×800, 375×812, 390×844, 412×915, 430×932, 768×1024, 820×1180 and 1024×768. There was zero measured horizontal overflow. Desktop had four product columns at 1280–1440 and five at 1536–1920 in the tested viewport configurations.
- Desktop category selection after deep scrolling aligned the new showcase and sticky sidebar below the measured navbar (76px navbar, 95px showcase top). Every selection produced one active showcase. Mobile category navigation, restoration of previous grid scroll, native back/forward, direct links and invalid URL fallback passed.
- All four turntables advanced to different actual frame positions across 0, 2, 4 and 8-second samples. Chai and momo steam changed independently. Visible and off-screen play states, mobile animations, cold coffee without steam, reduced motion and live restoration of motion passed.
- Automatic and manual Morning, Day, Evening and Night theme changes passed. Search results, empty and clear states, six featured product image mappings, category links, keyboard operation and the full-menu CTA passed. Booking required-field validation and WhatsApp URL preparation passed with the external request intercepted locally.

### Performance measurements

| Local Chrome test, 390×844, cache disabled | Reduced motion | Animated |
| --- | ---: | ---: |
| First contentful paint | 644 ms | 364 ms |
| DOMContentLoaded | 405 ms | 232 ms |
| Menu image resources | 13 | 14 |
| Menu image transfer | 190 KB | 353 KB |

These are individual local preview measurements with external fonts, maps and video requests blocked. Device and production-network performance varies. The eight responsive turntable files total 2.59 MB across all categories and both variants. Smaller variants are used for the sidebar and category grid, with the large variant reserved for an active showcase. The website does not download the complete product library or initialize a real-time 3D renderer for each category. A Lighthouse score was unavailable.

### Browser screenshots and animation evidence

- [Desktop cold coffee](scripts/menu-qa/desktop-cold-coffee.png)
- [Desktop thick shakes](scripts/menu-qa/desktop-shakes.png)
- [Mobile categories](scripts/menu-qa/mobile-categories.png)
- [Mobile momos](scripts/menu-qa/mobile-momos.png)
- [Night theme](scripts/menu-qa/theme-night.png)
- [Chai and momos, 0–8 second browser captures](scripts/menu-qa/animation-frames.jpg)
- [Machine-readable QA results](scripts/menu-qa/results.json)

## Implemented but not verified on physical devices

The browser tests used Chrome's responsive viewport emulation. Actual Android, iOS, Safari and production-network performance still require device testing. The generated imagery is content-reviewed as representative food art; the café's real presentation and packaging remain unverified.

## Requires additional assets

- Client-confirmed photos or preparation details for 5 In 1 Special Chai, Chapter Special Combo and the grouped energy drinks.
- Café product photographs and exact packaging for the illustrative references, as appropriate.
- Suitable realistic 3D models or turntable assets for the remaining nine categories.

## Not implemented

True full-object turntable rotation for those nine categories is pending suitable 3D assets. Their visible perspective and floating motion is available now. Real-world reservation delivery was intentionally excluded from local testing, with the WhatsApp request preparation verified in an intercepted browser test.
