import { mestres } from "@/data/mestres"
import { DEFAULT_LANDING } from "@/lib/site-content"

export type LandingFieldType = "text" | "textarea" | "image"

export interface LandingField {
  id: string
  label: string
  type: LandingFieldType
  max: number
  default: string
  required?: boolean
  /** Imagens usadas com next/image só podem vir do Cloudinary. */
  cloudinaryOnly?: boolean
}

export interface LandingList {
  itemLabel: string
  addLabel: string
  max: number
  fields: LandingField[]
  defaults: LandingValues[]
  /** Campo que gera o slug de cada item novo. */
  slugFrom?: string
}

export interface LandingSectionDef {
  key: LandingSectionKey
  label: string
  fields: LandingField[]
  list?: LandingList
}

export type LandingSectionKey = "hero" | "mestres" | "sobre" | "eventos" | "dias" | "galeria" | "depoimentos" | "passos" | "contato" | "duvidas" | "chamada" | "rodape" | "musicas" | "timeline"

export type LandingValues = Record<string, string>

export type LandingImage = { url: string; publicId?: string }

export interface LandingSectionDTO {
  key: LandingSectionKey
  order: number
  visible: boolean
  content: LandingValues
  items: LandingValues[]
}

export const LANDING_URL_MAX = 2000

const text = (id: string, label: string, value: string, max = 80): LandingField => ({ id, label, type: "text", max, default: value })
const area = (id: string, label: string, value: string, max = 1200): LandingField => ({ id, label, type: "textarea", max, default: value })
const image = (id: string, label: string, value: string): LandingField => ({ id, label, type: "image", max: LANDING_URL_MAX, default: value })

export function mestreImageUrl(value?: string) {
  if (!value) return ""
  return value.startsWith("http") ? value : `https://res.cloudinary.com/${value}`
}

const unsplash = (id: string) => `https://images.unsplash.com/${id}?q=80&w=1200&auto=format&fit=crop`

const TIMELINE = [
  ["2018", "A Gênese", "O início da pesquisa em materiais adaptativos e lentes inteligentes.", "photo-1618005182384-a83a8bd57fbe"],
  ["2020", "Design de Intersecção", "Unindo a estética brutalista com a ergonomia humana.", "photo-1550684848-fac1c5b4e853"],
  ["2023", "Integração Sensorial", "Lançamento do primeiro protótipo com feedback háptico e visual.", "photo-1518081461904-9d8f136351c2"],
  ["2026", "O Futuro da Visão", "Redefinindo como percebemos a luz, a forma e o espaço ao nosso redor.", "photo-1614613535308-eb5fbd3d2c17"],
]

