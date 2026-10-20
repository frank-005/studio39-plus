import SEO from '../components/SEO';
import SectionHeading from '../components/SectionHeading';
import ServiceCard from '../components/ServiceCard';
import HeroSlideshow from '../components/HeroSlideshow';
import CTASection from '../components/CTASection';
import TestimonialSection from '../components/TestimonialSection';
import Reveal from '../components/Reveal';
import ContentLink from '../components/ContentLink';
import services from '../data/services';
import { site } from '../data/site';
import { homepage } from '../data/content';
import { professionalServiceSchema, websiteSchema } from '../utils/schema';

function selectItems(items, selectedIds) {
  const selected = selectedIds.map((id) => items.find((item) => item.id === id || item.slug === id)).filter(Boolean);
  return selected.length ? selected : items.filter((item) => item.featured);
}

function Home() {
  const featuredServices = selectItems(services, homepage.featuredServices);
  const cta = homepage.cta || {};

  return (
    <div>
      <SEO
        page="home"
        title="Studio 39+ | Architecture, Interiors & Visualization"
        description="Studio 39+ is an architecture and interior design studio creating residential, hospitality, and commercial spaces, with technical drawings and 3D visualization."
        schema={[professionalServiceSchema, websiteSchema]}
      />
      <HeroSlideshow
        slides={homepage.heroSlides}
        images={homepage.heroImages}
        primaryButtonText={homepage.heroPrimaryButtonText}
        primaryButtonUrl={homepage.heroPrimaryButtonUrl}
        secondaryButtonText={homepage.heroSecondaryButtonText}
        secondaryButtonUrl={homepage.heroSecondaryButtonUrl}
      />

      <Reveal as="section" className="mobile-section content-container py-24 sm:py-28 md:py-36" aria-labelledby="about-studio">
        <div className="grid gap-12 border-y border-charcoal/15 py-16 dark:border-ivory/15 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="eyebrow">{homepage.introduction?.eyebrow || 'Before We Design'}</p>
            <h2 id="about-studio" className="mt-5 max-w-3xl font-serif text-4xl font-medium leading-tight text-charcoal dark:text-ivory sm:text-5xl">
              {homepage.introduction?.title || 'Design begins with listening to people and place.'}
            </h2>
          </div>
          <div className="space-y-7 text-base leading-9 text-charcoal/72 dark:text-sand">
            <p>{homepage.introduction?.copy}</p>
            <ContentLink className="inline-flex min-h-11 items-center text-xs font-semibold uppercase tracking-[0.24em] text-charcoal dark:text-sand" href={homepage.introduction?.buttonUrl || '/about'}>
              {homepage.introduction?.buttonText || 'How We Work'}
            </ContentLink>
          </div>
        </div>
      </Reveal>

      <section className="services-section mobile-section border-y border-charcoal/10 bg-neutral-100/45 dark:border-ivory/10 dark:bg-black/10">
        <div className="content-container grid gap-10 py-16 sm:py-20 md:py-24 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
          <SectionHeading
            eyebrow={homepage.servicesHeading?.eyebrow || 'What We Do'}
            title={homepage.servicesHeading?.title || 'Architecture, interiors, and visualization.'}
            copy={homepage.servicesHeading?.copy}
          />
          <div className="grid gap-x-14 gap-y-2 md:grid-cols-3">
            {featuredServices.map((service) => (
              <ServiceCard key={service.title} service={service} />
            ))}
          </div>
        </div>
      </section>

      <TestimonialSection
        eyebrow={homepage.testimonials.eyebrow}
        title={homepage.testimonials.title}
        items={homepage.testimonials.items}
      />

      <CTASection
        eyebrow={cta.eyebrow || 'Start a Project'}
        title={cta.title || 'A private home deserves a measured beginning.'}
        copy={`${cta.copy || ''} ${site.displayPhone}`.trim()}
        primaryButtonText={cta.primaryButtonText}
        primaryButtonUrl={cta.primaryButtonUrl}
        showSecondaryButton={false}
      />
    </div>
  );
}

export default Home;
