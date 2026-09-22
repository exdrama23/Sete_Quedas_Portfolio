"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

import InteractiveImageBentoGallery from "@/components/ui/bento-gallery";
import { galleryImages } from "@/data/gallery";

const CUBIC_BEZIER = [0.22, 1, 0.36, 1] as const;

const HORIZONTAL_SCROLL_VH = 300;

export default function GaleriaSection() {
  const horizontalRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);

  const [galleryOverflow, setGalleryOverflow] = useState(0);

  useEffect(() => {
    const calculateOverflow = () => {
      if (!galleryRef.current) return;
      const galleryWidth = galleryRef.current.scrollWidth;
      const viewportWidth = window.innerWidth;
      const overflow = Math.max(0, galleryWidth - viewportWidth + 48);
      setGalleryOverflow(overflow);
    };

    calculateOverflow();
    const resizeObserver = new ResizeObserver(() => calculateOverflow());
    if (galleryRef.current) resizeObserver.observe(galleryRef.current);
    window.addEventListener("resize", calculateOverflow);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", calculateOverflow);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: horizontalRef,
    offset: ["start start", "end end"],
  });

  const rawX = useTransform(scrollYProgress, [0, 1], [0, -galleryOverflow]);

  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const x = isMobile ? 0 : rawX;

  return (
    <section
      id="galeria"
      className="relative w-full bg-[#09090B] font-sans selection:bg-amber-500 selection:text-zinc-900"
    >
      <div className="relative flex w-full flex-col pt-12 pb-8">
        <div className="relative mx-auto w-full max-w-[2400px] px-6 md:px-12 md:top-24">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8, ease: CUBIC_BEZIER }}
          >
            <h2 className="text-5xl font-medium leading-[0.9] tracking-tighter text-stone-100 md:text-[4.5rem]">
              Galeria
              <br />
              <span className="text-amber-400">
                Sete Quedas
              </span>
            </h2>
          </motion.div>

          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: CUBIC_BEZIER, delay: 0.2 }}
            className="mt-8 h-px w-full origin-left bg-gradient-to-r from-amber-500/40 via-white/10 to-transparent"
          />
        </div>
      </div>

      <div
        ref={horizontalRef}
        className="relative"
        style={{ height: isMobile ? "auto" : `${HORIZONTAL_SCROLL_VH}vh` }}
      >
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.3, 0.15] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute right-1/4 top-0 h-[800px] w-[800px] rounded-full bg-amber-500/10 blur-[120px]"
          aria-hidden="true"
        />
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.08, 0.18, 0.08] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="pointer-events-none absolute bottom-0 left-0 h-[600px] w-[600px] rounded-full bg-orange-500/10 blur-[120px]"
          aria-hidden="true"
        />

        <div className="relative md:sticky top-0 flex md:h-screen w-full flex-col pt-8 md:pt-32 overflow-hidden pb-16 md:pb-0">
          <motion.div
            ref={galleryRef}
            style={{ x }}
            className="flex flex-col md:flex-row w-full md:w-max shrink-0 px-6 md:px-0 md:pl-12"
          >
            <div className="w-full md:w-[180vw] lg:w-[2200px]">
              <InteractiveImageBentoGallery
                imageItems={galleryImages}
                title=""
                description=""
                className="!bg-transparent !px-0 !py-0 w-full"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}