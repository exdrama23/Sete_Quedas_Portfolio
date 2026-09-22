"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

import InteractiveImageBentoGallery from "@/components/ui/bento-gallery";
import { galleryImages } from "@/data/gallery";

const CUBIC_BEZIER = [0.22, 1, 0.36, 1] as const;

export default function GaleriaSection() {
  return (
    <section
      id="galeria"
      className="relative min-h-screen w-full overflow-hidden bg-[#09090B] pt-28 pb-16 font-sans selection:bg-amber-500 selection:text-zinc-900 md:pb-24"
    >
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.3, 0.15] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute right-1/4 top-0 h-[800px] w-[800px] rounded-full bg-amber-500/10 blur-[120px]"
        aria-hidden
      />
      <motion.div
        animate={{ scale: [1, 1.15, 1], opacity: [0.08, 0.18, 0.08] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="pointer-events-none absolute bottom-0 left-0 h-[600px] w-[600px] rounded-full bg-orange-500/10 blur-[120px]"
        aria-hidden
      />

      <div className="relative z-10 mx-auto flex max-w-[1400px] flex-col gap-8 px-6 md:px-12">
        <div className="flex flex-col gap-6">
          
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: CUBIC_BEZIER, delay: 0.1 }}
              className="text-5xl font-medium leading-[0.9] tracking-tighter text-stone-100 md:text-[4.5rem]"
            >
              Galeria
              <br />
              <span className="text-amber-400">Sete Quedas</span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: CUBIC_BEZIER, delay: 0.2 }}
              className="max-w-[520px] text-sm leading-relaxed text-stone-400 md:text-[15px]"
            >
              Um acervo vivo da capoeira angola — rodas, treinos, mestres e instrumentos.{" "}
              <span className="text-stone-300">Arraste horizontalmente</span> e clique para expandir cada momento.
            </motion.p>
          </div>

          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: CUBIC_BEZIER, delay: 0.25 }}
            className="h-px w-full origin-left bg-gradient-to-r from-amber-500/40 via-white/10 to-transparent"
          />
        </div>

        <InteractiveImageBentoGallery
          imageItems={galleryImages}
          title=""
          description=""
          className="!bg-transparent !px-0 !py-0"
        />
      </div>
    </section>
  );
}
