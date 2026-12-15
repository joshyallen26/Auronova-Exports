import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, Sparkles } from "lucide-react";
import { useWebsiteData } from "@/context/WebsiteDataContext";

const defaultSlides = [
  {
    id: "spice-selection",
    tagline: "Indian Spices · Rooted in Kerala · Direct Sourcing for Global Buyers",
    headlineMain: "The Finest of Indian Spices.",
    headlineHighlight: "Rooted in Kerala. Delivered to the World.",
    description:
      "Connecting international food businesses directly with India's rich spice-growing origins. From the Western Ghats of Kerala to premier regional agricultural belts, we reduce unnecessary intermediaries to deliver dependable quality.",
    image: "/images/hero-spices.jpg",
    alt: "Authentic Indian spices: Malabar black peppercorns, Idukki green cardamom, Erode and Alleppey turmeric, cinnamon quills, and whole spices on dark slate",
    shortName: "Indian Spices",
  },
  {
    id: "black-pepper",
    tagline: "Malabar Black Pepper — Harvested at source in Kerala",
    headlineMain: "The Finest of Indian Spices.",
    headlineHighlight: "Rooted in Kerala. Delivered to the World.",
    description:
      "Sourced directly from traditional pepper plantations in Wayanad and Idukki. Sun-dried mature berries delivering signature sharp heat, rich aroma, and consistent bulk supply.",
    image: "/images/black-pepper.jpg",
    alt: "Bold Indian black peppercorns in dark ceramic artisan bowl on slate",
    shortName: "Black Pepper",
  },
  {
    id: "green-cardamom",
    tagline: "Green Cardamom — Grown in Kerala's misty highlands",
    headlineMain: "The Finest of Indian Spices.",
    headlineHighlight: "Rooted in Kerala. Delivered to the World.",
    description:
      "Hand-harvested from the Cardamom Hills of Idukki, renowned worldwide for natural emerald color, three-sided plump pods, and intense sweet-citrus fragrance.",
    image: "/images/cardamom.jpg",
    alt: "Vibrant green cardamom pods hand-harvested in the high ranges of Idukki, Kerala",
    shortName: "Green Cardamom",
  },
  {
    id: "cinnamon-turmeric",
    tagline: "Turmeric & Whole Spices — Regional Indian origins & Kerala provenance",
    headlineMain: "The Finest of Indian Spices.",
    headlineHighlight: "Rooted in Kerala. Delivered to the World.",
    description:
      "Selected from verified agricultural hubs—including Alleppey (Kerala) and Erode (Tamil Nadu) for golden turmeric, and southern estates for delicate cinnamon quills and whole spices.",
    image: "/images/cinnamon.jpg",
    alt: "Cinnamon quills and golden turmeric rhizomes on dark slate",
    shortName: "Turmeric & Spices",
  },
];

const SLIDE_DURATION = 6500; // 6.5 seconds per slide

