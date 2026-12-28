import bannerJson from './banner.json' with { type: 'json' };

export interface AnnouncementBanner {
  enabled: boolean;
  label?: string;
  message?: string;
  linkText?: string;
  linkHref?: string;
}

export const BANNER: AnnouncementBanner = bannerJson as AnnouncementBanner;
