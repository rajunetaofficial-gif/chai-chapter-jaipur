// Client-supplied menu. Preserve names, grouped variants and prices exactly.
// Category thumbnails and item-specific product references have separate mappings.
export const MENU_VISUALS = {
  'chai-specials': 'Clay kulhad of chai',
  'cold-coffee': 'Iced cold coffee in a glass',
  'thick-shakes': 'Chocolate cookie shake',
  'french-fries': 'Seasoned golden fries',
  momos: 'Momos in a bamboo basket',
  'pizzas-bites': 'Cheese and vegetable pizza',
  'chai-leaves-combos': 'Tea leaves and tea tin',
  'quick-snacks': 'Golden samosas',
  'patties-sandwiches': 'Grilled sandwich',
  'chaach-lassi-dahi': 'Glass of white lassi',
  'desserts-pastries': 'Chocolate pastry slice',
  'specialty-cakes': 'Chocolate truffle cake',
  'cold-energy-drinks': 'Cold cola with ice',
  'iced-tea': 'Amber iced tea',
  'fruit-shake': 'Strawberry shake',
  'fried-momos': 'Crispy fried momos',
  'pizza-pocket': 'Golden pizza pockets',
  patties: 'Flaky baked patties',
  'assorted-snacks': 'Assorted golden fried snacks',
  nachos: 'Nachos with sauce',
  dahi: 'Bowl of dahi',
  'ice-cream': 'Scoops of ice cream',
  'indian-sweets': 'Indian sweet dessert',
  'fruit-drink': 'Mango fruit drink',
  'cutting-chai': 'Traditional cutting chai in a fluted glass',
  'adrak-chai': 'Ginger chai in an ivory cup',
  'lemon-tea': 'Lemon tea in a slender glass',
} as const;

export type MenuVisual = keyof typeof MENU_VISUALS;
export type MenuCategoryId = 'chai-specials' | 'cold-coffee' | 'thick-shakes' | 'french-fries' | 'momos' | 'pizzas-bites' | 'chai-leaves-combos' | 'quick-snacks' | 'patties-sandwiches' | 'chaach-lassi-dahi' | 'desserts-pastries' | 'specialty-cakes' | 'cold-energy-drinks';
export type CategoryAnimation = 'steam' | 'cold' | 'float' | 'botanical' | 'tilt';

export interface MenuItem {
  id: string;
  name: string;
  price: number | null;
  categoryId: MenuCategoryId;
  image: string | null;
  featured: boolean;
}

export interface MenuCategory {
  id: MenuCategoryId;
  slug: MenuCategoryId;
  name: string;
  shortName: string;
  iconAsset: MenuVisual;
  animationType: CategoryAnimation;
  items: MenuItem[];
}

type MenuRow = readonly [name: string, price: number | null, image: string | null, featured?: boolean];

function category(
  id: MenuCategoryId,
  name: string,
  shortName: string,
  animationType: CategoryAnimation,
  rows: readonly MenuRow[],
): MenuCategory {
  return {
    id,
    slug: id,
    name,
    shortName,
    iconAsset: id,
    animationType,
    items: rows.map(([name, price, image, featured = false]) => ({
      id: `${id}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`,
      name,
      price,
      categoryId: id,
      image,
      featured,
    })),
  };
}

