"use client";

// =============================================================================
// components/ui/bento-gallery.tsx
// InteractiveImageBentoGallery — HORIZONTAL drag com fadeIn lateral
// drag="x" + ResizeObserver + grid-flow-dense, Modal fullscreen blur z-[300]
// =============================================================================

import * as React from "react";
import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export type ImageItem = {
  id: string | number;
  title: string;
  desc: string;
  url: string;
  span: string; // ex: "md:col-span-2 md:row-span-2"
  category?: string;
};

export interface InteractiveImageBentoGalleryProps {
  imageItems: ImageItem[];
  title?: string;
  description?: string;
  className?: string;
}

// ---------------------------------------------------------------------------
// Variants — horizontal lateral fade (stagger + x/y/scale)
// ---------------------------------------------------------------------------
const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -24, y: 20, scale: 0.95 },
  visible: {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

// ---------------------------------------------------------------------------
// ImageModal — fullscreen com backdrop blur escuro turvo, z-[300]
// ---------------------------------------------------------------------------
function ImageModal({
  item,
  onClose,
}: {
  item: ImageItem | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, onClose]);

  useEffect(() => {
    if (item) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [item]);

  if (!item) return null;

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[300] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md md:p-8"
          onClick={onClose}
          aria-modal="true"
          role="dialog"
        >
          <button
            onClick={onClose}
            aria-label="Fechar modal"
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white shadow-lg backdrop-blur transition-colors hover:bg-white/20 md:right-6 md:top-6"
          >
            <X className="h-6 w-6" />
          </button>

          <motion.div
            initial={{ scale: 0.92, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] as const }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#121214] shadow-2xl"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.url}
                alt={item.title}
                className="h-full w-full object-cover"
                draggable={false}
              />
            </div>
            <div className="border-t border-white/10 bg-[#121214] p-5 md:p-6">
              <h3 className="font-display text-lg font-semibold tracking-tight text-stone-100 md:text-xl">
                {item.title}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-stone-400">
                {item.desc}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ---------------------------------------------------------------------------
// Main Component — InteractiveImageBentoGallery (HORIZONTAL)
// ---------------------------------------------------------------------------
export default function InteractiveImageBentoGallery({
  imageItems,
  title = "",
  description = "",
  className,
}: InteractiveImageBentoGalleryProps) {
  const [selected, setSelected] = useState<ImageItem | null>(null);
  const outerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragLimit, setDragLimit] = useState(0);

  const measure = useCallback(() => {
    if (outerRef.current && trackRef.current) {
      const outerWidth = outerRef.current.offsetWidth;
      const trackWidth = trackRef.current.scrollWidth;
      setDragLimit(Math.max(0, trackWidth - outerWidth));
    }
  }, []);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (outerRef.current) ro.observe(outerRef.current);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure, imageItems]);

  return (
    <section
      className={cn("relative w-full bg-[#09090B] px-6 py-16", className)}
    >
      {/* Header interno opcional — apenas se title/desc preenchidos */}
      {(title || description) && (
        <div className="mx-auto mb-10 max-w-4xl text-center">
          {title && (
            <h3 className="font-display text-3xl font-bold tracking-tight text-stone-100 md:text-4xl">
              {title}
            </h3>
          )}
          {description && (
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-stone-400 md:text-[15px]">
              {description}
            </p>
          )}
          <div className="mx-auto mt-5 h-px w-24 bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />
        </div>
      )}

      {/* Hint drag horizontal */}
      <p className="mb-4 text-center text-xs tracking-[0.2em] text-stone-500">
        ← arraste para explorar →
      </p>

      {/* Track horizontal com drag */}
      <div
        ref={outerRef}
        className="mx-auto overflow-hidden cursor-grab active:cursor-grabbing"
      >
        <div ref={trackRef} style={{ width: "max-content" }}>
          <motion.div
            drag="x"
            dragConstraints={{ left: -dragLimit, right: 0 }}
            dragElastic={0.12}
            dragMomentum
            className="will-change-transform"
          >
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              className="grid w-[1400px] max-w-[calc(100vw-3rem)] grid-cols-2 auto-rows-[160px] md:auto-rows-[200px] md:grid-cols-4 gap-3 md:gap-4 grid-flow-dense"
            >
              {imageItems.map((item) => (
                <motion.div
                  key={item.id}
                  variants={itemVariants}
                  onClick={() => setSelected(item)}
                  className={cn(
                    "group relative cursor-pointer overflow-hidden rounded-xl border border-white/10 bg-[#121214] shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:border-white/15 hover:shadow-xl hover:shadow-black/40",
                    item.span
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.url}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                    draggable={false}
                    loading="lazy"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-80 transition-opacity group-hover:opacity-90" />

                  {/* Texto — SÓ no hover com fade */}
                  <div className="absolute inset-x-0 bottom-0 translate-y-4 p-3 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 md:p-4">
                    <h4 className="line-clamp-1 font-display text-sm font-semibold text-white drop-shadow md:text-[15px]">
                      {item.title}
                    </h4>
                    <p className="mt-0.5 line-clamp-1 text-xs text-stone-200/80">
                      {item.desc}
                    </p>
                  </div>

                  <div className="pointer-events-none absolute inset-0 rounded-xl opacity-0 ring-1 ring-amber-500/20 transition-opacity group-hover:opacity-100" />
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Modal fullscreen */}
      <ImageModal item={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
