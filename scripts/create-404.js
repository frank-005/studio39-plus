import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

const distDir = resolve('dist');
const indexPath = resolve(distDir, 'index.html');
const notFoundPath = resolve(distDir, '404.html');
const contentDir = resolve('src/content');
const siteSettings = JSON.parse(readFileSync(resolve(contentDir, 'site-settings.json'), 'utf8'));

if (!existsSync(indexPath)) {
  throw new Error('Cannot create GitHub Pages fallback: dist/index.html was not found.');
}

function contentRoutes(directory) {
  return readdirSync(directory)
    .filter((file) => file.endsWith('.json'))
    .map((file) => {
      const content = JSON.parse(readFileSync(join(directory, file), 'utf8'));
      if (content.published === false) return null;

      const slug = content.slug || basename(file, '.json');
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(slug)) {
        throw new Error(`Cannot create route for invalid content slug: ${slug}`);
      }

      return { slug, content };
    })
    .filter(Boolean);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function replaceMeta(html, attribute, name, content) {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`<meta\\b(?=[^>]*\\b${attribute}=["']${escapedName}["'])[^>]*>`, 'i');
  const tag = `<meta ${attribute}="${escapeHtml(name)}" content="${escapeHtml(content)}" />`;
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `  ${tag}\n  </head>`);
}

