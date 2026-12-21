export const CAFE_INFO = {
  name: 'Chai Chapter Jaipur',
  fullName: 'Chai Chapter Jaipur',
  byline: 'By Raju Neta',
  city: 'Jaipur',
  taglineSignature: 'Your Cup, Your Signature',
  taglineEnglish: 'A place to meet, a place to eat, a place to create memories.',
  crestSubtitle: 'Est. Sirsi Road • Jaipur',
  phoneDisplay: '+91 63770 05465',
  whatsappNumber: '916377005465',
  instagramHandle: '@chaichapter_jaipur',
  instagramUrl: 'https://www.instagram.com/chaichapter_jaipur/',
  addressLine1: 'WM7W+M6M, Sirsi Road',
  addressLine2: 'Panchyawala, Jaipur, Rajasthan 302041',
  plusCode: 'WM7W+M6M',
  latitude: 26.9142024,
  longitude: 75.6955604,
  googleRating: 5,
  googleReviewCount: 33,
  mapsQueryUrl:
    'https://www.google.com/maps/place/Chai+chapter+Jaipur/@26.9142024,75.6955604,17z/data=!4m8!3m7!1s0x396c4d006df1d425:0xfd29e0ac9dda8cb0!8m2!3d26.9142024!4d75.6955604!9m1!1b1!16s%2Fg%2F11nvzgznb4',
  mapsReviewsUrl:
    'https://www.google.com/maps/place/Chai+chapter+Jaipur/@26.9142024,75.6955604,17z/data=!4m8!3m7!1s0x396c4d006df1d425:0xfd29e0ac9dda8cb0!8m2!3d26.9142024!4d75.6955604!9m1!1b1!16s%2Fg%2F11nvzgznb4',
  mapsEmbedUrl:
    'https://maps.google.com/maps?q=26.9142024%2C75.6955604&z=17&output=embed',
  openingHours: {
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '07:00',
    closes: '23:30',
  },
  hours: [
    { label: 'Morning Brews & Breakfast', time: '07:00 AM – 12:00 PM' },
    { label: 'Afternoon Lounge & Bakery', time: '12:00 PM – 06:00 PM' },
    { label: 'Nocturnal Rooftop & Chai Bar', time: '06:00 PM – 11:30 PM' },
  ],
};

export interface FloorSpace {
  id: string;
  bookingOption: string;
  floor: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  capacity: string;
  image: string;
}

export const FLOOR_SPACES: FloorSpace[] = [
  {
    id: 'ground',
    bookingOption: 'Ground Floor — Edison Courtyard Patio',
    floor: 'Ground Floor',
    title: 'The Courtyard & Kulhad Bar',
    subtitle: 'Café • Bakery • Fresh Juice • Outdoor Patio',
    description:
      'Step beneath warm Edison bulbs and swaying palms to the signature illuminated Chai Chapter Jaipur bar. Sip hand-whisked spiced kulhad chai beside our Jaipur heritage art wall.',
    highlights: ['Live Kulhad Chai Counter', 'Fresh Artisan Bakery', 'Jaipur Heritage Art Wall', 'Smoking Zone Patio'],
    capacity: 'Up to 32 Guests',
    image: '/images/gallery/courtyard-after-dark.webp',
  },
  {
    id: 'first',
    bookingOption: 'First Floor — Private Lounge & Banquet',
    floor: 'First Floor',
    title: 'Private Lounge & Banquet',
    subtitle: 'Private Space • Celebrations • Corporate Meets',
    description:
      'An intimate, sound-curated velvet and warm-oak lounge crafted for late-night conversations, birthday soirées, acoustic evenings, and private celebrations.',
    highlights: ['Dedicated Private Space', 'Custom Party Platters', 'Ambient Mood Lighting', 'Priority Table Service'],
    capacity: 'Up to 45 Guests',
    image: '/images/gallery/patio-poster-wall.webp',
  },
  {
    id: 'second',
    bookingOption: 'Second Floor — Starlight Rooftop Café',
    floor: 'Second Floor',
    title: 'Starlight Rooftop Terrace',
    subtitle: 'Open-Air Night Lounge • Jaipur Breeze',
    description:
      'Draped canopies, amber lantern light, and cool Sirsi Road night air. Our rooftop sanctuary pairs late-night cardamom brews with gourmet snacks under the Jaipur stars.',
    highlights: ['Open-Sky Draped Cabanas', 'Golden Amber Canopy', 'Late-Night Chai Rituals', 'Curated Acoustic Playlist'],
    capacity: 'Up to 38 Guests',
    image: '/images/gallery/rooftop-rattan.webp',
  },
];


