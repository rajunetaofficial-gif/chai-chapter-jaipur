import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { HtmlTagDescriptor, Plugin } from 'vite';
import { CAFE_INFO, FLOOR_SPACES, GALLERY_PHOTOS, MEMORIES } from '../src/data/cafeData';
import { MENU_CATEGORIES, formatMenuPrice } from '../src/data/menuData';
import { FAQS, GuestInfoPage } from '../src/components/GuestInfoPage';
import { getSitePage, PAGE_PATHS, type SitePage } from '../src/sitePages';

const pages: Record<SitePage, { title: string; description: string; name: string }> = {
  home: {
    name: 'Home',
    title: 'Chai Chapter Jaipur | Rooftop Café on Sirsi Road',
    description: 'Visit Chai Chapter Jaipur in Panchyawala for kulhad chai, coffee, bakery, rooftop seating and private celebrations. Book your table on WhatsApp.',
  },
  menu: {
    name: 'Menu',
    title: 'Chai, Coffee & Café Menu | Chai Chapter Jaipur',
    description: 'Explore the Chai Chapter Jaipur menu and prices, including signature chai, coffee, momos, pizza, shakes, snacks, bakery and desserts.',
  },
  faq: {
    name: 'Frequently Asked Questions',
    title: 'FAQs & Table Booking | Chai Chapter Jaipur',
    description: 'Plan your visit to Chai Chapter Jaipur on Sirsi Road. Find opening hours, directions, rooftop table bookings, birthday celebrations and private event information.',
  },
  privacy: {
    name: 'Privacy Policy',
    title: 'Privacy Policy | Chai Chapter Jaipur',
    description: 'Read how Chai Chapter Jaipur handles website visits, table reservation details, WhatsApp enquiries and privacy requests.',
  },
};

const socialImage = '/images/og-chai-chapter-jaipur.jpg';
const socialImageAlt = 'Golden lanterns and wicker seating at the Chai Chapter Jaipur rooftop café';
const productionOrigin = 'https://chaichapterjaipur.com';
const locationPhotos = [...new Set([
  ...GALLERY_PHOTOS.map(photo => photo.src),
  ...MEMORIES.map(memory => memory.image),
  ...FLOOR_SPACES.map(space => space.image),
])];

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]!);
}

function normalizeOrigin(value?: string) {
  if (!value?.trim()) return undefined;
  const url = new URL(value.trim());
  if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash || url.username || url.password) {
    throw new Error('SITE_URL must be the secure public website origin, such as https://your-domain.example');
  }
  return url.origin;
}

function contentWithoutJavaScript(page: SitePage) {
  if (page === 'faq' || page === 'privacy') {
    return renderToStaticMarkup(React.createElement(GuestInfoPage, { page }));
  }
  const nav = `<nav aria-label="Main navigation"><a href="/">Home</a> · <a href="/menu/">Menu</a> · <a href="/faqs/">FAQs</a> · <a href="/privacy-policy/">Privacy Policy</a></nav>`;
  const contact = `<p><a href="tel:+${CAFE_INFO.whatsappNumber}">${escapeHtml(CAFE_INFO.phoneDisplay)}</a> · <a href="https://wa.me/${CAFE_INFO.whatsappNumber}">Contact us on WhatsApp</a> · <a href="${escapeHtml(CAFE_INFO.mapsQueryUrl)}">Get directions on Google Maps</a></p>`;
  let content: string;
  if (page === 'menu') {
    content = `<h1>Chai Chapter Jaipur Menu</h1><p>${escapeHtml(pages.menu.description)}</p>${MENU_CATEGORIES.map(category => `<section><h2>${escapeHtml(category.name)}</h2><ul>${category.items.map(item => `<li>${escapeHtml(item.name)} — ${escapeHtml(formatMenuPrice(item.price))}</li>`).join('')}</ul></section>`).join('')}`;
  } else {
    content = `<h1>${escapeHtml(CAFE_INFO.name)}</h1><p>${escapeHtml(pages.home.description)}</p><h2>Our café spaces</h2>${FLOOR_SPACES.map(space => `<section><h3>${escapeHtml(space.title)}</h3><p>${escapeHtml(space.description)}</p></section>`).join('')}<h2>Visit Chai Chapter Jaipur</h2><address>${escapeHtml(CAFE_INFO.addressLine1)}, ${escapeHtml(CAFE_INFO.addressLine2)}</address><h2>Opening hours</h2><p>Monday–Sunday, 7:00 AM–11:30 PM</p><ul>${CAFE_INFO.hours.map(hour => `<li>${escapeHtml(hour.label)}: ${escapeHtml(hour.time)}</li>`).join('')}</ul><p><a href="/menu/">Explore our full café menu and prices</a></p>`;
  }
  return `<main style="max-width:72rem;margin:0 auto;padding:2rem;line-height:1.65">${nav}${content}${contact}</main>`;
}

