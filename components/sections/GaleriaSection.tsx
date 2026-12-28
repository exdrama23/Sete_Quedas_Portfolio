"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

import InteractiveImageBentoGallery from "@/components/ui/bento-gallery";
import { useGalleryFolders } from "@/lib/use-site-content";

const CUBIC_BEZIER = [0.22, 1, 0.36, 1] as const;

const HORIZONTAL_SCROLL_VH = 300;

const SPAN_CYCLE = [
  "md:col-span-2 md:row-span-2",
  "md:col-span-1 md:row-span-1",
  "md:col-span-1 md:row-span-1",
  "md:col-span-1 md:row-span-2",
  "md:col-span-1 md:row-span-1",
  "md:col-span-2 md:row-span-1",
] as const;

export default function GaleriaSection() {
  const { folders, error } = useGalleryFolders();
  const galleryItems = useMemo(
    () =>
      (folders ?? [])
        .flatMap((folder) =>
          folder.images.map((image) => ({ ...image, category: folder.name })),
        )
        .map((g, i) => ({
          id: g.id,
          title: g.alt,
          desc: `${g.category} • Sete Quedas`,
          url: g.url,
          span: SPAN_CYCLE[i % SPAN_CYCLE.length],
          category: g.category,
        })),
    [folders],
  );
  const emptyMessage = error
    ? "Não foi possível carregar a galeria. Tente novamente."
    : folders && galleryItems.length === 0
      ? "Nenhuma foto publicada ainda."
      : null;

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
  }, [galleryItems]);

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
        {/* brilhos baratos: gradientes no lugar de blur de 120px */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-1/4 top-0 h-[800px] w-[800px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(245,158,11,0.10), transparent 65%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-[600px] w-[600px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(249,115,22,0.08), transparent 65%)",
          }}
        />

        <div className="relative md:sticky top-0 flex md:h-screen w-full flex-col pt-8 md:pt-32 overflow-hidden pb-16 md:pb-0">
          <motion.div
            ref={galleryRef}
            style={{ x }}
            className="flex flex-col md:flex-row w-full md:w-max shrink-0 px-6 md:px-0 md:pl-12"
          >
            <div className="w-full md:w-[180vw] lg:w-[2200px]">
              {emptyMessage ? (
                <p
                  role={error ? "alert" : undefined}
                  className="py-16 text-center text-stone-500 md:w-screen md:pr-12"
                >
                  {emptyMessage}
                </p>
              ) : (
                galleryItems.length > 0 && (
                  <InteractiveImageBentoGallery
                    imageItems={galleryItems}
                    title=""
                    description=""
                    className="!bg-transparent !px-0 !py-0 w-full"
                  />
                )
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}