export interface GalleryPhoto {
  id: string;
  src: string;
  fallback: string;
  title: string;
  category: 'Courtyard' | 'Rooftop' | 'The Kiosk' | 'Cafe Details';
  caption: string;
  aspect: 'tall' | 'wide' | 'square';
}

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'g1',
    src: '/images/gallery/poster-wall-original.webp',
    fallback: '/images/gallery/poster-wall-original.webp',
    title: 'The Original Chapter Wall',
    category: 'Cafe Details',
    caption: 'The poster wall that gives every cup its unmistakable Chai Chapter backdrop.',
    aspect: 'wide',
  },
  {
    id: 'g2',
    src: '/images/gallery/patio-poster-wall.webp',
    fallback: '/images/gallery/patio-poster-wall.webp',
    title: 'Warm Patio Evenings',
    category: 'Courtyard',
    caption: 'Open-air seating, vintage cafe art and the warm glow of a Jaipur evening.',
    aspect: 'tall',
  },
  {
    id: 'g3',
    src: '/images/gallery/kiosk-glow.webp',
    fallback: '/images/gallery/kiosk-glow.webp',
    title: 'The Glowing Chai Kiosk',
    category: 'The Kiosk',
    caption: 'Our signature tea bar lit in amber, ready for the evening pour.',
    aspect: 'tall',
  },
  {
    id: 'g4',
    src: '/images/gallery/vintage-cafe-wall.webp',
    fallback: '/images/gallery/vintage-cafe-wall.webp',
    title: 'Vintage Cafe Stories',
    category: 'Cafe Details',
    caption: 'A gallery of chai, coffee and Jaipur-inspired artwork under warm spotlights.',
    aspect: 'wide',
  },
  {
    id: 'g5',
    src: '/images/gallery/rooftop-garden.webp',
    fallback: '/images/gallery/rooftop-garden.webp',
    title: 'Twilight Garden Lounge',
    category: 'Rooftop',
    caption: 'Soft drapes, garden greens and woven lamps above the Jaipur skyline.',
    aspect: 'tall',
  },
  {
    id: 'g6',
    src: '/images/gallery/rooftop-rattan.webp',
    fallback: '/images/gallery/rooftop-rattan.webp',
    title: 'Rattan Under The Blue Hour',
    category: 'Rooftop',
    caption: 'A wide-open rooftop lounge framed by warm lanterns and twilight skies.',
    aspect: 'wide',
  },
  {
    id: 'g7',
    src: '/images/gallery/rooftop-dusky.webp',
    fallback: '/images/gallery/rooftop-dusky.webp',
    title: 'Dusky Rooftop Retreat',
    category: 'Rooftop',
    caption: 'An intimate corner beneath the glass pergola and amber woven lights.',
    aspect: 'tall',
  },
  {
    id: 'g8',
    src: '/images/gallery/rooftop-pergola.webp',
    fallback: '/images/gallery/rooftop-pergola.webp',
    title: 'The Private Pergola',
    category: 'Rooftop',
    caption: 'A draped rooftop nook made for celebrations and long conversations.',
    aspect: 'tall',
  },
  {
    id: 'g9',
    src: '/images/gallery/roadside-kiosk.webp',
    fallback: '/images/gallery/roadside-kiosk.webp',
    title: 'Sirsi Road After Dark',
    category: 'The Kiosk',
    caption: 'The roadside counter and cafe beacon glowing against the Jaipur night.',
    aspect: 'tall',
  },
  {
    id: 'g10',
    src: '/images/gallery/sign-night.webp',
    fallback: '/images/gallery/sign-night.webp',
    title: 'The Chapter Beacon',
    category: 'Cafe Details',
    caption: 'Our illuminated sign rising above Sirsi Road beneath a crescent moon.',
    aspect: 'tall',
  },
  {
    id: 'g11',
    src: '/images/gallery/kiosk-front.webp',
    fallback: '/images/gallery/kiosk-front.webp',
    title: 'The Signature Pour',
    category: 'The Kiosk',
    caption: 'Tea jars, warm light and the Chai Chapter medallion at the heart of the cafe.',
    aspect: 'tall',
  },
  {
    id: 'g12',
    src: '/images/gallery/courtyard-after-dark.webp',
    fallback: '/images/gallery/courtyard-after-dark.webp',
    title: 'Courtyard After Dark',
    category: 'Courtyard',
    caption: 'Rattan seating, trailing palms and a canopy of glowing Edison bulbs.',
    aspect: 'tall',
  },
];

export interface MemoryCard {
  id: string;
  title: string;
  locationTag: string;
  note: string;
  image: string;
  format: 'portrait' | 'landscape';
  position?: string;
}

