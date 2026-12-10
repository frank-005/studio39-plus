import { useEffect, useState } from 'react';
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion';
import SEO from '../components/SEO';
import CTASection from '../components/CTASection';
import SectionHeading from '../components/SectionHeading';
import ContentLink from '../components/ContentLink';
import { aboutContent, homepage } from '../data/content';
import { imageSrcSet, optimizedImageUrl } from '../utils/images';

function About() {
  const shouldReduceMotion = useReducedMotion();
  const heroImages = aboutContent.heroImages || [];
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const activeImage = heroImages[activeImageIndex];

  useEffect(() => {
    if (heroImages.length < 2) return undefined;

    const timer = window.setTimeout(() => {
      setActiveImageIndex((current) => (current + 1) % heroImages.length);
    }, 390000);

    return () => window.clearTimeout(timer);
  }, [activeImageIndex, heroImages.length]);

  useEffect(() => {
    if (window.location.hash !== '#studio-approach') return undefined;

    const frame = window.requestAnimationFrame(() => {
      document.getElementById('studio-approach')?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  const reveal = (delay = 0, distance = 20) => ({
    initial: shouldReduceMotion ? false : { opacity: 0, y: distance },
    whileInView: shouldReduceMotion ? undefined : { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.28 },
    transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1], delay }
  });

  return (
    <div className="pb-16 pt-24 sm:pt-28 md:pt-32">
      <SEO
        page="about"
        title="About Studio 39+ | Nairobi Architecture & Design Studio"
        description="Meet Studio 39+, a Nairobi architecture and interior design studio working on residential, hospitality, and commercial projects across Kenya."
      />

      <section className="bg-neutral-100 text-charcoal dark:bg-charcoal dark:text-ivory" aria-labelledby="about-studio-title">
        <div className="content-container grid items-center gap-12 py-14 sm:py-16 md:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="flex max-w-2xl flex-col justify-center">
            <motion.p
              {...reveal(0.08, 14)}
              className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-charcoal/58 dark:text-sand sm:text-[0.72rem]"
            >
              {aboutContent.eyebrow || 'About Studio 39+'}
            </motion.p>

            <motion.h1
              {...reveal(0.16, 18)}
              id="about-studio-title"
              className="mt-7 font-serif text-[clamp(2.45rem,5.2vw,4.5rem)] font-medium leading-[0.98] tracking-[-0.035em] text-charcoal dark:text-ivory"
            >
              {(aboutContent.heroTitleLines || ['Architecture', 'shaped by context.', 'Spaces designed', 'for living.']).map((line) => (
                <span key={line} className="block">{line}</span>
              ))}
            </motion.h1>

            <motion.p
              {...reveal(0.28, 18)}
              className="mt-7 max-w-xl text-base leading-8 text-charcoal/72 dark:text-sand sm:text-lg sm:leading-9"
            >
              {aboutContent.heroCopy || 'Studio 39+ is an architecture and interiors practice creating thoughtful spaces shaped by their context, purpose, and the people who use them. From private residences to hospitality and commercial environments, we balance design ambition with functionality, materiality, and the realities of building.'}
            </motion.p>

            <motion.nav
              {...reveal(0.38, 14)}
              className="mt-8 flex flex-wrap gap-x-8 gap-y-4 text-xs font-semibold uppercase tracking-[0.2em]"
              aria-label="About page links"
            >
              <ContentLink className="border-b border-charcoal/35 pb-2 text-charcoal transition hover:border-charcoal dark:border-sand/50 dark:text-ivory dark:hover:border-ivory" href="/projects">
                Explore Our Projects <span aria-hidden="true">&rarr;</span>
              </ContentLink>
              <ContentLink className="border-b border-charcoal/20 pb-2 text-charcoal/70 transition hover:border-charcoal/60 hover:text-charcoal dark:border-sand/30 dark:text-sand dark:hover:border-sand/70 dark:hover:text-ivory" href="/contact">
                Discuss a Project
              </ContentLink>
            </motion.nav>

          </div>

          <motion.figure
            {...reveal(0.12, 22)}
            role="region"
            aria-roledescription="carousel"
            aria-label="Residential architecture"
            className="relative min-h-[22rem] overflow-hidden bg-[#e7e1d7] dark:bg-[#17130f] sm:min-h-[30rem] lg:min-h-[38rem]"
          >
            <AnimatePresence initial={false} mode="sync">
              {activeImage ? (
                <motion.img
                  key={activeImage.src}
                  src={optimizedImageUrl(activeImage.src, 1400)}
                  srcSet={imageSrcSet(activeImage.src, [640, 960, 1200, 1600])}
                  sizes="(min-width: 1024px) 56vw, 100vw"
                  alt={activeImage.alt}
                  decoding="async"
                  fetchPriority={activeImageIndex === 0 ? 'high' : 'auto'}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8 }}
                  className="absolute inset-0 h-full w-full object-cover object-center"
                  style={{ objectPosition: activeImage.position || 'center 48%' }}
                />
              ) : null}
            </AnimatePresence>
          </motion.figure>
        </div>
      </section>

      <section id="studio-approach" className="mobile-section content-container scroll-mt-24 py-24 sm:py-28 md:py-36">
        <SectionHeading
          eyebrow={homepage.philosophyHeading?.eyebrow || 'Why Studio 39+'}
          title={homepage.philosophyHeading?.title || 'Thoughtful spaces, carefully resolved.'}
          copy={homepage.philosophyHeading?.copy}
        />
        <div className="mt-16 grid gap-10 md:grid-cols-3 lg:gap-14">
          {homepage.philosophy.map(({ title, copy }) => (
            <article key={title} className="border-t border-charcoal/10 pt-8 dark:border-ivory/12">
              <h3 className="text-xs font-semibold uppercase tracking-[0.24em] text-charcoal/72 dark:text-sand">{title}</h3>
              <p className="mt-7 max-w-sm text-base leading-8 text-charcoal/68 dark:text-sand/82">{copy}</p>
            </article>
          ))}
        </div>
      </section>

      <CTASection {...aboutContent.cta} />
    </div>
  );
}

export default About;
