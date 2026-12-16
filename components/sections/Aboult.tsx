"use client";

import React from "react";
import { motion } from "framer-motion";

const CUBIC_BEZIER = [0.76, 0, 0.24, 1] as const;

export default function AboutSection() {
  return (
    <section className="bg-white px-6 py-24 md:py-32 lg:px-12 w-full antialiased selection:bg-stone-200">
      <div className="mx-auto max-w-[1400px]">

        <h1 className="font-serif text-[3.5rem] leading-[1.05] tracking-tight text-stone-950 md:text-[5.5rem] lg:text-[7.5rem] max-w-[1200px] mb-16 md:mb-32 flex flex-col relative z-20">
          <motion.span
            initial={{ opacity: 0, y: 40, rotate: 2 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: CUBIC_BEZIER }}
            className="block"
          >
            Mais de três décadas
          </motion.span>

          <motion.span
            initial={{ opacity: 0, y: 40, rotate: 2 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: CUBIC_BEZIER, delay: 0.1 }}
            className="block"
          >
            preservando a cultura
          </motion.span>

          <motion.span
            initial={{ opacity: 0, y: 40, rotate: 2 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: CUBIC_BEZIER, delay: 0.2 }}
            className="block"
          >
            da Capoeira.
          </motion.span>
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-x-8 gap-y-16 relative">
            

          <div className="md:col-span-5 lg:col-span-5 flex flex-col gap-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: CUBIC_BEZIER }}
              className="w-full aspect-[4/3] bg-stone-200 overflow-hidden rounded-sm shadow-lg relative group"
            >
              <img
                src="https://images.unsplash.com/photo-1541701494587-cb58502866ab?q=80&w=2000&auto=format&fit=crop"
                alt="Capoeira Sete Quedas"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1.5s] ease-out grayscale"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.4, ease: CUBIC_BEZIER }}
              className="w-full aspect-[3/4] bg-stone-200 overflow-hidden rounded-sm relative top-12 shadow-2xl group"
            >
              <img
                src="https://images.unsplash.com/photo-1541701494587-cb58502866ab?q=80&w=2000&auto=format&fit=crop"
                alt="Mestre Coragem e o Grupo Sete Quedas"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1.5s] ease-out grayscale"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent pointer-events-none" />
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: 0.5, ease: CUBIC_BEZIER }}
                className="absolute bottom-8 left-8 right-8 z-20"
              >
                <p className="font-serif text-2xl text-amber-50 leading-snug">
                  &ldquo;A maior força não está no golpe, mas na raiz que o sustenta.&rdquo;
                </p>
                <span className="text-xs font-bold uppercase tracking-widest mt-4 block text-amber-500">
                  — Mestre Coragem
                </span>
              </motion.div>
            </motion.div>
          </div>

          <div className="hidden lg:block lg:col-span-1"></div>

          <div className="md:col-span-7 lg:col-span-6 flex flex-col justify-center gap-8 font-sans text-stone-800 text-lg md:text-[1.25rem] leading-[1.7]">

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: CUBIC_BEZIER }}
            >
              Fundada em <strong>11 de abril de 1988</strong>, no Conjunto Marcos Freire II, em Nossa Senhora do Socorro (Sergipe), a Associação de Capoeira Sete Quedas nasceu para defender e preservar a riqueza da cultura afro-brasileira. Liderada pelo <strong>Mestre Edson (Mestre Coragem)</strong>, a associação tornou-se um refúgio de cidadania, transformando o esporte em uma verdadeira ferramenta de educação.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.4, ease: CUBIC_BEZIER, delay: 0.2 }}
              className="w-full md:w-[110%] md:-ml-8 aspect-[16/9] bg-stone-200 my-4 overflow-hidden rounded-sm shadow-xl relative group"
            >
              <img
                src="https://images.unsplash.com/photo-1541701494587-cb58502866ab?q=80&w=2000&auto=format&fit=crop"
                alt="Rodas e Competições do Sete Quedas"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1.5s] ease-out"
              />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: CUBIC_BEZIER }}
            >
              Nas rodas e nos torneios, o Sete Quedas consolidou-se como a maior força esportiva do estado. Com disciplina implacável, a equipe fez história ao conquistar o cobiçado <strong>Heptacampeonato Sergipano de Capoeira</strong> (7 anos consecutivos). Essa hegemonia levou o nome de Nossa Senhora do Socorro a Campeonatos Brasileiros, rendendo medalhas em disputas acirradas em São Paulo, Rio de Janeiro e Brasília.
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: CUBIC_BEZIER }}
            >
              Mas o legado do Mestre Coragem não se mede apenas em troféus. Através do projeto social <strong>&ldquo;Gingando para a Vida&rdquo;</strong>, que acolhe dezenas de jovens da comunidade, a capoeira exige dedicação escolar: a cada três meses os alunos devem apresentar seus boletins. Se as notas caem, o treino é suspenso. Para a família Sete Quedas, o maior salto mortal é aquele que vence a desigualdade pela educação.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: CUBIC_BEZIER }}
              className="flex flex-wrap items-center gap-8 mt-6 text-base font-medium text-stone-900"
            >
              <a
                href="#historia"
                className="pb-1 border-b-2 border-amber-600 hover:text-amber-800 transition-colors"
              >
                Nossa História
              </a>

              <a
                href="#eventos"
                className="pb-1 border-b-2 border-stone-800 hover:text-stone-500 transition-colors"
              >
                Eventos & Projetos
              </a>
            </motion.div>

          </div>
        </div>
      </div>
    </section>
  );
}