export const MEMORIES: MemoryCard[] = [
  {
    id: 'm1',
    title: 'Golden Lights, Unhurried Evenings',
    locationTag: 'Courtyard · After Dark',
    note: 'Amber bulbs, swaying palms and a favourite corner to settle into. Some evenings are made for one more cup of chai.',
    image: '/images/gallery/courtyard-after-dark.webp',
    format: 'portrait',
    position: 'center 60%',
  },
  {
    id: 'm2',
    title: 'A Wall Full of Stories',
    locationTag: 'The Chapter Wall',
    note: 'Jaipur-inspired art, vintage coffee posters and playful details make this little wall a favourite backdrop for memories.',
    image: '/images/gallery/poster-wall-original.webp',
    format: 'landscape',
    position: 'center 65%',
  },
  {
    id: 'm3',
    title: 'A Table for Every Story',
    locationTag: 'Courtyard · Patio',
    note: 'Green chairs, warm lighting and a table waiting for good company, laughter and conversations that carry on over chai.',
    image: '/images/gallery/patio-poster-wall.webp',
    format: 'portrait',
    position: 'center 72%',
  },
  {
    id: 'm4',
    title: 'A Little Light on Sirsi Road',
    locationTag: 'Sirsi Road · Moonlit Nights',
    note: 'Our glowing sign beneath the crescent moon, a familiar invitation to pause, step inside and make yourself at home.',
    image: '/images/gallery/sign-night.webp',
    format: 'portrait',
  },
  {
    id: 'm5',
    title: 'The Simple Joy of Chai',
    locationTag: 'A Moment at the Counter',
    note: 'A quiet sip beside our illuminated tea counter. The most meaningful moments can be the simplest ones.',
    image: '/images/patron-kulhad-wide.webp',
    format: 'landscape',
    position: 'right center',
  },
  {
    id: 'm6',
    title: 'Conversations Beneath the Lights',
    locationTag: 'Courtyard · Evening Chai',
    note: 'Wicker seats, glowing Edison bulbs and an easy rhythm of conversation. A little escape in the middle of Jaipur.',
    image: '/images/courtyard-lights.webp',
    format: 'portrait',
    position: 'center 65%',
  },
  {
    id: 'm7',
    title: 'Warmth at the Chai Counter',
    locationTag: 'The Signature Kiosk',
    note: 'Rows of café treats, golden lights and the familiar welcome of the tea bar at the heart of Chai Chapter.',
    image: '/images/kiosk-front-bench.webp',
    format: 'portrait',
    position: 'center 55%',
  },
  {
    id: 'm8',
    title: 'Golden Hour Upstairs',
    locationTag: 'Rooftop · Twilight',
    note: 'Soft curtains, woven lanterns and the open Jaipur sky make the rooftop a beautiful place to slow down.',
    image: '/images/gallery/rooftop-garden.webp',
    format: 'portrait',
    position: 'center 58%',
  },
  {
    id: 'm9',
    title: 'Above the City, Together',
    locationTag: 'Rooftop · Blue Hour',
    note: 'As the sky turns blue and the lights come alive, our rooftop becomes a setting for celebrations, catch-ups and quiet shared moments.',
    image: '/images/gallery/rooftop-rattan.webp',
    format: 'landscape',
  },
];

export interface ReviewItem {
  id: string;
  author: string;
  rating: number;
  date: string;
  quote: string;
  isExcerpt?: boolean;
}

export const REVIEWS: ReviewItem[] = [
  {
    id: 'r1',
    author: 'Ajay Palawat',
    rating: 5,
    date: 'A month ago',
    quote: 'If you love chai, Chai Chapter is the perfect place for you! From the amazing chai experience to the cozy vibes and welcoming atmosphere...',
    isExcerpt: true,
  },
  {
    id: 'r2',
    author: 'Ramesh Chopra',
    rating: 5,
    date: 'A month ago',
    quote: 'It was very nice experience at diwali we have enjoy food juice extra',
  },
  {
    id: 'r3',
    author: 'Dr. Nirmal Kumar',
    rating: 5,
    date: 'A month ago',
    quote: 'Best tea have i have drink in jaipur, must visit and try it was natural and super in taste 😋',
  },
  {
    id: 'r4',
    author: 'Deepak Jangid',
    rating: 5,
    date: 'A month ago',
    quote: 'It was the perfect loction for tea best in jaipur',
  },
  {
    id: 'r5',
    author: 'Sammer Dayma',
    rating: 5,
    date: 'A month ago',
    quote: 'Amazing ambience, delicious chai, and a wonderful vibe! Every sip of chai feels special, and the café is a perfect spot to relax...',
    isExcerpt: true,
  },
];