function pageHtml(template, { title, description, image, canonical, type = 'website', schemaType = 'WebPage' }) {
  let html = template.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/i, `<link rel="canonical" href="${escapeHtml(canonical)}" />`);
  html = replaceMeta(html, 'name', 'description', description);
  html = replaceMeta(html, 'property', 'og:title', title);
  html = replaceMeta(html, 'property', 'og:description', description);
  html = replaceMeta(html, 'property', 'og:type', type);
  html = replaceMeta(html, 'property', 'og:url', canonical);
  html = replaceMeta(html, 'property', 'og:image', image);
  html = replaceMeta(html, 'name', 'twitter:title', title);
  html = replaceMeta(html, 'name', 'twitter:description', description);
  html = replaceMeta(html, 'name', 'twitter:image', image);
  html = html.replace(/<link\b(?=[^>]*\brel=["']preload["'])(?=[^>]*\bas=["']image["'])[^>]*>/i, '');

  const schema = {
    '@context': 'https://schema.org',
    '@type': schemaType,
    name: title,
    url: canonical,
    description,
    image,
    isPartOf: { '@type': 'WebSite', name: siteSettings.name, url: siteSettings.url }
  };
  return html.replace('</head>', `  <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>\n  </head>`);
}

function projectHtml(template, project, slug) {
  const title = project.seoTitle || `${project.name || project.title} | Studio 39+`;
  const description = project.seoDescription || project.excerpt || project.overview || '';
  const image = project.socialImage || project.hero || project.coverImage || '';
  const canonical = `https://studio39ke.com/projects/${slug}`;
  let html = template.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/i, `<link rel="canonical" href="${canonical}" />`);
  html = replaceMeta(html, 'name', 'description', description);
  html = replaceMeta(html, 'property', 'og:title', title);
  html = replaceMeta(html, 'property', 'og:description', description);
  html = replaceMeta(html, 'property', 'og:type', 'article');
  html = replaceMeta(html, 'property', 'og:url', canonical);
  if (image) {
    const absoluteImage = image.startsWith('http') ? image : `https://studio39ke.com${image.startsWith('/') ? image : `/${image}`}`;
    html = replaceMeta(html, 'property', 'og:image', absoluteImage);
    html = replaceMeta(html, 'name', 'twitter:image', absoluteImage);

    const localVariant = image.match(/^(.*)-(720|1200|1800)\.jpg$/);
    const preload = localVariant
      ? `<link rel="preload" as="image" href="${absoluteImage}" imagesrcset="${[720, 1200, 1800].map((width) => `https://studio39ke.com${localVariant[1]}-${width}.jpg ${width}w`).join(', ')}" imagesizes="(min-width: 1280px) 1200px, calc(100vw - 2rem)" fetchpriority="high" />`
      : `<link rel="preload" as="image" href="${escapeHtml(absoluteImage)}" fetchpriority="high" />`;
    html = html.replace(/<link\b(?=[^>]*\brel=["']preload["'])(?=[^>]*\bas=["']image["'])[^>]*>/i, preload);
  }
  html = replaceMeta(html, 'name', 'twitter:title', title);
  html = replaceMeta(html, 'name', 'twitter:description', description);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.name || project.title,
    url: canonical,
    image: image ? (image.startsWith('http') ? image : `https://studio39ke.com${image.startsWith('/') ? image : `/${image}`}`) : undefined,
    creator: { '@type': 'Organization', name: 'Studio 39+', url: 'https://studio39ke.com' },
    about: project.category,
    description
  };
  html = html.replace('</head>', `  <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>\n  </head>`);
  return html;
}

const routes = [
  'about',
  'projects',
  'services',
  'contact',
  ...contentRoutes(resolve(contentDir, 'projects')).map(({ slug }) => `projects/${slug}`),
  ...contentRoutes(resolve(contentDir, 'services')).map(({ slug }) => `services/${slug}`)
];
const projects = contentRoutes(resolve(contentDir, 'projects'));
const services = contentRoutes(resolve(contentDir, 'services'));

const pageTypes = {
  about: 'AboutPage',
  projects: 'CollectionPage',
  services: 'CollectionPage',
  contact: 'ContactPage'
};

for (const route of routes) {
  const routeIndexPath = resolve(distDir, route, 'index.html');
  mkdirSync(resolve(routeIndexPath, '..'), { recursive: true });
  const projectSlug = route.startsWith('projects/') ? route.slice('projects/'.length) : '';
  const project = projects.find((entry) => entry.slug === projectSlug);
  if (project) {
    writeFileSync(routeIndexPath, projectHtml(readFileSync(indexPath, 'utf8'), project.content, project.slug));
  } else if (route.startsWith('services/')) {
    const serviceSlug = route.slice('services/'.length);
    const service = services.find((entry) => entry.slug === serviceSlug)?.content;
    if (service) {
      const title = service.metaTitle || service.seoTitle || service.title;
      const description = service.seoDescription || service.description || '';
      const canonical = `https://studio39ke.com/services/${serviceSlug}`;
      const image = service.socialImage || service.image || siteSettings.defaultOgImage;
      writeFileSync(routeIndexPath, pageHtml(readFileSync(indexPath, 'utf8'), {
        title,
        description,
        image: image.startsWith('http') ? image : `https://studio39ke.com${image.startsWith('/') ? image : `/${image}`}`,
        canonical,
        type: 'article',
        schemaType: 'Service'
      }));
    } else {
      copyFileSync(indexPath, routeIndexPath);
    }
  } else if (pageTypes[route] && siteSettings.pageSeo?.[route]) {
    const page = siteSettings.pageSeo[route];
    writeFileSync(routeIndexPath, pageHtml(readFileSync(indexPath, 'utf8'), {
      title: page.title,
      description: page.description,
      image: page.ogImage || page.image || siteSettings.defaultOgImage,
      canonical: `https://studio39ke.com/${route}`,
      schemaType: pageTypes[route]
    }));
  } else {
    copyFileSync(indexPath, routeIndexPath);
  }
}

const studioId = `${siteSettings.url}/#studio`;
const homeSchemas = [
  {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': studioId,
    name: siteSettings.name,
    legalName: siteSettings.legalName,
    url: siteSettings.url,
    image: siteSettings.defaultOgImage,
    email: siteSettings.email,
    telephone: siteSettings.phone,
    address: { '@type': 'PostalAddress', ...siteSettings.address },
    geo: { '@type': 'GeoCoordinates', ...siteSettings.geo },
    areaServed: ['Nairobi', 'Kenya', 'East Africa'],
    knowsAbout: siteSettings.keywords
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteSettings.name,
    url: siteSettings.url,
    publisher: { '@id': studioId }
  }
];
const homeHtml = readFileSync(indexPath, 'utf8').replace(
  '</head>',
  `  ${homeSchemas.map((schema) => `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`).join('\n  ')}\n  </head>`
);
writeFileSync(indexPath, homeHtml);

const sitemapRoutes = [
  { path: '/', priority: '1.0' },
  { path: '/about', priority: '0.8' },
  { path: '/projects', priority: '0.9' },
  { path: '/services', priority: '0.9' },
  { path: '/contact', priority: '0.8' },
  ...projects.map(({ slug }) => ({ path: `/projects/${slug}`, priority: '0.8' })),
  ...services.map(({ slug }) => ({ path: `/services/${slug}`, priority: '0.8' }))
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapRoutes
  .map(({ path, priority }) => `  <url><loc>${siteSettings.url}${path}</loc><priority>${priority}</priority></url>`)
  .join('\n')}\n</urlset>\n`;
writeFileSync(resolve(distDir, 'sitemap.xml'), sitemap);

copyFileSync(indexPath, notFoundPath);
console.log(`Created ${routes.length} static route entries and dist/404.html.`);