function structuredData(page: SitePage, origin?: string) {
  const absolute = (path: string) => origin ? new URL(path, origin).href : undefined;
  const businessId = absolute('/#cafe');
  const siteId = absolute('/#website');
  const pageUrl = absolute(PAGE_PATHS[page]);
  const menuId = absolute('/menu/#menu');
  const business = {
    '@type': 'CafeOrCoffeeShop',
    '@id': businessId,
    name: CAFE_INFO.name,
    description: pages.home.description,
    url: absolute('/'),
    telephone: `+${CAFE_INFO.whatsappNumber}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${CAFE_INFO.addressLine1}, Panchyawala`,
      addressLocality: CAFE_INFO.city,
      addressRegion: 'Rajasthan',
      postalCode: '302041',
      addressCountry: 'IN',
    },
    geo: { '@type': 'GeoCoordinates', latitude: CAFE_INFO.latitude, longitude: CAFE_INFO.longitude },
    hasMap: CAFE_INFO.mapsQueryUrl,
    sameAs: [CAFE_INFO.instagramUrl],
    logo: absolute('/images/raju-neta-gold.webp'),
    image: origin ? ['/images/gallery/rooftop-rattan.webp', '/images/gallery/courtyard-after-dark.webp', '/images/gallery/roadside-kiosk.webp'].map(absolute) : undefined,
    openingHoursSpecification: { '@type': 'OpeningHoursSpecification', ...CAFE_INFO.openingHours },
    acceptsReservations: true,
    servesCuisine: ['Indian', 'Café', 'Bakery'],
    menu: absolute(PAGE_PATHS.menu),
  };
  const webPage = {
    '@type': page === 'faq' ? 'FAQPage' : 'WebPage',
    '@id': pageUrl ? `${pageUrl}#webpage` : undefined,
    url: pageUrl,
    name: pages[page].title,
    description: pages[page].description,
    inLanguage: 'en-IN',
    isPartOf: siteId ? { '@id': siteId } : undefined,
    about: businessId ? { '@id': businessId } : undefined,
    ...(page === 'faq' ? {
      mainEntity: FAQS.map(faq => ({
        '@type': 'Question', name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: renderToStaticMarkup(React.createElement(React.Fragment, null, faq.answer)) },
      })),
    } : page === 'menu' && menuId ? { mainEntity: { '@id': menuId } } : {}),
  };
  const graph: object[] = [webPage];
  if (page === 'home') {
    graph.unshift(business);
    if (siteId) graph.push({
      '@type': 'WebSite', '@id': siteId, url: absolute('/'), name: CAFE_INFO.name,
      alternateName: 'Chai Chapter', inLanguage: 'en-IN', publisher: { '@id': businessId },
    });
  }
  if (page === 'menu') graph.push({
    '@type': 'Menu', '@id': menuId, name: `${CAFE_INFO.name} menu`, url: pageUrl, inLanguage: 'en-IN',
    hasMenuSection: MENU_CATEGORIES.map(category => ({
      '@type': 'MenuSection', name: category.name,
      hasMenuItem: category.items.map(item => ({
        '@type': 'MenuItem', name: item.name,
        ...(item.price === null ? {} : { offers: { '@type': 'Offer', price: item.price, priceCurrency: 'INR' } }),
      })),
    })),
  });
  if (page !== 'home' && origin) graph.push({
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: CAFE_INFO.name, item: absolute('/') },
      { '@type': 'ListItem', position: 2, name: pages[page].name, item: pageUrl },
    ],
  });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

