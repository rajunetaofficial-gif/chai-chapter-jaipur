# Chai Chapter Jaipur — digital menu implementation

This report records the original menu implementation. The subsequent product-specific imagery, 3D turntables, responsive refinement and validation results are documented in [the advanced menu visual upgrade](MENU_VISUAL_UPGRADE.md).

## Experience

- Homepage: six client-specified featured dishes, animated food imagery, accurate prices, category links and an Explore Full Menu CTA.
- `/menu/`: sticky category sidebar and adaptive two-, three- or four-column product cards on desktop. Mobile and tablet start with the category grid, then open a single category without a page reload. Native history, direct category links and the All Categories button are supported, including scroll restoration.
- Search: case-insensitive, partial product-name search across the entire menu, with a clear button, result counts and an empty state.
- Themes: all surfaces, typography, borders, highlights, shadows and steam styles use the existing Morning, Day, Evening and Night CSS tokens. The clock and existing theme control continue to drive the appearance.
- Motion: existing Framer Motion card reveals, CSS perspective and floating loops, restrained hot-food steam, hover and tap feedback, intersection-based animation suspension and reduced-motion support. Category images are rendered assets animated with CSS transforms.

## Menu data

`src/data/menuData.ts` is the source for every menu view and the image mapping. The 13 categories contain 76 unique entries, including 60 confirmed numeric prices and 16 unconfirmed prices. The six featured entries are drawn from the same data. Numeric prices use INR formatting and null prices display **Price on request**.

The previous site menu contained a smaller, differently named and priced curated assortment. For example, Royal Heritage Kulhad Chai was listed at ₹40, Jaipur Saffron & Cardamom Brew at ₹55 and Bold Ginger & Holy Basil Chai at ₹35. The supplied client menu specifies Cutting Chai ₹25, Kullad Chai ₹15, Adrak Chai ₹20 and Masala Chai ₹30, among other entries. The old assortment has been replaced by the authoritative client list without attempting to infer equivalence or carry over old pricing, ingredients or badges.

### Prices awaiting client confirmation (16)

| Category | Items |
| --- | --- |
| Chai Leaves & Specialty Combos | Natural Herbal Tea; Herbal + Masala Combo; Chapter Special Combo |
| Chaach, Lassi & Dahi | Natural Milk / Sweet Milk / Kesar; Plain / Masala / Mix Veg Dahi |
| Desserts & Pastries | Ice Cream (Assorted Flavors); Gulab Jamun / Rasgulla / Rajbhog; Moong Dal Halwa; Brownie With Ice Cream |
| Specialty Cakes | Chocolate Truffle Cake; Strawberry Cake; Red Velvet / Heart Red Velvet; Vanilla Cake; Butterscotch Cake |
| Cold & Energy Drinks | Slice / Maaza; Energy Drinks (Monster, Red Bull, Hell) |

## Food asset mapping

The built-in ImageGen tool created 27 individual photorealistic transparent studio food references. Each was optimized into 256px and 640px WebP versions in `public/images/menu/`. The combined size of all 54 files is 2.12 MB. The website adapts image sizes to the viewport and lazy-loads nonessential imagery.

All references are illustrative. Actual photographs of the café's serving sizes, ingredients, drinks, packaging and cake varieties are still needed for exact product presentation. Shared references carry a visible category-reference notice on the product cards. The image key on each menu entry in `src/data/menuData.ts` identifies which files to replace. A replacement uses the same key and both responsive variants, or gets its own key if only one product should change.

The generation prompts used a consistent food-studio direction with realistic textures, soft lighting, restrained contact shadows, slightly elevated presentation, isolated transparent backgrounds and no typography or watermarks. Subject prompts and corresponding file keys are listed below. These are pre-rendered images, with motion applied in the browser.

