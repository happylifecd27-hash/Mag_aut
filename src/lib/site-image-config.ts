export const siteImageSlots = [
  {
    key: "header-logo",
    section: "Header",
    label: "Header logo",
    location: "Navigation bar on every page",
    defaultUrl: "/autumn-header-logo.png",
    defaultAlt: "Autumn Glamour Magazine",
    width: 1100,
    height: 337,
  },
  {
    key: "home-logo",
    section: "Home",
    label: "Main logo",
    location: "Brand banner on the home page",
    defaultUrl: "/autumn-logo.png",
    defaultAlt: "Autumn Glamour Magazine",
    width: 768,
    height: 768,
  },
  {
    key: "footer-logo",
    section: "Footer",
    label: "Footer logo",
    location: "Footer on every page",
    defaultUrl: "/autumn-logo.png",
    defaultAlt: "Autumn Glamour Magazine",
    width: 768,
    height: 768,
  },
  {
    key: "home-casting",
    section: "Home",
    label: "Casting & Talent image",
    location: "Casting & Talent section on the home page",
    defaultUrl:
      "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1400&q=90",
    defaultAlt: "Editorial fashion portrait on location",
    width: 1400,
    height: 1000,
  },
  {
    key: "about-portrait",
    section: "About",
    label: "Editorial portrait",
    location: "Main image on the About page",
    defaultUrl:
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1400&q=90",
    defaultAlt: "Fashion editorial portrait in a refined setting",
    width: 1400,
    height: 1000,
  },
] as const;

export type SiteImageKey = (typeof siteImageSlots)[number]["key"];

export type SiteImage = {
  key: SiteImageKey;
  section: string;
  label: string;
  location: string;
  imageUrl: string;
  altText: string;
  storagePath: string | null;
  width: number;
  height: number;
};

export function isSiteImageKey(key: string): key is SiteImageKey {
  return siteImageSlots.some((slot) => slot.key === key);
}
