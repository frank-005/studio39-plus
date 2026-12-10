import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

const distDir = resolve('dist');
const indexPath = resolve(distDir, 'index.html');
const notFoundPath = resolve(distDir, '404.html');
const contentDir = resolve('src/content');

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

      return slug;
    })
    .filter(Boolean);
}

const routes = [
  'about',
  'projects',
  'services',
  'contact',
  ...contentRoutes(resolve(contentDir, 'projects')).map((slug) => `projects/${slug}`),
  ...contentRoutes(resolve(contentDir, 'services')).map((slug) => `services/${slug}`)
];

for (const route of routes) {
  const routeIndexPath = resolve(distDir, route, 'index.html');
  mkdirSync(resolve(routeIndexPath, '..'), { recursive: true });
  copyFileSync(indexPath, routeIndexPath);
}

copyFileSync(indexPath, notFoundPath);
console.log(`Created ${routes.length} static route entries and dist/404.html.`);
