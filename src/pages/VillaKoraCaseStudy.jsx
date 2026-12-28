import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import CaseStudyFacts from '../components/CaseStudyFacts';
import { imageSrcSet, optimizedImageUrl } from '../utils/images';
import { projectSchema } from '../utils/schema';

function VillaKoraCaseStudy({ project }) {
  return (
    <main className="pt-24 pb-20 sm:pt-28 md:pt-32">
      <SEO
        title={project.seoTitle}
        description={project.seoDescription}
        image={optimizedImageUrl(project.socialImage || project.hero, 1600)}
        type="article"
        schema={projectSchema(project)}
      />

      <section className="content-container">
        <Link to="/projects" className="inline-flex min-h-11 items-center text-xs font-semibold uppercase tracking-[0.2em] text-charcoal/70 hover:text-charcoal dark:text-sand dark:hover:text-ivory">
          &larr; All projects
        </Link>
        <div className="grid gap-8 py-10 md:py-16 lg:grid-cols-[1.1fr_.9fr] lg:items-end">
          <div>
            <p className="eyebrow">{project.cardSubtitle}</p>
            <h1 className="mt-5 text-balance font-serif text-5xl font-medium leading-[0.95] tracking-tight text-charcoal sm:text-6xl lg:text-7xl dark:text-ivory">
              {project.name}
            </h1>
            <p className="mt-7 max-w-2xl text-base leading-8 text-charcoal/72 sm:text-lg sm:leading-9 dark:text-sand">
              {project.overview}
            </p>
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-7 inline-flex min-h-11 items-center border-b border-charcoal/50 pb-1 text-xs font-semibold uppercase tracking-[0.18em] text-charcoal hover:border-charcoal dark:border-sand/50 dark:text-ivory dark:hover:border-ivory"
            >
              Visit Studio 39+ <span aria-hidden="true" className="ml-2">&nearr;</span>
            </a>
          </div>
          <CaseStudyFacts project={project} />
        </div>

        <div className="overflow-hidden bg-charcoal">
          <img
            src={project.hero}
            srcSet={imageSrcSet(project.hero)}
            sizes="100vw"
            alt={project.gallery[0]?.alt || project.name}
            fetchPriority="high"
            decoding="async"
            className="aspect-[4/3] w-full object-cover sm:aspect-[16/9]"
          />
        </div>
      </section>

      <section className="content-container grid gap-10 py-16 md:py-24 lg:grid-cols-[0.7fr_1.3fr]">
        <div>
          <p className="eyebrow">Design concept</p>
          <h2 className="mt-4 font-serif text-3xl font-medium text-charcoal sm:text-4xl dark:text-ivory">{project.concept}</h2>
        </div>
        <div>
          <p className="text-base leading-8 text-charcoal/72 sm:text-lg sm:leading-9 dark:text-sand">{project.brief}</p>
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {project.spatialProgram.map((zone) => (
              <article key={zone.title} className="border-t border-charcoal/15 pt-4 dark:border-ivory/15">
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-charcoal dark:text-ivory">{zone.title}</h3>
                <p className="mt-3 text-sm leading-7 text-charcoal/68 dark:text-sand">{zone.copy}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <span key={tag} className="border border-charcoal/15 px-3 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-charcoal/65 dark:border-ivory/15 dark:text-sand">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="content-container pb-20 md:pb-28" aria-labelledby="villa-kora-gallery">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="villa-kora-gallery" className="font-serif text-3xl font-medium text-charcoal sm:text-4xl dark:text-ivory">Project images</h2>
          <p className="text-sm text-charcoal/60 dark:text-sand/70">Design views</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:gap-6">
          {project.gallery.map((image, index) => (
            <figure key={image.src} className={`overflow-hidden bg-charcoal ${index === 0 ? 'sm:col-span-2' : ''}`}>
              <img
                src={image.src}
                srcSet={imageSrcSet(image.src)}
                sizes={index === 0 ? '(min-width: 640px) 100vw, 100vw' : '(min-width: 1024px) 50vw, (min-width: 640px) 50vw, 100vw'}
                alt={image.alt}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
              <figcaption className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ivory/75 sm:px-5">{image.title}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <div className="content-container border-t border-charcoal/12 pt-8 dark:border-ivory/12">
        <Link to="/projects" className="inline-flex min-h-11 items-center text-xs font-semibold uppercase tracking-[0.2em] text-charcoal hover:underline dark:text-ivory">
          Back to all projects
        </Link>
      </div>
    </main>
  );
}

export default VillaKoraCaseStudy;
