"use client";
import React, { useState, useMemo } from 'react';
import { motion } from "framer-motion";
import { Calendar, ChevronLeft, ChevronRight, X, Filter } from 'lucide-react';
import { classEvents, WEEK_DAYS, CORDA_COLORS, type ClassEvent } from "@/data/calendar";

const CUBIC_BEZIER = [0.22, 1, 0.36, 1] as const;

type FilterState = {
  timeOfDay: string;
  level: string;
};

const LEVELS = ["Todos", "Iniciante", "Intermediario", "Avancado", "Livre"] as const;

const FilterModal = ({
  isOpen,
  onClose,
  filters,
  setFilters,
}: {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
}) => {
  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        className="fixed top-24 right-8 z-50 w-full max-w-[420px] bg-stone-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-title"
      >
        <div className="flex justify-between items-center p-5 border-b border-white/10">
          <h2 id="filter-title" className="text-xl font-medium text-stone-200">Filtros</h2>
          <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors" aria-label="Close filters">
            <X className="w-5 h-5 text-stone-400" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          <section>
            <h3 className="text-sm font-medium text-stone-300 mb-3">Período</h3>
            <div className="flex bg-stone-800/50 rounded-lg p-1 gap-1">
              {[
                { value: "", label: "Todos" },
                { value: "manha", label: "Manhã" },
                { value: "tarde", label: "Tarde" },
                { value: "noite", label: "Noite" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setFilters((prev) => ({ ...prev, timeOfDay: opt.value }))}
                  className={`flex-1 py-3 text-sm font-medium rounded-md transition-all ${
                    filters.timeOfDay === opt.value
                      ? "bg-stone-700 text-amber-200"
                      : "text-stone-400 hover:text-stone-200 hover:bg-stone-800"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-sm font-medium text-stone-300 mb-3">Nível</h3>
            <div className="flex flex-col gap-2">
              {LEVELS.map((level) => (
                <button
                  key={level}
                  onClick={() => setFilters((prev) => ({ ...prev, level }))}
                  className={`w-full text-left py-3 px-4 text-sm font-medium rounded-lg transition-all ${
                    filters.level === level
                      ? "bg-amber-500/10 border border-amber-500/30 text-amber-200"
                      : "bg-stone-800/30 border border-transparent text-stone-400 hover:text-stone-200 hover:bg-stone-800/50"
                  }`}
                >
                  {level === "Todos" ? "Todos os níveis" : level}
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
};

const ClassCard = ({ event }: { event: ClassEvent }) => {
  const cordaColor = CORDA_COLORS[event.corda] || "bg-stone-500";

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/[0.07] transition-all cursor-pointer flex flex-col h-full group">
      <div className="flex justify-between items-start mb-3">
        <span className={`w-3 h-3 rounded-full flex-shrink-0 mt-0.5 ${cordaColor}`} aria-hidden="true" />
        <span className="text-[10px] uppercase tracking-wider text-stone-500 font-medium border border-white/10 px-1.5 py-0.5 rounded">
          {event.level}
        </span>
      </div>

      <h4 className="font-medium text-stone-200 text-sm leading-tight mb-2 group-hover:text-white transition-colors">
        {event.name}
      </h4>

      <div className="text-sm font-medium text-amber-300/80 mb-3">
        {event.time} <span className="font-normal text-stone-500">- {event.duration}</span>
      </div>

      <div className="mt-auto space-y-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-amber-500 text-stone-900 flex items-center justify-center text-[10px] font-bold">
            {event.instructor.split(" ").map((n) => n[0]).join("").slice(0, 2)}
          </div>
          <span className="text-xs text-stone-400">{event.instructor}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className={`w-2 h-2 rounded-full ${cordaColor}`} />
          <span className="text-[10px] text-stone-500 uppercase tracking-wider font-medium">
            Corda {event.corda}
          </span>
        </div>
      </div>
    </div>
  );
};

export default function CalendarioSection() {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState("2026-07-03");
  const [filters, setFilters] = useState<FilterState>({ timeOfDay: "", level: "Todos" });

  const getTimePeriod = (time: string): string => {
    const hour = parseInt(time.split(":")[0]);
    if (hour >= 6 && hour < 12) return "manha";
    if (hour >= 12 && hour < 18) return "tarde";
    return "noite";
  };

  const filteredClasses = useMemo(() => {
    return classEvents.filter((event) => {
      if (filters.timeOfDay && getTimePeriod(event.time) !== filters.timeOfDay) return false;
      if (filters.level !== "Todos" && event.level !== filters.level) return false;
      return true;
    });
  }, [filters]);

  const classesByDay = useMemo(() => {
    const grouped: Record<string, ClassEvent[]> = {};
    WEEK_DAYS.forEach((day) => { grouped[day.name] = []; });
    filteredClasses.forEach((event) => {
      if (grouped[event.day]) {
        grouped[event.day].push(event);
      }
    });
    return grouped;
  }, [filteredClasses]);

  const activeDayIndex = WEEK_DAYS.findIndex((d) => d.iso === selectedDate);

  return (
    <section className="relative min-h-screen w-full bg-[#09090B] text-stone-200 font-sans px-6 py-24 md:px-12 md:py-32 overflow-hidden selection:bg-white selection:text-black pt-32">
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.15, 0.3, 0.15],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-0 right-1/4 w-[800px] h-[800px] bg-amber-500/10 rounded-full blur-[120px] pointer-events-none"
      />

      <div className="mx-auto max-w-[1400px] relative z-10 flex flex-col gap-12">
        <div className="flex flex-col md:flex-row items-end justify-between gap-6">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: CUBIC_BEZIER }}
            className="text-5xl md:text-[4.5rem] leading-[1] tracking-tighter font-medium"
          >
            Agenda de Aulas
          </motion.h2>

          <div className="flex items-center gap-3">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: CUBIC_BEZIER, delay: 0.15 }}
            >
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-full px-4 py-3 text-sm text-stone-200 focus:outline-none focus:border-amber-500/50 transition-colors [color-scheme:dark]"
              />
            </motion.div>

            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: CUBIC_BEZIER, delay: 0.2 }}
              onClick={() => setIsFilterOpen(true)}
              className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 border border-white/10 text-stone-200 font-medium text-sm hover:bg-white/15 active:scale-95 transition-all"
            >
              <Filter className="w-4 h-4" />
              Filtros
            </motion.button>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: CUBIC_BEZIER, delay: 0.1 }}
          className="flex items-center bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden"
        >
          <button className="px-4 py-4 hover:bg-white/5 transition-colors flex items-center" aria-label="Previous week">
            <ChevronLeft className="w-5 h-5 text-stone-400" />
          </button>

          <div className="flex-1 grid grid-cols-7 divide-x divide-white/5">
            {WEEK_DAYS.map((day, i) => (
              <div
                key={day.iso}
                className={`py-3 px-2 md:px-4 flex flex-col items-center transition-colors cursor-pointer hover:bg-white/5 ${
                  i === activeDayIndex ? "bg-amber-500/10" : ""
                }`}
                onClick={() => setSelectedDate(day.iso)}
              >
                <span className={`text-[10px] md:text-xs font-medium uppercase tracking-wider ${
                  i === activeDayIndex ? "text-amber-300" : "text-stone-500"
                }`}>
                  {day.label}
                </span>
                <span className={`text-xs md:text-sm mt-1 ${
                  i === activeDayIndex ? "text-amber-200" : "text-stone-400"
                }`}>
                  {day.date.split(" ")[0]}
                </span>
              </div>
            ))}
          </div>

          <button className="px-4 py-4 hover:bg-white/5 transition-colors flex items-center" aria-label="Next week">
            <ChevronRight className="w-5 h-5 text-stone-400" />
          </button>
        </motion.div>

        <div className="overflow-x-auto -mx-6 md:-mx-12 px-6 md:px-12">
          {["manha", "tarde", "noite"].map((period) => {
            const hasClasses = WEEK_DAYS.some(
              (day) => classesByDay[day.name]?.some((e) => getTimePeriod(e.time) === period)
            );
            if (!hasClasses) return null;

            return (
              <div key={period}>
                <div className="flex items-center justify-center my-4 relative">
                  <hr className="w-full border-white/5 absolute" />
                  <span className="bg-[#09090B] px-4 text-xs font-medium text-stone-500 relative z-10 uppercase tracking-wider">
                    {period === "manha" ? "Manhã" : period === "tarde" ? "Tarde" : "Noite"}
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-3 md:gap-4 min-w-[900px] lg:min-w-0">
                  {WEEK_DAYS.map((day) => (
                    <div key={day.iso} className="flex flex-col gap-3">
                      {classesByDay[day.name]
                        .filter((e) => getTimePeriod(e.time) === period)
                        .map((event) => (
                          <ClassCard key={event.id} event={event} />
                        ))}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <FilterModal
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        filters={filters}
        setFilters={setFilters}
      />
    </section>
  );
}
