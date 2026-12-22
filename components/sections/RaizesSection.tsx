"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Info,
  Music2,
} from "lucide-react"

/* ------------------------------------------------------------------ */
/* Blocos de conteúdo (equivalentes aos blocos da documentação)        */
/* ------------------------------------------------------------------ */

function Callout({
  tone = "info",
  title,
  children,
}: {
  tone?: "info" | "ok" | "warn"
  title: string
  children: ReactNode
}) {
  const Icon = tone === "ok" ? CheckCircle2 : tone === "warn" ? AlertTriangle : Info
  const color =
    tone === "ok" ? "text-emerald-600" : tone === "warn" ? "text-amber-600" : "text-amber-700"

  return (
    <div className="my-6 flex gap-3 rounded-lg bg-stone-100 px-4 py-3.5">
      <Icon className={`mt-0.5 h-4 w-4 flex-none ${color}`} aria-hidden />
      <div>
        <p className="mb-0.5 text-[13.5px] font-semibold text-stone-900">{title}</p>
        <div className="text-[13.5px] leading-relaxed text-stone-600">{children}</div>
      </div>
    </div>
  )
}

function Grid({ cols = 2, children }: { cols?: 2 | 3; children: ReactNode }) {
  return (
    <div className={`my-6 grid gap-4 ${cols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
      {children}
    </div>
  )
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg bg-stone-100 px-4 py-4">
      <h4 className="mb-1.5 text-[14.5px] font-semibold text-stone-900">{title}</h4>
      <p className="text-[13.5px] leading-relaxed text-stone-600">{children}</p>
    </div>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-lg bg-stone-100 px-4 py-3.5">
      <strong className="block text-xl font-semibold leading-none tracking-tight text-stone-900">
        {value}
      </strong>
      <span className="mt-1.5 block text-[12.5px] leading-snug text-stone-500">{label}</span>
    </div>
  )
}

function Quote({ children, cite }: { children: ReactNode; cite: string }) {
  return (
    <blockquote className="my-6 border-l-2 border-amber-600/60 pl-4 text-[15px] italic leading-relaxed text-stone-700">
      {children}
      <cite className="mt-2 block text-[12px] font-medium not-italic uppercase tracking-wider text-stone-500">
        {cite}
      </cite>
    </blockquote>
  )
}

function Timeline({ items }: { items: { title: string; text: string }[] }) {
  return (
    <div className="my-6">
      {items.map((item, index) => (
        <div key={item.title} className="relative grid grid-cols-[28px_minmax(0,1fr)] gap-3.5 pb-4 last:pb-0">
          {index < items.length - 1 && (
            <span className="absolute left-[13px] top-[30px] bottom-0 w-px bg-stone-200" aria-hidden />
          )}
          <span className="flex h-6.5 w-6.5 items-center justify-center rounded-full bg-stone-100 text-[11px] font-semibold text-stone-500">
            {index + 1}
          </span>
          <div>
            <strong className="mb-0.5 block text-sm font-semibold text-stone-900">{item.title}</strong>
            <p className="text-[13.5px] leading-relaxed text-stone-500">{item.text}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

function CompareTable() {
  const rows = [
    ["Ritmo", "Lento, cadenciado, próximo ao chão", "Mais rápido, objetivo e marcial"],
    ["Base", "Malícia, mandinga e teatralidade", "Golpes secos e sequências de ensino"],
    ["Música", "Berimbau angola, ladainha e chula longa", "Berimbau regional, quadras e corridos"],
    ["Ritual", "Roda aberta, tempo de escuta e axé", "Roda de academia, batizado e formatura"],
    ["Origem", "Tradição afro-baiana preservada por Pastinha", "Síntese de Bimba com outras lutas"],
  ]

  return (
    <div className="my-6 overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left text-[13.5px]">
        <thead>
          <tr className="border-b border-stone-200">
            <th className="py-2.5 pr-4 font-semibold text-stone-900">Aspecto</th>
            <th className="py-2.5 pr-4 font-semibold text-stone-900">Capoeira Angola</th>
            <th className="py-2.5 font-semibold text-stone-900">Capoeira Regional</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([aspect, angola, regional]) => (
            <tr key={aspect} className="border-b border-stone-100 last:border-0">
              <td className="py-2.5 pr-4 font-medium text-stone-700">{aspect}</td>
              <td className="py-2.5 pr-4 leading-relaxed text-stone-500">{angola}</td>
              <td className="py-2.5 leading-relaxed text-stone-500">{regional}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Conteúdo: toda a história da capoeira                               */
/* ------------------------------------------------------------------ */

type Section = {
  id: string
  group: string
  title: string
  lead: string
  body: ReactNode
}

const sections: Section[] = [
  {
    id: "origem-africana",
    group: "Origens",
    title: "A África no corpo",
    lead: "Antes de ser brasileira, a capoeira carrega gestos, ritmos e rituais que atravessaram o Atlântico.",
    body: (
      <>
        <p>
          A capoeira nasceu do encontro forçado entre culturas africanas e o cotidiano da escravidão
          no Brasil. Sua matriz mais citada é o <strong>engolo</strong> — também chamado de{" "}
          <strong>n'golo</strong> ou “dança da zebra” —, um jogo de combate praticado em roda por
          povos do sul de Angola, sobretudo na região do Cunene, com chutes, fintas e esquivas
          próximas ao chão.
        </p>
        <p>
          A associação foi proposta nos anos 1960 pelo pintor luso-angolano <strong>Albano Neves e
          Sousa</strong>, que reconheceu no jogo baiano os movimentos que havia desenhado em Angola.
          A ideia foi abraçada por Mestre Pastinha e pelo folclorista Luís da Câmara Cascudo e se
          tornou a narrativa mais difundida sobre a ancestralidade da capoeira.
        </p>
        <Grid cols={3}>
          <Card title="Engolo">Jogo ritual de combate em círculo, com palmas e canto, ligado a celebrações de iniciação.</Card>
          <Card title="Banto">Matriz linguística e cultural de grande parte dos africanos trazidos ao Brasil.</Card>
          <Card title="1789">Primeiro registro histórico conhecido da capoeira, no Rio de Janeiro.</Card>
        </Grid>
        <Callout tone="warn" title="Uma origem, várias versões">
          A pesquisa acadêmica trata o engolo como parente — não como origem única e comprovada. A
          capoeira também se formou nos portos e nas ruas brasileiras, misturando lutas, danças,
          religiosidade e música de diferentes povos africanos.
        </Callout>
      </>
    ),
  },
  {
    id: "brasil-colonial",
    group: "Origens",
    title: "Brasil colonial: a arte que se disfarça",
    lead: "Nos terreiros e nas senzalas, o treino de defesa precisou aprender a parecer festa.",
    body: (
      <>
        <p>
          A partir do século XVI, africanos escravizados foram trazidos à força para o Brasil. Proibidos
          de portar armas e de organizar qualquer forma de resistência, eles transformaram o próprio
          corpo em instrumento de luta. O treino era camuflado como dança, brincadeira ou celebração —
          daí a ginga, o sorriso e a música que acompanham o jogo até hoje.
        </p>
        <p>
          A capoeira se desenvolveu sobretudo nas <strong>cidades portuárias</strong>: Rio de Janeiro,
          Salvador, Recife e São Luís. Era praticada por escravizados, libertos e trabalhadores
          urbanos, e logo se tornou parte da vida cultural dessas cidades.
        </p>
        <Callout title="Resistência antes de arte marcial">
          Mais do que uma técnica de combate, a capoeira preservou memória, religiosidade e identidade.
          Jogar capoeira era manter viva uma cultura que a escravidão tentava apagar.
        </Callout>
      </>
    ),
  },
  {
    id: "seculo-xix",
    group: "Repressão",
    title: "O século XIX e as maltas",
    lead: "No Rio de Janeiro, grupos rivais dominavam bairros inteiros e misturavam política, festa e conflito.",
    body: (
      <>
        <p>
          Ao longo do século XIX, a capoeira se tornou um fenômeno urbano marcante. No Rio, os
          praticantes se organizavam em <strong>maltas</strong> — grupos com cores, símbolos e
          territórios próprios. As mais famosas eram as <strong>Nagoas</strong> e os{" "}
          <strong>Guaiamuns</strong>, rivais históricas que se enfrentavam nas ruas e se alinhavam a
          partidos políticos.
        </p>
        <p>
          O perfil dos capoeiristas se ampliou: além de escravizados, havia libertos, mestiços,
          imigrantes e até filhos da elite. A capoeira aparecia em procissões, paradas militares e
          desfiles de carnaval, influenciando danças como o <strong>frevo</strong> e o passo do
          mestre-sala e da porta-bandeira.
        </p>
        <Timeline
          items={[
            { title: "Início do século XIX", text: "A capoeira é documentada entre escravizados e crioulos no Rio de Janeiro." },
            { title: "1850 em diante", text: "O perfil se amplia: livres, libertos, mestiços, brancos e imigrantes passam a jogar." },
            { title: "Últimas décadas", text: "As maltas se consolidam e a capoeira é associada, pela elite, à desordem urbana." },
          ]}
        />
      </>
    ),
  },
  {
    id: "criminalizacao",
    group: "Repressão",
    title: "1890: a capoeira vira crime",
    lead: "A jovem República transformou a arte em caso de polícia e iniciou uma perseguição que durou décadas.",
    body: (
      <>
        <p>
          Em 11 de outubro de 1890, o novo Código Penal republicano criminalizou a{" "}
          <strong>capoeiragem</strong>. O artigo 402 previa de dois a seis meses de prisão a quem
          praticasse “exercício de agilidade e destreza corporal” nas ruas e praças públicas. A
          repressão vinha junto com o projeto de “higienização” das cidades, que buscava apagar a
          presença africana dos centros urbanos.
        </p>
        <p>
          Perseguidos, muitos capoeiristas passaram a treinar em locais fechados, terreiros e quintais.
          Foi nesse período que a capoeira criou raízes mais profundas na <strong>Bahia</strong>,
          onde permaneceu próxima do candomblé, do samba de roda e da cultura afro-baiana.
        </p>
        <Quote cite="Código Penal de 1890 · artigo 402">
          Fazer nas ruas e praças públicas exercício de agilidade e destreza corporal conhecida pela
          denominação capoeiragem...
        </Quote>
        <Callout tone="warn" title="Décadas de clandestinidade">
          A proibição não acabou com a capoeira; empurrou-a para as margens. A arte sobreviveu na
          malícia de quem aprendeu a jogar sem ser visto — e a esperar o momento de voltar à luz.
        </Callout>
      </>
    ),
  },
  {
    id: "bimba",
    group: "Renascimento",
    title: "Mestre Bimba e a Capoeira Regional",
    lead: "Em 1932, a primeira academia legalizada devolveu à capoeira o direito de existir em público.",
    body: (
      <>
        <p>
          <strong>Manoel dos Reis Machado</strong>, o Mestre Bimba (1899–1974), nasceu em Salvador e
          cresceu entre o jogo de rua e o trabalho no cais. Insatisfeito com o preconceito que
          cercava a capoeira, ele sistematizou uma nova metodologia de ensino e, em{" "}
          <strong>1932</strong>, abriu a primeira academia oficial da modalidade: o Centro de Cultura
          Física e Luta Regional.
        </p>
        <p>
          Nascia a <strong>Capoeira Regional</strong>, que incorporou elementos de outras lutas e
          criou sequências de ensino, batizados e formaturas. Em <strong>1937</strong>, com o apoio
          de Getúlio Vargas, a capoeira foi reconhecida como esporte nacional — um marco na
          legalização que Bimba ajudou a conquistar.
        </p>
        <Grid cols={3}>
          <Stat value="1899" label="Nasce Mestre Bimba, em Salvador" />
          <Stat value="1932" label="Fundação da primeira academia oficial" />
          <Stat value="1937" label="Reconhecimento como esporte nacional" />
        </Grid>
        <Callout tone="ok" title="Da clandestinidade ao reconhecimento">
          Bimba não apenas ensinou golpes: ele deu à capoeira uma estrutura pedagógica e um lugar
          legítimo na sociedade brasileira.
        </Callout>
      </>
    ),
  },
  {
    id: "pastinha",
    group: "Renascimento",
    title: "Mestre Pastinha e a Capoeira Angola",
    lead: "Enquanto a Regional ganhava as academias, Pastinha organizava a tradição como filosofia e herança.",
    body: (
      <>
        <p>
          <strong>Vicente Ferreira Pastinha</strong> (1889–1981) aprendeu capoeira ainda criança, com
          um africano chamado Benedito. Em <strong>1941</strong>, assumiu o Centro Esportivo de
          Capoeira Angola (CECA), na Ladeira de Gengibirra, em Salvador, e passou a organizar e
          difundir a <strong>Capoeira Angola</strong> — a vertente que valorizava a raiz afro-baiana,
          a malícia, o tempo lento e os fundamentos.
        </p>
        <p>
          Pastinha via a capoeira como filosofia e forma de vida. Sua academia formou gerações de
          mestres e ajudou a colocar a Angola no centro do debate sobre autenticidade e identidade
          negra no Brasil.
        </p>
        <CompareTable />
        <Quote cite="Mestre Pastinha">
          A capoeira é tudo o que a boca come, é a luta pela liberdade.
        </Quote>
      </>
    ),
  },
  {
    id: "diaspora",
    group: "Mundo",
    title: "Diáspora e mundialização",
    lead: "Entre 1950 e 1970, a capoeira saiu da Bahia, cruzou o Atlântico e se tornou patrimônio global.",
    body: (
      <>
        <p>
          A partir dos anos 1950, capoeiristas baianos migraram para o Rio de Janeiro, São Paulo e
          outras capitais em busca de trabalho e reconhecimento. A capoeira ganhou academias, festivais
          e uma nova geração de praticantes fora da Bahia.
        </p>
        <p>
          Em <strong>1966</strong>, a participação brasileira no <strong>Festival Mundial de Artes
          Negras</strong>, em Dakar, no Senegal, apresentou a capoeira a artistas e intelectuais
          africanos — um reencontro simbólico com o continente de origem. Na década de 1970, mestres
          levaram o jogo para os Estados Unidos e a Europa, e a prática se espalhou pelo mundo.
        </p>
        <Grid cols={3}>
          <Card title="1950–70">Migração interna e academias fora da Bahia.</Card>
          <Card title="1966">Capoeira apresentada no festival de Dakar, no Senegal.</Card>
          <Card title="Anos 1970">Primeiras academias nos EUA e na Europa.</Card>
        </Grid>
        <Callout title="Uma arte que viaja">
          Hoje milhões de pessoas praticam capoeira em todos os continentes. O jogo se adaptou a
          novos públicos sem perder o berimbau, a roda e o canto de chamada e resposta.
        </Callout>
      </>
    ),
  },
  {
    id: "patrimonio",
    group: "Mundo",
    title: "Patrimônio da Humanidade",
    lead: "O reconhecimento oficial coroou séculos de resistência — e reacendeu o debate sobre salvaguarda.",
    body: (
      <>
        <p>
          Em <strong>2008</strong>, a <strong>Roda de Capoeira</strong> foi registrada pelo Iphan como
          Patrimônio Cultural Imaterial do Brasil. O registro reconheceu não só a luta, mas o
          conjunto de saberes, ritmos, instrumentos e formas de transmissão que sustentam a roda.
        </p>
        <p>
          Em <strong>26 de novembro de 2014</strong>, a UNESCO inscreveu a Roda de Capoeira na Lista
          Representativa do Patrimônio Cultural Imaterial da Humanidade. A capoeira passou a dividir
          espaço com o samba de roda do Recôncavo, o frevo e o Círio de Nazaré entre os bens
          brasileiros reconhecidos mundialmente.
        </p>
        <Grid cols={2}>
          <Stat value="2008" label="Registro da Roda de Capoeira pelo Iphan" />
          <Stat value="2014" label="Inscrição na lista da UNESCO" />
        </Grid>
        <Callout tone="ok" title="Reconhecimento é também responsabilidade">
          O título de patrimônio não congela a capoeira: ele reforça a necessidade de apoiar mestres,
          comunidades e rodas para que a tradição continue viva e acessível.
        </Callout>
      </>
    ),
  },
  {
    id: "roda-hoje",
    group: "Hoje",
    title: "A roda hoje",
    lead: "Berimbau, canto e ginga: a roda continua sendo o centro onde a capoeira acontece.",
    body: (
      <>
        <p>
          A <strong>roda</strong> é o coração da capoeira. Os participantes formam um círculo, o
          berimbau puxa o ritmo e o canto conduz o jogo. É nela que se aprende a escutar, a esperar,
          a responder e a se arriscar — valores que vão além dos golpes.
        </p>
        <p>
          A música não é acompanhamento: ela comanda. Cada <strong>toque</strong> indica o tipo de
          jogo, a velocidade e a intenção. A <strong>ladainha</strong>, a <strong>chula</strong> e os{" "}
          <strong>corridos</strong> contam histórias de mestres, de liberdade e de vida.
        </p>
        <Grid cols={3}>
          <Card title="Berimbau">Lidera a roda e define o ritmo do jogo.</Card>
          <Card title="Atabaque">Sustenta a marcação e a energia da roda.</Card>
          <Card title="Pandeiro">Completa a levada e convida ao canto.</Card>
          <Card title="Agogô">Marca o tempo e chama a atenção dos jogadores.</Card>
          <Card title="Reco-reco">Enriquece a textura rítmica da orquestra.</Card>
          <Card title="Caxixi">Complementa o som do berimbau e a cadência.</Card>
        </Grid>
        <div className="mt-8 flex items-start gap-3 rounded-lg bg-stone-900 px-5 py-5 text-stone-300">
          <Music2 className="mt-0.5 h-5 w-5 flex-none text-amber-500" aria-hidden />
          <p className="text-[14px] leading-relaxed">
            <strong className="text-stone-50">No Capoeira Sete Quedas</strong>, a roda é aberta a
            quem chega: aprendemos juntos, no tempo de cada um. Esta seção reúne a história que
            sustenta esse encontro — para que o jogo de hoje saiba de onde vem.
          </p>
        </div>
      </>
    ),
  },
]

const timelineItems = [
  { title: "Século XVI", text: "Africanos escravizados chegam ao Brasil e preservam jogos, ritmos e rituais." },
  { title: "1789", text: "Primeiro registro histórico conhecido da capoeira, no Rio de Janeiro." },
  { title: "Século XIX", text: "A capoeira se torna fenômeno urbano; as maltas dominam bairros do Rio." },
  { title: "1890", text: "O Código Penal da República criminaliza a capoeiragem." },
  { title: "1932", text: "Mestre Bimba funda a primeira academia oficial e cria a Capoeira Regional." },
  { title: "1937", text: "A capoeira é reconhecida como esporte nacional no governo Vargas." },
  { title: "1941", text: "Mestre Pastinha assume o CECA e organiza a Capoeira Angola." },
  { title: "2008", text: "O Iphan registra a Roda de Capoeira como patrimônio imaterial." },
  { title: "2014", text: "A UNESCO inscreve a Roda de Capoeira na lista da humanidade." },
]

/* ------------------------------------------------------------------ */
/* Página                                                              */
/* ------------------------------------------------------------------ */

export default function RaizesSection() {
  const [activeId, setActiveId] = useState(sections[0].id)
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({})

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActiveId(visible[0].target.id)
      },
      { rootMargin: "-120px 0px -65% 0px", threshold: 0 },
    )

    Object.values(sectionRefs.current).forEach((element) => {
      if (element) observer.observe(element)
    })
    return () => observer.disconnect()
  }, [])

  const activeIndex = sections.findIndex((section) => section.id === activeId)
  const prev = activeIndex > 0 ? sections[activeIndex - 1] : null
  const next = activeIndex < sections.length - 1 ? sections[activeIndex + 1] : null

  const groups: { group: string; items: Section[] }[] = []
  for (const section of sections) {
    const last = groups[groups.length - 1]
    if (last && last.group === section.group) last.items.push(section)
    else groups.push({ group: section.group, items: [section] })
  }

  const goTo = (id: string) => {
    const element = sectionRefs.current[id]
    if (!element) return
    const top = element.getBoundingClientRect().top + window.scrollY - 104
    window.scrollTo({ top, behavior: "smooth" })
  }

  return (
    <div className="min-h-screen bg-stone-50 pt-24 text-stone-800">
      {/* Cabeçalho */}
      <div className="border-b border-stone-200/80">
        <div className="mx-auto max-w-[1400px] px-5 pb-10 pt-10 sm:px-8">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-700">
            História da capoeira
          </p>
          <h1 className="font-display text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl">
            Raízes
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-600">
            Da África ao Brasil, da clandestinidade ao patrimônio da humanidade: uma leitura
            documentada de como a capoeira nasceu, resistiu e atravessou o mundo.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3 lg:max-w-2xl">
            <Stat value="Séc. XVI" label="Travessia forçada e formação da arte" />
            <Stat value="1932" label="Primeira academia oficial, com Bimba" />
            <Stat value="2014" label="Patrimônio imaterial da humanidade" />
          </div>
        </div>
      </div>

      {/* Navegação mobile */}
      <div className="sticky top-[60px] z-30 border-b border-stone-200 bg-stone-50/95 backdrop-blur lg:hidden">
        <div className="flex gap-2 overflow-x-auto px-4 py-3">
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              onClick={() => goTo(section.id)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                activeId === section.id
                  ? "border-amber-700 bg-amber-700 text-amber-50"
                  : "border-stone-300 text-stone-600"
              }`}
            >
              {section.title}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[230px_minmax(0,760px)_190px] lg:gap-12">
        {/* Nav lateral */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-1">
            <div className="mb-5 flex items-center gap-2 text-stone-900">
              <BookOpen className="h-4 w-4 text-amber-700" aria-hidden />
              <span className="text-[12px] font-semibold uppercase tracking-wider">Conteúdo</span>
            </div>
            {groups.map(({ group, items }) => (
              <div key={group} className="mb-2">
                <p className="px-2.5 pb-1.5 pt-4 text-[11px] font-bold uppercase tracking-[0.08em] text-stone-400 first:pt-0">
                  {group}
                </p>
                {items.map((section) => (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => goTo(section.id)}
                    className={`my-px block w-full rounded-md px-2.5 py-1.5 text-left text-[13.5px] leading-snug transition-colors ${
                      activeId === section.id
                        ? "bg-stone-200/70 font-medium text-stone-900"
                        : "text-stone-500 hover:bg-stone-100 hover:text-stone-900"
                    }`}
                  >
                    {section.title}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </aside>

        {/* Artigo */}
        <main className="min-w-0">
          {/* Intro + linha do tempo */}
          <section className="mb-14">
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-stone-400">
              Começando
            </p>
            <h2 className="mb-3 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">
              Uma história de resistência
            </h2>
            <p className="mb-5 text-[15.5px] leading-relaxed text-stone-500">
              A capoeira não tem uma única certidão de nascimento. Ela é o resultado de encontros,
              repressões e reinvenções que começaram na África e continuaram nas ruas e nos terreiros
              do Brasil. Esta página organiza os principais marcos dessa trajetória.
            </p>
            <div className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
              <h3 className="mb-4 flex items-center gap-2 text-[15px] font-semibold text-stone-900">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-600" aria-hidden />
                Linha do tempo
              </h3>
              <Timeline items={timelineItems} />
            </div>
            <Callout title="Como ler esta página">
              Cada seção corresponde a um período ou tema. A navegação à esquerda leva direto ao
              assunto; ao final, os botões permitem seguir na ordem cronológica.
            </Callout>
          </section>

          {/* Seções */}
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              ref={(element) => {
                sectionRefs.current[section.id] = element
              }}
              className="mb-12 scroll-mt-28"
            >
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-stone-400">
                {section.group}
              </p>
              <h2 className="mb-3 text-2xl font-semibold tracking-tight text-stone-900 sm:text-[1.9rem]">
                {section.title}
              </h2>
              <p className="mb-5 text-[15.5px] leading-relaxed text-stone-500">{section.lead}</p>
              <div className="space-y-4 text-[15px] leading-relaxed text-stone-600 [&>p]:m-0 [&_strong]:font-semibold [&_strong]:text-stone-900">
                {section.body}
              </div>
            </section>
          ))}

          {/* Paginação */}
          <nav className="mt-4 grid gap-3 border-t border-stone-200 pt-6 sm:grid-cols-2" aria-label="Navegação entre seções">
            <button
              type="button"
              disabled={!prev}
              onClick={() => prev && goTo(prev.id)}
              className="group flex items-center gap-3 rounded-lg border border-stone-200 px-4 py-3 text-left transition-colors enabled:hover:border-stone-300 enabled:hover:bg-stone-100 disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4 flex-none text-stone-400" aria-hidden />
              <span>
                <span className="block text-[11px] uppercase tracking-wider text-stone-400">Anterior</span>
                <span className="block text-sm font-medium text-stone-800">{prev?.title ?? "—"}</span>
              </span>
            </button>
            <button
              type="button"
              disabled={!next}
              onClick={() => next && goTo(next.id)}
              className="group flex items-center justify-end gap-3 rounded-lg border border-stone-200 px-4 py-3 text-right transition-colors enabled:hover:border-stone-300 enabled:hover:bg-stone-100 disabled:opacity-40"
            >
              <span>
                <span className="block text-[11px] uppercase tracking-wider text-stone-400">Próximo</span>
                <span className="block text-sm font-medium text-stone-800">{next?.title ?? "—"}</span>
              </span>
              <ArrowRight className="h-4 w-4 flex-none text-stone-400" aria-hidden />
            </button>
          </nav>

          <p className="mt-8 text-[12px] leading-relaxed text-stone-400">
            Conteúdo compilado a partir de fontes públicas: Enciclopédia Itaú Cultural, Iphan,
            UNESCO, Oxford Research Encyclopedia of Latin American History e pesquisas de Matthias
            Röhrig Assunção sobre o engolo.
          </p>
        </main>

        {/* TOC */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto">
            <p className="mb-3 text-[12px] font-semibold text-stone-900">Nesta página</p>
            <nav className="flex flex-col gap-1">
              {sections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => goTo(section.id)}
                  className={`text-left text-[12.5px] leading-snug transition-colors ${
                    activeId === section.id
                      ? "font-medium text-amber-700"
                      : "text-stone-400 hover:text-stone-700"
                  }`}
                >
                  {section.title}
                </button>
              ))}
            </nav>
          </div>
        </aside>
      </div>
    </div>
  )
}
