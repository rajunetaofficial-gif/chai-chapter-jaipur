export const PAGE_PATHS = {
  home: '/',
  menu: '/menu/',
  privacy: '/privacy-policy/',
  faq: '/faqs/',
} as const;

export type SitePage = keyof typeof PAGE_PATHS;

export function getSitePage(pathname: string): SitePage {
  const path = pathname.replace(/\/index\.html$/, '').replace(/\/+$/, '');
  if (path === '/privacy-policy') return 'privacy';
  if (path === '/faqs') return 'faq';
  if (path === '/menu') return 'menu';
  return 'home';
}
