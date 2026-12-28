export interface PartnerLink {
  id: 'bookshop' | 'libro';
  name: string;
  eyebrow: string;
  tagline: string;
  description: string;
  highlights: string[];
  ctaLabel: string;
  url: string;
  accent: 'sage' | 'brass';
}

export interface StoreOffering {
  title: string;
  summary: string;
  detail: string;
}

export const SHOP = {
  name: 'Mind Chimes Bookshop',
  tagline: 'Where Words and Readers Resonate',
  description:
    'An independent bookshop in downtown Three Lakes, Wisconsin — offering thoughtfully curated books for all ages, Rishi loose-leaf teas, stationery, and nearly-new reads.',
  siteUrl: 'https://www.mindchimesbookshop.com',
  address: {
    street: '1766 Superior Street',
    poBox: 'PO Box 2',
    city: 'Three Lakes',
    state: 'WI',
    zip: '54562',
    country: 'US',
    neighborhood: 'Downtown Three Lakes, Wisconsin',
    singleLine: '1766 Superior Street, Three Lakes, WI 54562',
    mailingLine: 'PO Box 2, Three Lakes, WI 54562',
  },
  coordinates: {
    lat: 45.798575,
    lng: -89.168539,
  },
  maps: {
    googleDirections:
      'https://www.google.com/maps/dir/?api=1&destination=1766+Superior+Street,+Three+Lakes,+WI+54562',
    appleDirections:
      'https://maps.apple.com/?daddr=1766+Superior+Street,+Three+Lakes,+WI+54562',
    osmLink:
      'https://www.openstreetmap.org/?mlat=45.798575&mlon=-89.168539#map=17/45.798575/-89.168539',
    osmEmbed:
      'https://www.openstreetmap.org/export/embed.html?bbox=-89.1730%2C45.7962%2C-89.1640%2C45.8009&layer=mapnik&marker=45.798575%2C-89.168539',
  },
  contact: {
    phoneDisplay: '(715) 546-4222',
    phoneHref: 'tel:+17155464222',
    phoneNote:
      "Don't hesitate to leave a message — we may be unable to answer while helping a customer in the shop.",
    email: 'MindChimesBookshop@gmail.com',
    emailHref: 'mailto:MindChimesBookshop@gmail.com',
  },
  community: {
    chamberName: 'Three Lakes Chamber of Commerce',
    chamberUrl: 'https://www.threelakes.com/',
  },
} as const;

export const PARTNERS: PartnerLink[] = [
  {
    id: 'bookshop',
    name: 'Bookshop.org',
    eyebrow: 'Print Books & Curated Lists',
    tagline: 'Order physical books online and ship straight to your door.',
    description:
      'Browse millions of titles, new releases, and hand-picked reading lists through our Bookshop.org storefront. Every order placed through our link directly supports Mind Chimes Bookshop.',
    highlights: [
      'Ships anywhere in the United States',
      'Full profit margin credited to Mind Chimes',
      'Browse curated lists, bestsellers, and gift ideas',
    ],
    ctaLabel: 'Shop Print Books on Bookshop.org',
    url: 'https://bookshop.org/shop/mindchimesbookshop',
    accent: 'sage',
  },
  {
    id: 'libro',
    name: 'Libro.fm',
    eyebrow: 'Independent Audiobooks',
    tagline: 'Listen to DRM-free audiobooks while supporting your local bookshop.',
    description:
      'Choose from hundreds of thousands of audiobooks with flexible monthly memberships or single-title purchases — with Mind Chimes Bookshop selected as your local independent bookstore.',
    highlights: [
      'DRM-free audiobooks you truly own',
      'Monthly memberships, gift bundles, and a la carte titles',
      'Every credit and purchase supports Mind Chimes',
    ],
    ctaLabel: 'Explore Audiobooks on Libro.fm',
    url: 'https://libro.fm/explore?bookstore=mindchimes',
    accent: 'brass',
  },
];

export const IN_STORE_OFFERINGS: StoreOffering[] = [
  {
    title: 'Curated Books for All Ages',
    summary: 'Literary fiction, Northwoods nonfiction, mysteries, poetry, and a vibrant children’s corner.',
    detail:
      'Every shelf is chosen with care for curious readers — from acclaimed contemporary fiction and regional Wisconsin history to picture books and young adult favorites.',
  },
  {
    title: 'Rishi Loose-Leaf Teas',
    summary: 'Served warm in the shop, brewed to go, or packaged with teaware for home.',
    detail:
      'As a proud purveyor of Rishi Tea & Botanicals, we brew fresh loose-leaf cups to enjoy while you browse and stock packaged blends and teaware for your own reading rituals.',
  },
  {
    title: 'Journals & Stationery',
    summary: 'Tactile notebooks, greeting cards, and thoughtful paper goods.',
    detail:
      'Pair your next read with fine journals, artful note cards, bookmarks, and literary gifts curated for writers, letter-senders, and notebook collectors.',
  },
  {
    title: 'Nearly-New Books',
    summary: 'Overstocked and gently read titles in excellent condition.',
    detail:
      'Discover hidden gems at friendly prices in our rotating nearly-new section. Please note that we no longer purchase used books directly from customers.',
  },
];