export const MENU_CATEGORIES: MenuCategory[] = [
  category('chai-specials', 'Chai Chapter Specials', 'Chai Specials', 'steam', [
    ['Cutting Chai', 25, 'cutting-chai'],
    ['Kullad Chai', 15, 'kullad-chai'],
    ['Adrak Chai', 20, 'adrak-chai'],
    ['Masala Chai', 30, 'masala-chai', true],
    ['Ice Tea', 45, 'ice-tea'],
    ['Lemon Tea', 55, 'lemon-tea'],
    ['Classic Ice Tea', 65, 'classic-ice-tea'],
    ['5 In 1 Special Chai', 150, null],
  ]),
  category('cold-coffee', 'Cold Coffee', 'Cold Coffee', 'cold', [
    ['Plain Cold Coffee', 60, 'plain-cold-coffee'],
    ['Chocolate Cold Coffee', 70, 'chocolate-cold-coffee'],
    ['Chapter Strong Coffee', 75, 'chapter-strong-coffee', true],
    ['Cold Coffee With Ice Cream', 70, 'cold-coffee-with-ice-cream'],
    ['Zumbo Cold Coffee W/ Ice Cream', 110, 'zumbo-cold-coffee-ice-cream'],
  ]),
  category('thick-shakes', 'Thick Shakes', 'Thick Shakes', 'cold', [
    ['Oreo Shake', 75, 'oreo-shake', true],
    ['KitKat Shake', 75, 'kitkat-shake'],
    ['Strawberry Shake', 75, 'strawberry-shake'],
    ['Mango Shake', 80, 'mango-shake'],
    ['Chocolate Crush Shake', 120, 'chocolate-crush-shake'],
  ]),
  category('french-fries', 'French Fries', 'French Fries', 'float', [
    ['Small Fries', 30, 'small-fries'],
    ['Large Fries', 60, 'large-fries'],
    ['Peri Peri Fries', 50, 'peri-peri-fries', true],
    ['Masala Fries', 55, 'masala-fries'],
    ['Crickle Fries', 60, 'crickle-fries'],
    ['Mayonnaise Fries', 65, 'mayonnaise-fries'],
  ]),
  category('momos', 'Steamed & Fried Momos', 'Momos', 'steam', [
    ['Veg Momos (Small)', 25, 'veg-momos-small'],
    ['Veg Momos (Large)', 45, 'veg-momos-large'],
    ['Paneer Momos', 80, 'paneer-momos'],
    ['Cheese Momos', 85, 'cheese-momos', true],
    ['Kurkure Momos', 85, 'kurkure-momos'],
  ]),
  category('pizzas-bites', 'Pizzas & Bites', 'Pizzas & Bites', 'tilt', [
    ['Regular Pizza', 65, 'regular-pizza'],
    ['Tomato Pizza', 65, 'tomato-pizza'],
    ['Onion Pizza', 80, 'onion-pizza'],
    ['Chapter Special Pizza', 80, 'chapter-special-pizza', true],
    ['Cheese Loaded Pizza', 100, 'cheese-loaded-pizza'],
    ['Pizza Pocket / Pizza Finger', 80, 'pizza-pocket'],
  ]),
  category('chai-leaves-combos', 'Chai Leaves & Specialty Combos', 'Chai & Combos', 'botanical', [
    ['Natural Herbal Tea', null, 'natural-herbal-tea'],
    ['Herbal + Masala Combo', null, 'herbal-masala-combo'],
    ['Chapter Special Combo', null, null],
  ]),
  category('quick-snacks', 'Quick Snacks', 'Quick Snacks', 'float', [
    ['Samosa', 25, 'samosa'],
    ['Cheese Ball', 60, 'cheese-ball'],
    ['Spring Roll (Small / Reg / Lrg)', 35, 'spring-roll'],
    ['Nachos With Chutney / Sauce', 65, 'nachos'],
    ['Hara Bhara Kabab', 75, 'hara-bhara-kabab'],
    ['Herb Tikka / Falafel Kabab', 90, 'herb-tikka-falafel-kabab'],
    ['Potato Wedges', 90, 'potato-wedges'],
    ['Cheese Corn Nuggets', 100, 'cheese-corn-nuggets'],
  ]),
  category('patties-sandwiches', 'Patties & Sandwiches', 'Patties & Sandwiches', 'tilt', [
    ['Aloo Patties', 20, 'aloo-patties'],
    ['Paneer Patties / Aloo Masala', 25, 'paneer-patties-aloo-masala'],
    ['Aloo Tandoori Patties', 40, 'aloo-tandoori-patties'],
    ['Chapter Special Aloo Patties', 60, 'chapter-special-aloo-patties'],
    ['Chapter Special Paneer Patties', 80, 'chapter-special-paneer-patties'],
    ['Plain Sandwich', 30, 'plain-sandwich'],
    ['Grill Sandwich / Chapter Sandwich', 50, 'grill-sandwich'],
    ['Zumbo / Cheese Sandwich', 55, 'zumbo-cheese-sandwich'],
  ]),
  category('chaach-lassi-dahi', 'Chaach, Lassi & Dahi', 'Chaach & Lassi', 'cold', [
    ['Plain Chaach', 20, 'plain-chaach'],
    ['Masala Chaach', 25, 'masala-chaach'],
    ['Sweet Chaach', 30, 'sweet-chaach'],
    ['Lassi / Sweet Lassi', 35, 'lassi'],
    ['Dry Fruit Loaded Lassi', 80, 'dry-fruit-loaded-lassi'],
    ['Natural Milk / Sweet Milk / Kesar', null, 'natural-milk-sweet-milk-kesar'],
    ['Plain / Masala / Mix Veg Dahi', null, 'dahi'],
  ]),
  category('desserts-pastries', 'Desserts & Pastries', 'Desserts & Pastries', 'tilt', [
    ['Pastries (Butterscotch, Choco, Pineapple, Black Forest)', 30, 'pastries'],
    ['Ice Cream (Assorted Flavors)', null, 'ice-cream'],
    ['Gulab Jamun / Rasgulla / Rajbhog', null, 'gulab-jamun'],
    ['Moong Dal Halwa', null, 'moong-dal-halwa'],
    ['Brownie With Ice Cream', null, 'brownie-with-ice-cream'],
  ]),
  category('specialty-cakes', 'Specialty Cakes', 'Specialty Cakes', 'tilt', [
    ['Chocolate Truffle Cake', null, 'chocolate-truffle-cake'],
    ['Strawberry Cake', null, 'strawberry-cake'],
    ['Red Velvet / Heart Red Velvet', null, 'red-velvet-heart-red-velvet'],
    ['Vanilla Cake', null, 'vanilla-cake'],
    ['Butterscotch Cake', null, 'butterscotch-cake'],
  ]),
  category('cold-energy-drinks', 'Cold & Energy Drinks', 'Cold & Energy Drinks', 'cold', [
    ['Coca-Cola', 70, 'coca-cola-drink'],
    ['Thums Up', 50, 'thums-up-drink'],
    ['Sprite', 70, 'sprite-drink'],
    ['Slice / Maaza', null, 'mango-fruit-drink'],
    ['Energy Drinks (Monster, Red Bull, Hell)', null, null],
  ]),
];

