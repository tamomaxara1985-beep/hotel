export type SiteInfo = {
  name: string;
  tagline: string;
  location: string;
  email: string;
  phone: string;
  addressLines: string[];
};

export const SITE: SiteInfo = {
  name: 'Pine Hollow Retreat',
  tagline: 'Cottages & camping in the heart of the forest',
  location: 'Greenwood Valley',
  email: 'stay@pinehollow.example',
  phone: '+1 (555) 014-7788',
  addressLines: ['12 Forest Trail Road', 'Greenwood Valley, GA 30000'],
};
