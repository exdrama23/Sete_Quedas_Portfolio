"use client";

import React, { useRef, useState, useEffect } from "react";
import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { 
  Play, 
  Pause, 
  Shuffle, 
  SkipBack, 
  SkipForward, 
  Repeat, 
  X,
  Heart
} from "lucide-react";

import { TRACKS } from "@/data/tracks";
import type { LandingValues } from "@/lib/landing-sections";

const CUBIC_BEZIER = [0.22, 1, 0.36, 1] as const;

export default function RecordsSection({ content }: { content: LandingValues }) {
  const sectionRef = useRef<HTMLElement>(null);
  const isSectionInView = useInView(sectionRef, { amount: 0.1 }); 
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  
  const currentTrack = TRACKS[currentTrackIndex];
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack.audioUrl) return;

    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [isPlaying, currentTrack]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack.audioUrl) return;

    audio.src = currentTrack.audioUrl;
    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    }
  }, [currentTrackIndex]);

  const advanceTrack = () => {
    setCurrentTrackIndex(
      currentTrackIndex < TRACKS.length - 1 ? currentTrackIndex + 1 : 0
    );
  };

  const togglePlay = () => {
    if (!currentTrack.audioUrl) return;
    setIsPlaying(!isPlaying);
  };

  const handleTrackClick = (index: number) => {
    if (!TRACKS[index].audioUrl) return;
    if (index === currentTrackIndex) {
      togglePlay();
    } else {
      setCurrentTrackIndex(index);
      setIsPlaying(true);
    }
  };

  return (
    <section 
      ref={sectionRef}
      className="relative min-h-screen w-full bg-[#09090B] text-stone-200 font-sans px-6 py-24 md:px-12 md:py-32 overflow-hidden selection:bg-white selection:text-black"
    >
      <audio 
        ref={audioRef}
        onEnded={advanceTrack}
        preload="none"
      />

      {/* brilho barato: gradiente em vez de blur de 120px */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/4 top-0 h-[800px] w-[800px]"
        style={{
          background:
            "radial-gradient(circle at center, rgba(168,162,158,0.14), transparent 65%)",
        }}
      />

      <div className="mx-auto max-w-[1400px] relative z-10 flex flex-col gap-16">

        <div className="flex flex-col md:flex-row items-end justify-between gap-8">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: CUBIC_BEZIER }}
            className="text-6xl md:text-[5.5rem] leading-[1] tracking-tighter font-medium"
          >
            {content.title}
          </motion.h2>

          <div className="flex items-center gap-4">
            <motion.button 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: CUBIC_BEZIER, delay: 0.2 }}
              onClick={togglePlay}
              className="flex items-center gap-3 px-8 py-4 rounded-full bg-white text-black font-semibold tracking-wide hover:scale-105 active:scale-95 transition-all"
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
              {isPlaying ? content.pauseLabel : content.playLabel}
            </motion.button>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: CUBIC_BEZIER, delay: 0.3 }}
            >
              <Link
                href="/musicas"
                className="flex items-center gap-3 px-8 py-4 rounded-full bg-white text-black font-semibold tracking-wide hover:scale-105 active:scale-95 transition-all"
              >
                {content.exploreLabel}
              </Link>
            </motion.div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24 items-center mt-8">
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: CUBIC_BEZIER }}
            className="lg:col-span-5 relative group flex flex-col items-center justify-center"
          >
            <div className="relative w-full max-w-[420px] aspect-square rounded-full shadow-[0_0_60px_rgba(255,255,255,0.05)] cursor-pointer" onClick={togglePlay}>
              
              <div 
                className="w-full h-full rounded-full bg-[#0a0a0a] border border-white/10 flex items-center justify-center overflow-hidden"
                style={{
                  animation: 'spin 5s linear infinite',
                  animationPlayState: isPlaying && isSectionInView ? 'running' : 'paused'
                }}
              >
                <div className="absolute inset-[10%] rounded-full border border-white/5 pointer-events-none"></div>
                <div className="absolute inset-[20%] rounded-full border border-white/5 pointer-events-none"></div>
                <div className="absolute inset-[30%] rounded-full border border-white/5 pointer-events-none"></div>
                <div className="absolute inset-[40%] rounded-full border border-white/5 pointer-events-none"></div>
                <div className="absolute inset-[50%] rounded-full border border-white/5 pointer-events-none"></div>
                
                <div className="relative w-[35%] aspect-square rounded-full overflow-hidden border-[6px] border-[#0a0a0a] z-10 bg-stone-900">
                  <motion.img 
                    key={currentTrack.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    src={currentTrack.cover} 
                    alt="Album Cover on Vinyl" 
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover" 
                  />
                </div>

                <div className="absolute w-3 h-3 bg-[#09090B] rounded-full z-20 shadow-inner border border-black/50"></div>
              </div>
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/10 to-transparent pointer-events-none mix-blend-overlay"></div>
            </div>

            <div className="mt-10 h-24 text-center overflow-hidden w-full px-4">
              <motion.div
                key={currentTrack.id} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: CUBIC_BEZIER }}
              >
                <h3 className="text-3xl md:text-4xl font-medium text-white tracking-tight mb-2 truncate">
                  {currentTrack.title}
                </h3>
                <p className="text-stone-400 text-lg truncate">
                  {currentTrack.artist}
                </p>
              </motion.div>
            </div>

          </motion.div>

          <div className="lg:col-span-7 flex flex-col gap-2">
            {TRACKS.map((track, index) => {
              const isCurrentTrack = index === currentTrackIndex;
              
              return (
                <motion.div 
                  key={track.id}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, ease: CUBIC_BEZIER, delay: index * 0.1 }}
                  onClick={() => handleTrackClick(index)}
                  className={`group flex items-center justify-between p-4 rounded-xl transition-all cursor-pointer border ${
                    isCurrentTrack ? "bg-white/10 border-white/10" : "hover:bg-white/5 border-transparent hover:border-white/5"
                  }`}
                >
                  <div className="flex items-center gap-6">
                    <div className="w-8 flex items-center justify-center">
                      {isCurrentTrack && isPlaying ? (
                        <Pause className="w-5 h-5 text-white fill-current" />
                      ) : isCurrentTrack && !isPlaying ? (
                        <Play className="w-5 h-5 text-white fill-current" />
                      ) : (
                        <>
                          <span className="text-stone-500 font-medium group-hover:hidden">0{index + 1}</span>
                          <Play className="w-5 h-5 text-white fill-current hidden group-hover:block" />
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-4">
                      <img src={track.cover} alt={track.title} loading="lazy" decoding="async" className="w-12 h-12 rounded-lg shadow-md group-hover:scale-105 transition-transform object-cover" />
                      <div>
                        <h4 className={`text-base font-medium transition-colors ${isCurrentTrack ? "text-white" : "text-stone-200 group-hover:text-white"}`}>
                          {track.title}
                        </h4>
                        <p className={`text-sm ${isCurrentTrack ? "text-stone-300" : "text-stone-500"}`}>
                          {track.artist}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <Heart className="w-5 h-5 text-stone-600 hover:text-white transition-colors opacity-0 group-hover:opacity-100" />
                    <span className={`text-sm font-medium ${isCurrentTrack ? "text-white" : "text-stone-500"}`}>
                      {track.duration}
                    </span>
                  </div>
                </motion.div>
              )
            })}
          </div>

        </div>
      </div>

      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 w-full max-w-[800px] px-4 pointer-events-none">
        <motion.div 
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ 
            opacity: isSectionInView ? 1 : 0, 
            y: isSectionInView ? 0 : 50,
            scale: isSectionInView ? 1 : 0.95
          }}
          transition={{ duration: 0.5, ease: CUBIC_BEZIER }}
          className="bg-[#1A1A1A]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-2 sm:p-3 flex items-center justify-between shadow-2xl pointer-events-auto"
        >
          <div className="flex items-center gap-2 sm:gap-4 flex-1 sm:w-1/3 min-w-0">
            <div className="relative w-8 h-8 sm:w-12 sm:h-12 rounded-full border border-stone-800 bg-[#0a0a0a] overflow-hidden shrink-0 flex items-center justify-center"
                 style={{ animation: 'spin 5s linear infinite', animationPlayState: isPlaying && isSectionInView ? 'running' : 'paused' }}
            >
               <div className="w-1/2 h-1/2 rounded-full overflow-hidden z-10">
                 <img src={currentTrack.cover} alt="Now Playing" loading="lazy" decoding="async" className="w-full h-full object-cover" />
               </div>
               <div className="absolute w-1 h-1 bg-black rounded-full z-20"></div>
               <div className="absolute inset-0 bg-black/40 flex items-center justify-center pointer-events-none">
                 {isPlaying && isSectionInView && (
                   <div className="flex gap-[3px] items-end h-3 sm:h-4 z-30">
                     <motion.div animate={{ height: ["40%", "100%", "40%"] }} transition={{ duration: 0.8, repeat: Infinity }} className="w-0.5 sm:w-1 bg-white rounded-t-sm" />
                     <motion.div animate={{ height: ["80%", "30%", "80%"] }} transition={{ duration: 0.9, repeat: Infinity }} className="w-0.5 sm:w-1 bg-white rounded-t-sm" />
                     <motion.div animate={{ height: ["50%", "90%", "50%"] }} transition={{ duration: 0.7, repeat: Infinity }} className="w-0.5 sm:w-1 bg-white rounded-t-sm" />
                   </div>
                 )}
               </div>
            </div>

            <div className="flex flex-col truncate min-w-0">
              <motion.span 
                key={`title-${currentTrack.id}`} 
                initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} 
                className="text-xs sm:text-sm font-medium text-white truncate"
              >
                {currentTrack.title}
              </motion.span>
              <motion.span 
                key={`artist-${currentTrack.id}`} 
                initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} 
                className="text-[10px] sm:text-xs text-stone-400 truncate hidden sm:block"
              >
                {currentTrack.artist}
              </motion.span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-6 justify-center flex-1 sm:w-1/3">
            <button className="text-stone-400 hover:text-white transition-colors hidden sm:block"><Shuffle className="w-4 h-4" /></button>
            <button 
              onClick={() => handleTrackClick(currentTrackIndex > 0 ? currentTrackIndex - 1 : TRACKS.length - 1)}
              className="text-stone-400 hover:text-white transition-colors"
            >
              <SkipBack className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor" />
            </button>
            
            <button 
              onClick={togglePlay}
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)]"
            >
              {isPlaying ? <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-current" /> : <Play className="w-4 h-4 sm:w-5 sm:h-5 ml-0.5 sm:ml-1 fill-current" />}
            </button>
            
            <button 
              onClick={() => handleTrackClick(currentTrackIndex < TRACKS.length - 1 ? currentTrackIndex + 1 : 0)}
              className="text-stone-400 hover:text-white transition-colors"
            >
              <SkipForward className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor" />
            </button>
            <button className="text-stone-400 hover:text-white transition-colors hidden sm:block"><Repeat className="w-4 h-4" /></button>
          </div>

          <div className="flex items-center justify-end sm:w-1/3">
             <button className="w-6 h-6 sm:w-8 sm:h-8 rounded-full border border-stone-700 flex items-center justify-center text-stone-400 hover:text-white hover:border-white transition-colors">
               <X className="w-3 h-3 sm:w-4 sm:h-4" />
             </button>
          </div>
        </motion.div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}} />
    </section>
  );
}