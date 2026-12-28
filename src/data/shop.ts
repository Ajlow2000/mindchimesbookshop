import shopJson from './shop.json' with { type: 'json' };
import contactJson from './contact.json' with { type: 'json' };
import partnersJson from './partners.json' with { type: 'json' };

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

const { address, coordinates, contact, community } = contactJson;
const singleLine = `${address.street}, ${address.city}, ${address.state} ${address.zip}`;
const mailingLine = `${address.poBox}, ${address.city}, ${address.state} ${address.zip}`;
const encodedAddress = encodeURIComponent(singleLine);

const deltaLng = 0.0045;
const deltaLat = 0.00235;
const bbox = [
  (coordinates.lng - deltaLng).toFixed(4),
  (coordinates.lat - deltaLat).toFixed(4),
  (coordinates.lng + deltaLng).toFixed(4),
  (coordinates.lat + deltaLat).toFixed(4),
].join('%2C');

export const SHOP = {
  name: shopJson.name,
  tagline: shopJson.tagline,
  description: shopJson.description,
  siteUrl: shopJson.siteUrl,
  address: {
    ...address,
    singleLine,
    mailingLine,
  },
  coordinates,
  maps: {
    googleDirections: `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`,
    appleDirections: `https://maps.apple.com/?daddr=${encodedAddress}`,
    osmLink: `https://www.openstreetmap.org/?mlat=${coordinates.lat}&mlon=${coordinates.lng}#map=17/${coordinates.lat}/${coordinates.lng}`,
    osmEmbed: `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${coordinates.lat}%2C${coordinates.lng}`,
  },
  contact: {
    ...contact,
    emailHref: `mailto:${contact.email}`,
  },
  community,
} as const;

export const PARTNERS: PartnerLink[] = partnersJson.partners as PartnerLink[];
export const IN_STORE_OFFERINGS: StoreOffering[] = shopJson.inStoreOfferings as StoreOffering[];