export const MENU_ITEMS = MENU_CATEGORIES.flatMap(({ items }) => items);
// Product references are never resolved through a category thumbnail. Null is
// intentional when there is insufficient product information for a visual.
export const PRODUCT_ASSET_MANIFEST = MENU_ITEMS.map(item => ({
  productId: item.id,
  productName: item.name,
  categoryId: item.categoryId,
  imagePath: item.image ? `/images/menu/products/${item.image}-640.webp` : null,
  thumbnailPath: item.image ? `/images/menu/products/${item.image}-256.webp` : null,
  assetType: 'product' as const,
  source: item.image ? 'ImageGen' as const : 'client asset required' as const,
  verification: item.image ? 'illustrative reference; café presentation unconfirmed' : 'missing product reference',
  photography: item.image ? 'illustrative' as const : 'unavailable' as const,
}));
export const PRODUCT_ASSET_BY_ID = new Map(PRODUCT_ASSET_MANIFEST.map(asset => [asset.productId, asset]));
export type ProductAsset = (typeof PRODUCT_ASSET_MANIFEST)[number];
export const FEATURED_ITEMS = MENU_ITEMS.filter(({ featured }) => featured);
export const DEFAULT_MENU_CATEGORY = MENU_CATEGORIES[0];

export const MENU_CATEGORY_BY_ID = new Map(MENU_CATEGORIES.map(entry => [entry.id, entry]));

const priceFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatMenuPrice(price: number | null) {
  return price === null ? 'Price on request' : priceFormatter.format(price);
}

export function categoryHref(id: MenuCategoryId) {
  return `/menu/?category=${encodeURIComponent(id)}`;
}

export function menuImageSrc(image: MenuVisual, size: 256 | 640 = 640) {
  return `/images/menu/${image}-${size}.webp`;
}