| Asset key | Visual / prompt subject |
| --- | --- |
| `chai-specials` | Warm masala chai in an earthy clay kulhad with visible clay texture |
| `cold-coffee` | Tall creamy iced coffee with ice, condensation and coffee layers |
| `thick-shakes` | Thick cookie-chocolate shake with a modest cookie piece |
| `french-fries` | Golden peri peri fries in a dark paper-lined serving cup |
| `momos` | Pleated steamed momos in a bamboo basket |
| `pizzas-bites` | Small café-style vegetable and cheese pizza on a dark plate |
| `chai-leaves-combos` | Unbranded tea tin and a bowl of loose tea leaves |
| `quick-snacks` | Golden samosas on a small dark ceramic plate |
| `patties-sandwiches` | Golden grilled triangular sandwich |
| `chaach-lassi-dahi` | White lassi in a tall glass with subtle condensation |
| `desserts-pastries` | Individual chocolate layer pastry on a dark ceramic plate |
| `specialty-cakes` | Small chocolate truffle cake with ganache and minimal decoration |
| `cold-energy-drinks` | Unbranded dark cola in a glass with ice and condensation |
| `iced-tea` | Narrow amber iced-tea glass with ice |
| `fruit-shake` | Creamy strawberry milkshake |
| `fried-momos` | Plate of crisp golden fried momos |
| `pizza-pocket` | Crisp pizza pockets with visible cheese |
| `patties` | Flaky Indian baked patties |
| `assorted-snacks` | Assorted small rolls and breaded café bites |
| `nachos` | Crisp nachos with a small side dish of sauce |
| `dahi` | Small traditional bowl of plain dahi |
| `ice-cream` | Small dessert bowl with ice cream scoops |
| `indian-sweets` | Modest serving of gulab jamun |
| `fruit-drink` | Orange-yellow mango fruit drink with ice |
| `cutting-chai` | Traditional small fluted cutting chai glass |
| `adrak-chai` | Ivory cup and saucer with ginger chai and a piece of ginger |
| `lemon-tea` | Slender amber lemon-tea glass with a lemon slice |

## Files

Created:

- `menu/index.html`
- `src/data/menuData.ts`
- `src/components/FeaturedMenuSection.tsx`
- `src/components/MenuPage.tsx`
- `src/components/MenuItemCard.tsx`
- `src/components/MenuVisual.tsx`
- `src/menu.css`
- `public/images/menu/` (54 optimized WebP assets)
- `MENU_IMPLEMENTATION.md`

Modified:

- `src/App.tsx`, `src/main.tsx`, `src/sitePages.ts`, `vite.config.ts`
- `src/data/cafeData.ts`
- `src/components/FloorsAndMenuSection.tsx`, `Navbar.tsx`, `HeroSection.tsx`, `LocationAndFooter.tsx`, `GuestInfoPage.tsx`

The project uses its existing React, TypeScript, Vite, Tailwind, Framer Motion and Lucide dependencies.

## Verification and performance

- Browser automation checked all category entries and prices, all 54 asset files, search queries and empty states, deep links and invalid URLs, native history and scroll restoration, automatic and manual theme switching, six homepage cards, featured-card navigation and the full-menu link. Keyboard selection, visible and off-screen motion states, reduced-motion behavior, hot-category steam, FAQ and privacy routes also passed. The final browser run reported zero runtime exceptions and zero failed assertions.
- Responsive browser measurements checked 320, 360, 375, 390, 430, 768, 820, 1024, 1280, 1440 and 1920 CSS-pixel widths. Category and product layouts had zero measured horizontal overflow. Screenshots were reviewed on desktop and mobile, including all four desktop themes.
- `npm run build` passed TypeScript checking and Vite's production build for the homepage, menu, FAQ and privacy pages. The final shared production JavaScript was 143.75 KB gzipped and CSS was 17.49 KB gzipped. The project has no separately configured lint script.
- Chrome local-preview measurements at a 390×844 emulated viewport with browser cache disabled and external fonts/maps blocked gave a first contentful paint of approximately 248–308 ms, DOMContentLoaded of 148–221 ms and about 190 KB transferred for 13 menu images. These are localhost measurements, so they are not representative of cellular network performance. A Lighthouse score was unavailable.
- Final real-service review, actual product photos and the 16 missing prices are outstanding client inputs.