export default function Hero() {
  const { content } = useWebsiteData();
  const slides = content?.homepage?.slides && content.homepage.slides.length > 0 ? content.homepage.slides : defaultSlides;

  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const containerRef = useRef(null);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  // Check for reduced motion preference
  useEffect(() => {
    if (typeof window !== "undefined") {
      const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      setReducedMotion(mediaQuery.matches);
      const listener = (e) => setReducedMotion(e.matches);
      mediaQuery.addEventListener("change", listener);
      return () => mediaQuery.removeEventListener("change", listener);
    }
  }, []);

  const nextSlide = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const goToSlide = (index) => {
    setCurrent(index);
  };

  // Touch gesture support for mobile carousel swipe
  const handleTouchStart = (e) => {
    if (e.targetTouches?.[0]) {
      touchStartX.current = e.targetTouches[0].clientX;
    }
  };

  const handleTouchMove = (e) => {
    if (e.targetTouches?.[0]) {
      touchEndX.current = e.targetTouches[0].clientX;
    }
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const diff = touchStartX.current - touchEndX.current;
    if (diff > 45) {
      nextSlide();
    } else if (diff < -45) {
      prevSlide();
    }
    touchStartX.current = 0;
    touchEndX.current = 0;
  };

  // Automatic slide interval with pause on hover
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      nextSlide();
    }, SLIDE_DURATION);

    return () => clearInterval(timer);
  }, [nextSlide, isPaused]);

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (e.key === "ArrowLeft") {
      prevSlide();
    } else if (e.key === "ArrowRight") {
      nextSlide();
    }
  };

  const slide = slides[current];

  return (
    <section
      ref={containerRef}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      tabIndex={0}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Kerala Spices Showcase Slider"
      className="relative w-full max-w-full overflow-hidden bg-[#181914] text-[#FAF7F0] focus:outline-none min-h-[580px] xs:min-h-[620px] sm:min-h-[660px] md:min-h-[720px] lg:min-h-[780px] flex items-center select-none"
    >
      {/* Background Slides with Cross-Fade & Subtle Motion */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: [0.25, 0.1, 0.25, 1] }}
            className="absolute inset-0 w-full h-full"
          >
            {/* The High-Resolution Hero Photograph */}
            <motion.img
              src={slide.image}
              alt={slide.alt}
              initial={reducedMotion ? {} : { scale: 1.0 }}
              animate={reducedMotion ? {} : { scale: 1.06 }}
              transition={{ duration: 7, ease: "linear" }}
              className="w-full h-full object-cover object-center sm:object-[center_right]"
              loading={current === 0 ? "eager" : "lazy"}
            />
          </motion.div>
        </AnimatePresence>

        {/* Refined Directional Vignette Overlays for 100% Text Readability */}
        {/* Mobile all-over tint for consistent contrast on narrow portrait screens */}
        <div className="absolute inset-0 bg-[#181914]/75 sm:bg-transparent pointer-events-none" />

        {/* Left-to-right gradient for desktop: heavy contrast on left, reveals gorgeous image on right */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#181914] via-[#181914]/85 sm:via-[#181914]/70 to-[#181914]/30 lg:to-transparent pointer-events-none" />
        
        {/* Top & bottom subtle darkening for balanced framing */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#181914]/95 via-transparent to-[#181914]/50 pointer-events-none" />
        
        {/* Delicate golden accent glow in top-left */}
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#D6A441]/10 blur-[120px] pointer-events-none" />
      </div>

      {/* Hero Content Layer */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 xs:px-6 sm:px-8 lg:px-12 pt-10 xs:pt-12 sm:pt-20 md:pt-24 pb-28 sm:pb-24 flex flex-col justify-center">
        <div className="max-w-2xl lg:max-w-2xl w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Slide Eyebrow Badge (Fully Responsive with Natural Wrapping) */}
              <div className="inline-flex max-w-full items-center gap-1.5 xs:gap-2 px-3 py-1.5 sm:px-3.5 sm:py-1.5 rounded-full bg-[#24251F]/80 border border-[#D6A441]/40 backdrop-blur-md mb-4 sm:mb-5 text-[10px] xs:text-[11px] sm:text-xs font-semibold uppercase tracking-[0.08em] sm:tracking-[0.16em] text-[#D6A441]">
                <Sparkles size={12} className="text-[#D6A441] flex-shrink-0" />
                <span className="leading-snug break-words">{slide.tagline}</span>
              </div>

              {/* Main Headline (Responsive typography, no clipping) */}
              <h1 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-[3.5rem] font-bold leading-[1.2] sm:leading-[1.14] tracking-tight text-[#FAF7F0] mb-4 sm:mb-5 break-words">
                {slide.headlineMain}{" "}
                <span className="text-[#D6A441] block sm:inline italic mt-1 sm:mt-0">
                  {slide.headlineHighlight}
                </span>
              </h1>

              {/* Concise Supporting Description */}
              <p className="text-xs xs:text-sm sm:text-base md:text-lg text-[#FAF7F0]/85 font-normal leading-relaxed mb-6 sm:mb-8 max-w-xl sm:text-balance">
                {slide.description}
              </p>

              {/* Responsive CTA Buttons: Stack on narrow screens, side-by-side on tablet/desktop */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
                <Link
                  href="/products"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3 sm:py-3.5 rounded-lg text-xs sm:text-sm font-semibold text-[#24251F] bg-[#D6A441] hover:bg-[#E4B85C] shadow-lg shadow-[#D6A441]/20 transition-all duration-200 group text-center"
                >
                  <span>Explore Our Spices</span>
                  <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  href="/contact"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-lg text-xs sm:text-sm font-semibold text-[#FAF7F0] bg-white/10 hover:bg-white/20 border border-white/25 hover:border-white/40 backdrop-blur-sm transition-all duration-200 text-center"
                >
                  <span>Request a Quote</span>
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Desktop / Tablet Navigation Arrows (Side) */}
      <div className="hidden sm:flex absolute inset-y-0 left-3 md:left-6 z-20 items-center pointer-events-none">
        <button
          onClick={prevSlide}
          aria-label="Previous slide"
          className="pointer-events-auto w-10 h-10 md:w-11 md:h-11 rounded-full bg-[#181914]/60 hover:bg-[#D6A441] text-[#FAF7F0] hover:text-[#24251F] border border-white/15 hover:border-[#D6A441] backdrop-blur-md flex items-center justify-center transition-all duration-200 shadow-lg active:scale-95"
        >
          <ChevronLeft size={20} />
        </button>
      </div>

      <div className="hidden sm:flex absolute inset-y-0 right-3 md:right-6 z-20 items-center pointer-events-none">
        <button
          onClick={nextSlide}
          aria-label="Next slide"
          className="pointer-events-auto w-10 h-10 md:w-11 md:h-11 rounded-full bg-[#181914]/60 hover:bg-[#D6A441] text-[#FAF7F0] hover:text-[#24251F] border border-white/15 hover:border-[#D6A441] backdrop-blur-md flex items-center justify-center transition-all duration-200 shadow-lg active:scale-95"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Bottom Pagination Indicators & Mobile Controls */}
      <div className="absolute bottom-4 sm:bottom-6 md:bottom-8 left-0 right-0 z-20">
        <div className="max-w-7xl mx-auto px-4 xs:px-6 sm:px-8 lg:px-12 flex items-center justify-between gap-3">
          {/* Numbered Slider Indicators with Progress Bars */}
          <div className="flex items-center gap-1.5 xs:gap-2 sm:gap-3 flex-1 sm:flex-initial">
            {slides.map((item, index) => {
              const isActive = index === current;
              return (
                <button
                  key={item.id}
                  onClick={() => goToSlide(index)}
                  aria-label={`Go to slide ${index + 1}: ${item.shortName}`}
                  aria-current={isActive ? "true" : "false"}
                  className={`group relative text-left py-1.5 px-0.5 sm:py-2 sm:px-1 transition-all flex-1 sm:flex-initial ${
                    isActive ? "opacity-100" : "opacity-50 hover:opacity-80"
                  }`}
                >
                  <div className="flex items-center gap-1 sm:gap-2 mb-1">
                    <span className="text-[10px] sm:text-[11px] font-bold text-[#D6A441]">
                      0{index + 1}
                    </span>
                    <span className="hidden md:inline text-xs font-semibold text-[#FAF7F0] truncate max-w-[120px]">
                      {item.shortName}
                    </span>
                  </div>

                  {/* Indicator Bar with Animated Progress when Active */}
                  <div className="w-full sm:w-16 md:w-24 h-[3px] bg-white/20 rounded-full overflow-hidden min-w-[24px] max-w-[50px] xs:max-w-[70px] sm:max-w-none">
                    {isActive ? (
                      <motion.div
                        key={`bar-${index}-${current}`}
                        initial={{ width: "0%" }}
                        animate={{ width: isPaused ? "100%" : "100%" }}
                        transition={{
                          duration: isPaused ? 0 : SLIDE_DURATION / 1000,
                          ease: "linear",
                        }}
                        className="h-full bg-[#D6A441] rounded-full"
                      />
                    ) : (
                      <div className="w-0 h-full bg-[#D6A441] rounded-full group-hover:w-1/3 transition-all duration-200" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Mobile-visible Prev / Next Arrow Buttons (Thumb-friendly & within boundaries) */}
          <div className="flex items-center gap-1.5 sm:hidden flex-shrink-0">
            <button
              onClick={prevSlide}
              aria-label="Previous slide"
              className="w-8 h-8 rounded-full bg-[#181914]/80 hover:bg-[#D6A441] text-[#FAF7F0] hover:text-[#24251F] border border-white/20 hover:border-[#D6A441] flex items-center justify-center transition-all duration-200 active:scale-95 shadow-md"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={nextSlide}
              aria-label="Next slide"
              className="w-8 h-8 rounded-full bg-[#181914]/80 hover:bg-[#D6A441] text-[#FAF7F0] hover:text-[#24251F] border border-white/20 hover:border-[#D6A441] flex items-center justify-center transition-all duration-200 active:scale-95 shadow-md"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Autoplay status / Pause indicator (Desktop) */}
          <div className="hidden sm:flex items-center gap-3 text-[11px] text-[#FAF7F0]/60">
            <button
              onClick={() => setIsPaused((p) => !p)}
              className="p-1.5 rounded-md hover:bg-white/10 text-[#FAF7F0]/70 hover:text-[#D6A441] transition-colors flex items-center gap-1.5"
              aria-label={isPaused ? "Play slide rotation" : "Pause slide rotation"}
            >
              {isPaused ? <Play size={12} /> : <Pause size={12} />}
              <span>{isPaused ? "Paused" : "Auto-playing"}</span>
            </button>
            <span className="text-white/20">•</span>
            <span>Use ← → arrows to navigate</span>
          </div>
        </div>
      </div>
    </section>
  );
}
