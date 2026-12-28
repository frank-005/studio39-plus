import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

const contentDir = resolve('src/content');
const distDir = resolve('dist');
const homepage = JSON.parse(readFileSync(join(contentDir, 'homepage.json'), 'utf8'));
const about = JSON.parse(readFileSync(join(contentDir, 'about.json'), 'utf8'));
const site = JSON.parse(readFileSync(join(contentDir, 'site-settings.json'), 'utf8'));

function readEntries(folder) {
  return readdirSync(join(contentDir, folder))
    .filter((file) => file.endsWith('.json'))
    .map((file) => {
      const content = JSON.parse(readFileSync(join(contentDir, folder, file), 'utf8'));
      return { slug: content.slug || basename(file, '.json'), content };
    })
    .filter(({ content }) => content.published !== false);
}

const projects = readEntries('projects');
const services = readEntries('services');

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function safePath(value, fallback = '/') {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')
    ? value
    : fallback;
}

function safeExternalUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function link(path, label) {
  return `<a href="${escapeHtml(safePath(path))}">${escapeHtml(label)}</a>`;
}

function list(items, render) {
  const validItems = (items || []).filter(Boolean);
  return validItems.length ? `<ul>${validItems.map((item) => `<li>${render(item)}</li>`).join('')}</ul>` : '';
}

function projectSummary({ slug, content }) {
  return `<article><h2>${link(`/projects/${slug}`, content.name || content.title || slug)}</h2><p>${escapeHtml(content.excerpt || content.overview || '')}</p></article>`;
}

function serviceSummary({ slug, content }) {
  return `<article><h2>${link(`/services/${slug}`, content.title || slug)}</h2><p>${escapeHtml(content.description || content.fullDescription || '')}</p></article>`;
}

function projectFallback(project) {
  const { content } = project;
  const liveUrl = safeExternalUrl(content.liveUrl);
  return `<h1>${escapeHtml(content.name || content.title)}</h1>
    <p>${escapeHtml(content.excerpt || '')}</p>
    <p>${escapeHtml(content.overview || '')}</p>
    <dl>${content.client ? `<dt>Client</dt><dd>${escapeHtml(content.client)}</dd>` : ''}${content.studioRole ? `<dt>Role</dt><dd>${escapeHtml(content.studioRole)}</dd>` : ''}${content.architect ? `<dt>Designer</dt><dd>${escapeHtml(content.architect)}</dd>` : ''}${content.tools?.length ? `<dt>Tools</dt><dd>${escapeHtml(content.tools.join(', '))}</dd>` : ''}${content.location ? `<dt>Location</dt><dd>${escapeHtml(content.location)}</dd>` : ''}${content.category ? `<dt>Category</dt><dd>${escapeHtml(content.category)}</dd>` : ''}${content.typology ? `<dt>Type</dt><dd>${escapeHtml(content.typology)}</dd>` : ''}${content.area ? `<dt>Area</dt><dd>${escapeHtml(content.area)}</dd>` : ''}${content.year ? `<dt>Year</dt><dd>${escapeHtml(content.year)}</dd>` : ''}</dl>
    ${content.hero ? `<p><img src="${escapeHtml(safePath(content.hero))}" alt="${escapeHtml(content.imageAlt || content.name || 'Project image')}" width="1200" height="800" /></p>` : ''}
    ${list(Array.isArray(content.spatialProgram) ? content.spatialProgram : [], (zone) => `<strong>${escapeHtml(zone.title)}</strong>${zone.copy ? `: ${escapeHtml(zone.copy)}` : ''}`)}
    ${list(content.gallery, (image) => `${image.src ? `<img src="${escapeHtml(safePath(image.src))}" alt="${escapeHtml(image.alt || image.title || content.name)}" loading="lazy" width="1200" height="800" />` : ''}${image.title ? `<p>${escapeHtml(image.title)}</p>` : ''}`)}
    ${list(content.tags, (tag) => escapeHtml(tag))}
    ${liveUrl ? `<p><a href="${escapeHtml(liveUrl)}" rel="noopener noreferrer">Visit ${escapeHtml(content.client || content.name)}</a></p>` : ''}
    <p>${link('/projects', 'View all projects')}</p>`;
}

