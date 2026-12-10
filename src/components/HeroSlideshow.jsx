import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion';
import { imageSrcSet, optimizedImageUrl } from '../utils/images';
import ContentLink from './ContentLink';

const DEFAULT_IMAGES = [
  { src: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=82', position: 'center 48%' },
  { src: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2000&q=82', position: 'center 48%' },
  { src: 'https://images.unsplash.com/photo-1766603636700-e9d80473f40f?auto=format&fit=crop&w=2000&q=82', position: 'center 48%' }
];

function HeroSlideshow({
  slides: contentSlides = [],
  images = [],
  primaryButtonText = 'Start a Conversation',
  primaryButtonUrl = '/contact',
  secondaryButtonText = 'Explore Our Work',
  secondaryButtonUrl = '/projects'
}) {
  const prefersReducedMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [loadedImage, setLoadedImage] = useState(-1);
  const failedImages = useRef(new Set());
  const imagesToShow = images.length > 0 ? images : DEFAULT_IMAGES;
  const slide = contentSlides[0] || {
    label: 'Your Project',
    title: 'Spaces shaped around people and place.',
    description: 'Thoughtful architecture and interiors shaped by the brief, the place, and the people who use each space.'
  };

  const advance = useCallback((fromIndex) => {
    if (imagesToShow.length < 2) return;
    for (let offset = 1; offset <= imagesToShow.length; offset += 1) {
      const candidate = (fromIndex + offset) % imagesToShow.length;
      if (!failedImages.current.has(candidate)) {
        setActive(candidate);
        return;
      }
    }
  }, [imagesToShow]);

  useEffect(() => {
    if (imagesToShow.length < 2) return undefined;
    const timer = window.setInterval(() => advance(active), 30000);
    return () => window.clearInterval(timer);
  }, [active, advance, imagesToShow.length]);

  useEffect(() => {
    if (imagesToShow.length < 2 || loadedImage !== active) return undefined;
    const timer = window.setTimeout(() => {
      const next = (active + 1) % imagesToShow.length;
      for (let offset = 0; offset < imagesToShow.length; offset += 1) {
        const candidate = (next + offset) % imagesToShow.length;
        if (!failedImages.current.has(candidate)) {
          const preload = new Image();
          preload.fetchPriority = 'low';
          preload.src = optimizedImageUrl(imagesToShow[candidate].src, 1440);
          break;
        }
      }
    }, 1000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [active, imagesToShow, loadedImage]);

  const currentImage = imagesToShow[active] || imagesToShow[0];

  return (
    <section className="home-hero relative overflow-hidden bg-charcoal text-ivory" aria-labelledby="home-hero-title">
      <div className="absolute inset-0" aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.img
            key={active}
            src={optimizedImageUrl(currentImage.src, 1800)}
            srcSet={imageSrcSet(currentImage.src, [480, 720, 1080, 1440, 1800])}
            sizes="100vw"
            alt=""
            fetchPriority={active === 0 ? 'high' : 'auto'}
            loading={active === 0 ? 'eager' : 'lazy'}
            decoding="async"
            onLoad={() => setLoadedImage(active)}
            onError={() => {
              failedImages.current.add(active);
              advance(active);
            }}
            style={{ objectPosition: currentImage.position || 'center 50%' }}
            initial={active === 0 ? false : { opacity: 0, scale: prefersReducedMotion ? 1 : 1.02 }}
            animate={{ opacity: 1, scale: prefersReducedMotion ? 1 : 1.04 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: prefersReducedMotion ? 0.01 : 1.2, ease: 'easeInOut' }, scale: { duration: 1.2, ease: 'easeOut' } }}
            className="absolute inset-0 h-full w-full object-cover opacity-85"
          />
        </AnimatePresence>
        <div className="hero-overlay absolute inset-0" />
      </div>

      <div className="content-container hero-mobile relative z-10 flex flex-col justify-end py-10 sm:py-16 md:py-24 xl:py-28">
        <div className="hero-statement max-w-6xl space-y-7 sm:space-y-9">
          <p className="eyebrow text-ivory/76">{slide.label}</p>
          <h1 id="home-hero-title" className="hero-title text-balance font-serif font-medium text-ivory">
            {slide.title}
          </h1>
          <p className="hero-copy text-ivory/84">{slide.description}</p>
          <div className="hero-actions flex flex-col gap-3 text-sm uppercase tracking-[0.24em] sm:flex-row">
            <ContentLink href={primaryButtonUrl} className="btn-primary hero-button">
              {primaryButtonText}
            </ContentLink>
            <ContentLink href={secondaryButtonUrl} className="btn-secondary hero-button">
              {secondaryButtonText}
            </ContentLink>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSlideshow;
