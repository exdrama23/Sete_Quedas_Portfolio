"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

import type { LandingValues } from "@/lib/landing-sections";

export default function HorizontalTimeline({ items }: { items: LandingValues[] }) {
  if (items.length === 0) return null
  return <Track items={items} />
}

function Track({ items }: { items: LandingValues[] }) {
  const targetRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: targetRef,
  });

  const x = useTransform(scrollYProgress, [0, 1], ["0%", `-${((items.length - 1) / items.length) * 100}%`]);

  return (
    <section ref={targetRef} className="relative bg-[#EBEBE8] text-stone-900 selection:bg-stone-900 selection:text-white" style={{ height: `${items.length * 100}vh` }}>
      
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        
        <motion.div style={{ x }} className="flex">
          
          {items.map((item, index) => {
            const number = String(index + 1).padStart(2, "0");
            return (
              <div 
                key={number} 
                className="flex h-screen w-screen shrink-0 items-center justify-center p-8 md:p-24 relative"
              >
                
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-[0.03]">
                  <h2 className="font-serif text-[30vw] font-bold leading-none tracking-tighter">
                    {item.year}
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-12 w-full max-w-[1600px] z-10 items-center">
                  <div className="md:col-span-5 flex flex-col justify-center">
                    <div className="overflow-hidden mb-6">
                      <h3 className="font-serif text-5xl md:text-7xl font-medium tracking-tight">
                        {item.title}
                      </h3>
                    </div>
                    
                    <div className="flex gap-6 items-start mt-8">
                      <span className="text-xl font-bold font-serif border-b-2 border-stone-900 pb-1">
                        {item.year}
                      </span>
                      <p className="text-lg md:text-xl text-stone-600 leading-relaxed max-w-md font-sans">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <div className="md:col-span-7 flex justify-end">
                    <div className="relative w-full aspect-[4/3] md:aspect-[16/10] overflow-hidden rounded-sm bg-stone-300">
                      
                      {item.image && (
                        <img 
                          src={item.image} 
                          alt={item.title} 
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-1000 hover:scale-105"
                        />
                      )}
                      <div className="absolute top-6 right-6 text-white text-sm font-bold tracking-widest uppercase mix-blend-difference">
                        No. {number}
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            );
          })}

        </motion.div>
      </div>
    </section>
  );
}