function serviceFallback(service) {
  const { content } = service;
  return `<h1>${escapeHtml(content.title)}</h1>
    <p>${escapeHtml(content.description || '')}</p>
    <p>${escapeHtml(content.fullDescription || '')}</p>
    ${list(content.deliverables, (item) => escapeHtml(item))}
    <p>${link('/services', 'View all services')}</p>`;
}

function fallbackFor(route) {
  if (route === '/') {
    const hero = homepage.heroSlides?.[0] || {};
    return `<h1>${escapeHtml(hero.title || site.name)}</h1><p>${escapeHtml(hero.description || site.defaultSeoDescription)}</p>
      <p>${link(homepage.heroPrimaryButtonUrl, homepage.heroPrimaryButtonText || 'Start a project')} · ${link(homepage.heroSecondaryButtonUrl, homepage.heroSecondaryButtonText || 'Explore our work')}</p>
      <h2>${escapeHtml(homepage.featuredProjectsHeading?.title || 'Selected projects')}</h2>${list(projects, projectSummary)}
      <h2>${escapeHtml(homepage.servicesHeading?.title || 'Services')}</h2>${list(services, serviceSummary)}`;
  }

  if (route === '/about') {
    return `<h1>${escapeHtml((about.heroTitleLines || []).join(' ') || 'About Studio 39+')}</h1>
      <p>${escapeHtml(about.heroCopy || '')}</p>${list(about.paragraphs, (paragraph) => escapeHtml(paragraph))}
      <p>${escapeHtml(about.location || site.location)}</p>`;
  }

  if (route === '/projects') {
    return `<h1>Projects</h1><p>${escapeHtml(site.pageSeo?.projects?.description || '')}</p>${list(projects, projectSummary)}`;
  }

  if (route === '/services') {
    return `<h1>Services</h1><p>${escapeHtml(site.pageSeo?.services?.description || '')}</p>${list(services, serviceSummary)}`;
  }

  if (route === '/contact') {
    return `<h1>Contact ${escapeHtml(site.name)}</h1><p>${escapeHtml(site.pageSeo?.contact?.description || '')}</p>
      <address>${escapeHtml(site.location || '')}${site.email ? `<br /><a href="mailto:${escapeHtml(site.email)}">${escapeHtml(site.email)}</a>` : ''}${site.displayPhone ? `<br /><a href="tel:${escapeHtml(site.phone)}">${escapeHtml(site.displayPhone)}</a>` : ''}</address>`;
  }

  const project = projects.find(({ slug }) => route === `/projects/${slug}`);
  if (project) return projectFallback(project);

  const service = services.find(({ slug }) => route === `/services/${slug}`);
  if (service) return serviceFallback(service);

  return `<h1>Studio 39+</h1><p>${escapeHtml(site.defaultSeoDescription || '')}</p><p>${link('/', 'Return to the homepage')}</p>`;
}

const routes = [
  '/',
  '/about',
  '/projects',
  '/services',
  '/contact',
  ...projects.map(({ slug }) => `/projects/${slug}`),
  ...services.map(({ slug }) => `/services/${slug}`)
];

for (const route of routes) {
  const routeFile = route === '/'
    ? resolve(distDir, 'index.html')
    : resolve(distDir, route.slice(1), 'index.html');
  const html = readFileSync(routeFile, 'utf8');
  const fallback = `<noscript><main id="main-content" class="content-container py-20">${fallbackFor(route)}</main></noscript>`;
  writeFileSync(routeFile, html.replace(/<noscript>[\s\S]*?<\/noscript>/i, fallback));
}

console.log(`Added JavaScript-free content for ${routes.length} routes.`);