export const LANDING_SECTIONS: LandingSectionDef[] = [
  {
    key: "hero",
    label: "Destaque (hero)",
    fields: [
      text("kicker", "Frase de destaque", DEFAULT_LANDING.heroKicker),
      text("line1", "Linha 1 do título", DEFAULT_LANDING.heroLine1, 30),
      text("line2", "Linha 2 (contorno)", DEFAULT_LANDING.heroLine2, 30),
      text("line3", "Linha 3 do título", DEFAULT_LANDING.heroLine3, 30),
      area("text", "Texto", DEFAULT_LANDING.heroText, 400),
      text("ctaPrimary", "Botão principal", DEFAULT_LANDING.heroCtaPrimary, 40),
      text("ctaSecondary", "Botão secundário", DEFAULT_LANDING.heroCtaSecondary, 40),
      image("image", "Imagem de fundo", DEFAULT_LANDING.heroImage),
    ],
  },
  {
    key: "mestres",
    label: "Mestres",
    fields: [text("detailsLabel", "Texto do cursor no card", "Ver detalhes", 30)],
    list: {
      itemLabel: "Mestre",
      addLabel: "Adicionar mestre",
      max: 30,
      slugFrom: "name",
      fields: [
        { ...text("name", "Nome", "", 60), required: true },
        { ...image("image", "Foto", ""), cloudinaryOnly: true },
        text("cursor", "Texto do cursor (vazio usa o da seção)", "", 30),
      ],
      defaults: mestres.map((m) => ({ name: m.name, slug: m.slug, image: mestreImageUrl(m.image), cursor: "" })),
    },
  },
  {
    key: "sobre",
    label: "Sobre",
    fields: [
      area("headline", "Título (1 linha por frase)", DEFAULT_LANDING.aboutHeadline, 200),
      image("image1", "Imagem 1 (horizontal)", DEFAULT_LANDING.aboutImage),
      image("image2", "Imagem 2 (vertical, com citação)", DEFAULT_LANDING.aboutImage),
      area("quote", "Citação", "A maior força não está no golpe, mas na raiz que o sustenta.", 200),
      text("quoteAuthor", "Autor da citação", "Mestre Coragem", 60),
      area("paragraph1", "Parágrafo 1 (use **negrito**)", DEFAULT_LANDING.aboutText),
      image("image3", "Imagem 3 (panorâmica)", DEFAULT_LANDING.aboutImage),
      area("paragraph2", "Parágrafo 2 (use **negrito**)", "Nas rodas e nos torneios, o Sete Quedas consolidou-se como a maior força esportiva do estado. Com disciplina implacável, a equipe fez história ao conquistar o cobiçado **Heptacampeonato Sergipano de Capoeira** (7 anos consecutivos). Essa hegemonia levou o nome de Nossa Senhora do Socorro a Campeonatos Brasileiros, rendendo medalhas em disputas acirradas em São Paulo, Rio de Janeiro e Brasília."),
      area("paragraph3", "Parágrafo 3 (use **negrito**)", "Mas o legado do Mestre Coragem não se mede apenas em troféus. Através do projeto social **“Gingando para a Vida”**, que acolhe dezenas de jovens da comunidade, a capoeira exige dedicação escolar: a cada três meses os alunos devem apresentar seus boletins. Se as notas caem, o treino é suspenso. Para a família Sete Quedas, o maior salto mortal é aquele que vence a desigualdade pela educação."),
      text("link1Label", "Link 1", "Nossa História", 40),
      text("link2Label", "Link 2", "Eventos & Projetos", 40),
    ],
  },
  { key: "eventos", label: "Próximos eventos", fields: [] },
  { key: "dias", label: "Dias de aula", fields: [] },
  { key: "galeria", label: "Galeria", fields: [] },
  { key: "depoimentos", label: "Depoimentos", fields: [] },
  { key: "passos", label: "Três passos", fields: [] },
  {
    key: "contato",
    label: "Contato",
    fields: [
      text("title", "Título", "Vem jogar", 60),
      area("text", "Texto", "Não importa sua idade, gênero ou condicionamento físico. Na capoeira todos têm seu lugar.", 400),
      text("primaryLabel", "Botão principal", "Fale conosco", 40),
      text("email", "E-mail do botão principal", "contato@capoeira.com", 120),
      ...["Instagram", "Facebook", "YouTube", "TikTok", "WhatsApp"].map((name) =>
        text(name.toLowerCase(), `${name} (link https://, vazio não aparece)`, "", 200),
      ),
    ],
  },
  { key: "duvidas", label: "Dúvidas", fields: [] },
  { key: "chamada", label: "Chamada final", fields: [] },
  {
    key: "rodape",
    label: "Rodapé",
    fields: [text("text", "Texto (o ano é automático)", "Capoeira Angola. Feito com axé.", 160)],
  },
  // Só existem na landing anterior (/inicio-anterior).
  {
    key: "musicas",
    label: "Músicas",
    fields: [
      text("title", "Título", "Explore Algumas Músicas"),
      text("playLabel", "Botão tocar", "Ouvir Tudo", 30),
      text("pauseLabel", "Botão pausar", "Pausar", 30),
      text("exploreLabel", "Botão explorar", "Explore", 30),
    ],
  },
  {
    key: "timeline",
    label: "Linha do tempo",
    fields: [],
    list: {
      itemLabel: "Marco",
      addLabel: "Adicionar linha do tempo",
      max: 30,
      fields: [
        text("year", "Ano", "", 12),
        text("title", "Título", "", 60),
        area("description", "Descrição", "", 300),
        image("image", "Imagem", ""),
      ],
      defaults: TIMELINE.map(([year, title, description, photo]) => ({ year, title, description, image: unsplash(photo) })),
    },
  },
]

export function findLandingSection(key: string) {
  return LANDING_SECTIONS.find((section) => section.key === key)
}

export function defaultValues(section: LandingSectionDef): LandingValues {
  return Object.fromEntries(section.fields.map((field) => [field.id, field.default]))
}

export function defaultSections(): LandingSectionDTO[] {
  return LANDING_SECTIONS.map((section, order) => ({
    key: section.key,
    order,
    visible: true,
    content: defaultValues(section),
    items: section.list?.defaults ?? [],
  }))
}