function buildSitemap(origin: string) {
  const urls = Object.values(PAGE_PATHS).map(path => {
    const images = path === '/' ? locationPhotos.map(image => `<image:image><image:loc>${escapeHtml(new URL(image, origin).href)}</image:loc></image:image>`).join('') : '';
    return `  <url><loc>${escapeHtml(new URL(path, origin).href)}</loc>${images}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`;
}

export function siteSeo(env: { SITE_URL?: string; GOOGLE_SITE_VERIFICATION?: string; BING_SITE_VERIFICATION?: string }): Plugin {
  const origin = normalizeOrigin(env.SITE_URL) ?? productionOrigin;
  for (const token of [env.GOOGLE_SITE_VERIFICATION, env.BING_SITE_VERIFICATION]) {
    if (token && !/^[A-Za-z0-9_-]{1,200}$/.test(token)) throw new Error('Site verification must use only the verification token supplied by the search console.');
  }
  const robots = `User-agent: *\nAllow: /\n${origin ? `\nSitemap: ${origin}/sitemap.xml\n` : ''}`;
  const sitemap = origin ? buildSitemap(origin) : undefined;
  return {
    name: 'chai-chapter-seo',
    transformIndexHtml(_html, context) {
      const page = getSitePage(context.path.split(/[?#]/)[0]);
      const meta = pages[page];
      const tag = (name: string, content: string, property = false): HtmlTagDescriptor => ({ tag: 'meta', attrs: { [property ? 'property' : 'name']: name, content }, injectTo: 'head' });
      const tags: HtmlTagDescriptor[] = [
        { tag: 'title', children: escapeHtml(meta.title), injectTo: 'head' },
        tag('description', meta.description),
        tag('robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'),
        tag('og:type', 'website', true),
        tag('og:site_name', CAFE_INFO.name, true),
        tag('og:locale', 'en_IN', true),
        tag('og:title', meta.title, true),
        tag('og:description', meta.description, true),
        tag('twitter:card', 'summary_large_image'),
        tag('twitter:title', meta.title),
        tag('twitter:description', meta.description),
        { tag: 'script', attrs: { type: 'application/ld+json' }, children: structuredData(page, origin), injectTo: 'head' },
        { tag: 'noscript', children: contentWithoutJavaScript(page), injectTo: 'body' },
      ];
      if (origin) {
        const canonical = new URL(PAGE_PATHS[page], origin).href;
        const image = new URL(socialImage, origin).href;
        tags.push(
          { tag: 'link', attrs: { rel: 'canonical', href: canonical }, injectTo: 'head' },
          tag('og:url', canonical, true),
          tag('og:image', image, true),
          tag('og:image:type', 'image/jpeg', true),
          tag('og:image:width', '1200', true),
          tag('og:image:height', '630', true),
          tag('og:image:alt', socialImageAlt, true),
          tag('twitter:image', image),
          tag('twitter:image:alt', socialImageAlt),
        );
      }
      if (env.GOOGLE_SITE_VERIFICATION) tags.push(tag('google-site-verification', env.GOOGLE_SITE_VERIFICATION));
      if (env.BING_SITE_VERIFICATION) tags.push(tag('msvalidate.01', env.BING_SITE_VERIFICATION));
      return tags;
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = request.url?.split('?')[0];
        if (path !== '/robots.txt' && path !== '/sitemap.xml') return next();
        const content = path === '/robots.txt' ? robots : sitemap;
        response.statusCode = content ? 200 : 404;
        response.setHeader('Content-Type', path === '/robots.txt' || !content ? 'text/plain; charset=utf-8' : 'application/xml; charset=utf-8');
        response.end(content ?? 'Sitemap is available when SITE_URL is configured.');
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
      if (sitemap) this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap });
    },
  };
}
