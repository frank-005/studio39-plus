import { useEffect } from 'react';
import SectionHeading from '../components/SectionHeading';
import ServiceCard from '../components/ServiceCard';
import SEO from '../components/SEO';
import CTASection from '../components/CTASection';
import services from '../data/services';
import { homepage } from '../data/content';

function Services() {
  useEffect(() => {
    if (window.location.hash !== '#our-process') return undefined;

    const frame = window.requestAnimationFrame(() => {
      document.getElementById('our-process')?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="pt-24 pb-16 sm:pt-28 md:pt-32">
      <SEO
        page="services"
        title="Architecture, Interiors & Visualization Services | Studio 39+"
        description="Explore Studio 39+ services for residential, hospitality, and commercial projects, from architecture and interiors to renovation, technical drawings, and visualization."
      />
      <section className="content-container space-y-12 py-16 sm:py-20 md:py-28">
        <SectionHeading as="h1" eyebrow="Services" title="Architecture, interiors, and visualization." copy="Design support for residential, hospitality, and commercial projects, shaped around each brief." />
      </section>

      <section className="content-container grid gap-x-14 gap-y-2 pb-24 md:grid-cols-2">
        {services.map((service) => (
          <ServiceCard key={service.title} service={service} />
        ))}
      </section>

      <section id="our-process" className="mobile-section content-container scroll-mt-24 py-24 sm:py-28 md:py-36">
        <SectionHeading
          eyebrow={homepage.processHeading?.eyebrow || 'Our Process'}
          title={homepage.processHeading?.title || 'A measured process from first conversation to build-ready drawings.'}
          copy={homepage.processHeading?.copy}
        />
        <div className="mt-16 grid gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {homepage.process.map(({ number, title, copy }) => (
            <article key={title} className="border-t border-charcoal/12 pt-8 dark:border-ivory/14">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-charcoal/46 dark:text-sand/60">{number}</p>
              <h3 className="mt-6 font-serif text-2xl font-medium leading-tight text-charcoal dark:text-ivory">{title}</h3>
              <p className="mt-6 max-w-sm text-sm leading-8 text-charcoal/68 dark:text-sand/84">{copy}</p>
            </article>
          ))}
        </div>
      </section>
      <CTASection title="Have a project to discuss?" />
    </div>
  );
}

export default Services;
