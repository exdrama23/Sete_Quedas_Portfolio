"use client"

import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Disc3,
  Eye,
  EyeOff,
  Images,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Moon,
  PanelsTopLeft,
  Pencil,
  Plus,
  Search,
  Send,
  Shield,
  Sun,
  Trash2,
  UserPlus,
  Users,
  X,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { useAuth } from "@/components/providers/AuthProvider"
import { apiFetch, readApiError } from "@/lib/api-client"
import type { PublicUser } from "@/lib/auth/types"
import type { CalendarEventDTO } from "@/lib/event-types"
import { useLocalStorage } from "@/lib/use-local-storage"
import ReadingMorphCard from "@/components/ui/reading-morph-card"
import {
  DEFAULT_EVENTS,
  DEFAULT_GALLERY,
  DEFAULT_LANDING,
  DEFAULT_RSVPS,
  DEFAULT_SONGS,
  SITE_KEYS,
  notifySiteContent,
  type EventItem as EventPost,
  type GalleryItem as GalleryImage,
  type LandingContent,
  type RsvpMap,
  type Song,
} from "@/lib/site-content"

/* ------------------------------------------------------------------ types */

type TabId =
  | "visao"
  | "galeria"
  | "landing"
  | "calendario"
  | "usuarios"
  | "chat"
  | "eventos"
  | "musicas"

type Role = "admin" | "professor" | "aluno"

interface Student {
  id: string
  name: string
  level: string
  belt: string
  joined: string
  status: "ativo" | "inativo"
}

interface CalEvent {
  id: string
  date: string // YYYY-MM-DD
  time: string
  title: string
  type: "aula" | "roda" | "evento" | "ensaio"
}

interface AdminUser {
  id: string
  name: string
  username: string
  password: string
  role: Role
  tabs: TabId[]
  active: boolean
}

interface ChatMessage {
  id: string
  from: "me" | "them"
  text: string
  time: string
}

interface Conversation {
  id: string
  student: string
  avatar: string
  unread: number
  messages: ChatMessage[]
}

/* ----------------------------------------------------------------- config */

const TABS: {
  id: TabId
  label: string
  short: string
  icon: LucideIcon
  desc: string
}[] = [
  { id: "visao", label: "Visão geral", short: "Visão", icon: LayoutDashboard, desc: "Alunos, eventos e atividade do grupo" },
  { id: "galeria", label: "Galeria", short: "Galeria", icon: Images, desc: "Edite as fotos exibidas na galeria" },
  { id: "landing", label: "Landing page", short: "Landing", icon: PanelsTopLeft, desc: "Textos e imagens da página inicial" },
  { id: "calendario", label: "Calendário", short: "Agenda", icon: CalendarDays, desc: "Aulas, rodas e ensaios" },
  { id: "usuarios", label: "Usuários", short: "Usuários", icon: Users, desc: "Contas, cargos e permissões" },
  { id: "chat", label: "Conversas", short: "Chat", icon: MessageSquare, desc: "Fale com os alunos" },
  { id: "eventos", label: "Eventos", short: "Eventos", icon: Megaphone, desc: "Publique eventos com imagem e data" },
  { id: "musicas", label: "Músicas", short: "Músicas", icon: Disc3, desc: "Adicione faixas e confirme os direitos autorais" },
]

const ROLE_LABEL: Record<Role, string> = { admin: "Administrador", professor: "Professor", aluno: "Aluno" }
const LEVELS = ["Iniciante", "Corda Crua", "Corda Verde", "Corda Azul", "Corda Amarela"]
const BELT_COLOR: Record<string, string> = {
  Iniciante: "#7c8a80",
  "Corda Crua": "#c9b28a",
  "Corda Verde": "#4a8c3f",
  "Corda Azul": "#3b82f6",
  "Corda Amarela": "#eab308",
}

const img = (seed: string) => `https://picsum.photos/seed/${seed}/900/700`

/* ------------------------------------------------------------------- seed */

const SEED_USERS: AdminUser[] = [
  { id: "u1", name: "Mestre João", username: "mestre.joao", password: "capoeira123", role: "admin", tabs: TABS.map((t) => t.id), active: true },
  { id: "u2", name: "Contramestra Bia", username: "bia.prof", password: "roda2026", role: "professor", tabs: ["visao", "calendario", "usuarios", "chat", "eventos", "musicas"], active: true },
  { id: "u3", name: "Ana Beatriz", username: "ana.aluna", password: "ginga01", role: "aluno", tabs: ["visao", "galeria", "chat"], active: true },
  { id: "u4", name: "Diego Alves", username: "diego.aluno", password: "berimbau2", role: "aluno", tabs: ["chat"], active: false },
]

const SEED_CONVERSATIONS: Conversation[] = [
  {
    id: "cv1",
    student: "Ana Beatriz",
    avatar: "AB",
    unread: 2,
    messages: [
      { id: "m1", from: "them", text: "Mestre, vou poder ir à roda de sábado?", time: "09:12" },
      { id: "m2", from: "me", text: "Claro, Ana! Leve o berimbau se puder.", time: "09:20" },
      { id: "m3", from: "them", text: "Combinado, obrigada! 🙏", time: "09:21" },
    ],
  },
  {
    id: "cv2",
    student: "Diego Alves",
    avatar: "DA",
    unread: 0,
    messages: [
      { id: "m4", from: "them", text: "Posso repor a aula de quinta?", time: "ontem" },
      { id: "m5", from: "me", text: "Pode sim, na terça às 19h.", time: "ontem" },
    ],
  },
  {
    id: "cv3",
    student: "Carla Souza",
    avatar: "CS",
    unread: 1,
    messages: [{ id: "m6", from: "them", text: "Oi! Sou nova, preciso levar algo no primeiro treino?", time: "08:40" }],
  },
]

/* ---------------------------------------------------------------- helpers */

const uid = () => Math.random().toString(36).slice(2, 9)
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
const parseISO = (s: string) => new Date(`${s}T12:00:00`)
const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"]
const WEEKDAYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"]
const fmtLong = (s: string) => {
  if (!s) return "—"
  const d = parseISO(s)
  return `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`
}

/* -------------------------------------------------------------------- api */

function toStudent(user: PublicUser): Student {
  // O banco ainda não guarda corda/nível: todos aparecem como "Iniciante".
  return {
    id: user.id,
    name: user.name,
    level: "Iniciante",
    belt: BELT_COLOR.Iniciante,
    joined: user.createdAt.slice(0, 10),
    status: user.active ? "ativo" : "inativo",
  }
}

const CAL_TYPES: CalEvent["type"][] = ["aula", "roda", "evento", "ensaio"]

function toCalEvent(dto: CalendarEventDTO): CalEvent {
  const start = new Date(dto.startTime)
  return {
    id: dto.id,
    date: iso(start),
    time: start.toTimeString().slice(0, 5),
    title: dto.title,
    type: CAL_TYPES.find((t) => dto.tags.includes(t)) ?? "aula",
  }
}

/* ------------------------------------------------------------------ styles */

const STYLE = `
.cp-root{
  --cp-bg:#070a08;--cp-panel:#0d120f;--cp-card:#131a15;--cp-card-2:#182119;
  --cp-border:#243029;--cp-text:#e8efe9;--cp-muted:#98a49d;--cp-faint:#6d7972;
  --cp-accent:#3fa367;--cp-accent-soft:color-mix(in srgb,var(--cp-accent) 16%,transparent);
  --cp-amber:#e0a34a;--cp-rose:#e57070;--cp-blue:#6b93f0;
  --cp-shadow:0 1px 2px rgb(0 0 0/.3),0 16px 34px -18px rgb(0 0 0/.8);
  color:var(--cp-text);font-variant-numeric:tabular-nums;
}
.cp-root.cp-light{
  --cp-bg:#eef1ee;--cp-panel:#f6f8f6;--cp-card:#ffffff;--cp-card-2:#f3f6f3;
  --cp-border:#dfe5e0;--cp-text:#13201a;--cp-muted:#5c6a62;--cp-faint:#8b978f;
  --cp-amber:#a5690a;--cp-rose:#c23b3b;--cp-blue:#2f55c9;
  --cp-shadow:0 1px 2px rgb(19 26 21/.04),0 10px 28px -16px rgb(19 26 21/.18);
  color-scheme:light;
}
.cp-root *{box-sizing:border-box}
.cp-panel{background:var(--cp-panel)}
.cp-card{background:var(--cp-card);border:1px solid var(--cp-border);border-radius:20px;box-shadow:var(--cp-shadow)}
.cp-input{height:44px;width:100%;border-radius:12px;border:1px solid var(--cp-border);background:var(--cp-card-2);padding:0 12px;font-size:14px;color:var(--cp-text);outline:none;transition:box-shadow .18s,border-color .18s}
textarea.cp-input{height:auto;padding:10px 12px;line-height:1.5;resize:vertical}
select.cp-input{appearance:none;cursor:pointer}
.cp-input::placeholder{color:var(--cp-faint)}
.cp-input:focus{border-color:var(--cp-accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--cp-accent) 22%,transparent)}
.cp-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:42px;padding:0 16px;border-radius:12px;font-size:14px;font-weight:600;border:1px solid var(--cp-border);background:var(--cp-card-2);color:var(--cp-text);cursor:pointer;transition:transform .15s,background-color .18s,border-color .18s;white-space:nowrap}
.cp-btn:hover{background:color-mix(in srgb,var(--cp-accent) 10%,var(--cp-card-2))}
.cp-btn:active{transform:scale(.98)}
.cp-btn-primary{background:linear-gradient(180deg,var(--cp-accent),color-mix(in srgb,var(--cp-accent) 72%,#000));border-color:transparent;color:#f2f8f4}
.cp-btn-primary:hover{background:linear-gradient(180deg,color-mix(in srgb,var(--cp-accent) 88%,#fff),var(--cp-accent))}
.cp-btn-ghost{background:transparent;border-color:transparent}
.cp-icon-btn{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;border:1px solid var(--cp-border);background:var(--cp-card);color:var(--cp-muted);cursor:pointer;transition:color .18s,background-color .18s}
.cp-icon-btn:hover{color:var(--cp-text);background:var(--cp-card-2)}
.cp-badge{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:600;border:1px solid currentColor}
.cp-scroll{scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--cp-faint) 45%,transparent) transparent}
.cp-focus:focus-visible{outline:none;box-shadow:0 0 0 3px var(--cp-card),0 0 0 5px var(--cp-accent)}
.cp-nav-item{position:relative;display:flex;align-items:center;gap:12px;width:100%;padding:10px 12px;border-radius:12px;font-size:14.5px;font-weight:500;color:var(--cp-muted);background:transparent;border:0;cursor:pointer;text-align:left;transition:color .18s,background-color .18s}
.cp-nav-item:hover{color:var(--cp-text);background:color-mix(in srgb,var(--cp-accent) 8%,transparent)}
.cp-nav-item[data-on="true"]{color:var(--cp-text);background:var(--cp-card)}
.cp-nav-item[data-on="true"] svg{color:var(--cp-accent)}
@media (prefers-reduced-motion:reduce){.cp-root *,.cp-root *::before{transition-duration:.01ms!important;animation:none!important}}
`

/* ------------------------------------------------------------------ atoms */

function StatCard({ label, value, hint, icon: Icon, tone, delay = 0 }: { label: string; value: ReactNode; hint: string; icon: LucideIcon; tone?: "accent" | "amber" | "blue" | "rose"; delay?: number }) {
  const color = tone === "amber" ? "var(--cp-amber)" : tone === "blue" ? "var(--cp-blue)" : tone === "rose" ? "var(--cp-rose)" : "var(--cp-accent)"
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className="cp-card flex flex-col gap-3 p-4 sm:p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[13.5px] font-medium" style={{ color: "var(--cp-muted)" }}>{label}</p>
        <span className="grid size-9 place-items-center rounded-xl" style={{ background: "color-mix(in srgb, var(--cp-accent) 14%, transparent)", color }}>
          <Icon className="size-4.5" strokeWidth={1.9} />
        </span>
      </div>
      <p className="text-[32px] font-semibold leading-none tracking-[-0.04em] sm:text-[38px]">{value}</p>
      <p className="text-[12.5px]" style={{ color: "var(--cp-faint)" }}>{hint}</p>
    </motion.div>
  )
}

function SectionHead({ title, desc, action }: { title: string; desc?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[24px] font-semibold tracking-[-0.03em] sm:text-[30px]">{title}</h1>
        {desc ? <p className="mt-1 text-[14px]" style={{ color: "var(--cp-muted)" }}>{desc}</p> : null}
      </div>
      {action}
    </div>
  )
}

function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="cp-card grid place-items-center px-6 py-14 text-center text-sm" style={{ color: "var(--cp-faint)" }}>
      {children}
    </div>
  )
}

function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <motion.div
      className="fixed inset-0 z-[80] grid place-items-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button type="button" aria-label="Fechar" onClick={onClose} className="absolute inset-0 cursor-default bg-black/55 backdrop-blur-[3px]" />
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.98 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className={cn("cp-card relative max-h-[90vh] w-full overflow-y-auto p-5 sm:p-6", wide ? "max-w-[620px]" : "max-w-[460px]")}
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-[19px] font-semibold tracking-[-0.02em]">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Fechar" className="cp-icon-btn size-9">
            <X className="size-4.5" />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  )
}

function Labeled({ label, children, full }: { label: string; children: ReactNode; full?: boolean }) {
  return (
    <label className={cn("grid gap-1.5 text-[12.5px] font-medium", full && "sm:col-span-2")} style={{ color: "var(--cp-muted)" }}>
      {label}
      {children}
    </label>
  )
}

/* -------------------------------------------------------------- selection */

const ACTION_BTN_STYLE: CSSProperties = {
  justifyContent: "flex-start",
  whiteSpace: "normal",
  height: "auto",
  minHeight: 44,
  paddingTop: 10,
  paddingBottom: 10,
  textAlign: "left",
}

const SELECTED_SURFACE = {
  background: "color-mix(in srgb, var(--cp-accent) 16%, var(--cp-card-2))",
  borderColor: "var(--cp-accent)",
  color: "var(--cp-text)",
} as const

function SelectButton({ selected, onClick, label }: { selected: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      className="cp-btn cp-focus w-full"
      aria-pressed={selected}
      onClick={onClick}
      style={{ minHeight: 44, ...(selected ? SELECTED_SURFACE : null) }}
    >
      {selected ? (
        <>
          <Check className="size-4" aria-hidden="true" /> Selecionado
        </>
      ) : (
        "Selecionar"
      )}
      <span className="sr-only">: {label}</span>
    </button>
  )
}

/* ------------------------------------------------------------------ charts */

function LevelChart({ students }: { students: Student[] }) {
  const data = LEVELS.map((lvl) => ({ lvl, n: students.filter((s) => s.level === lvl && s.status === "ativo").length }))
  const max = Math.max(1, ...data.map((d) => d.n))
  return (
    <div className="cp-card flex flex-col p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-[16px] font-semibold">Alunos por nível</h2>
        <span className="cp-badge" style={{ color: "var(--cp-accent)" }}>{students.filter((s) => s.status === "ativo").length} ativos</span>
      </div>
      <div className="mt-5 flex min-h-[150px] flex-1 items-stretch gap-2 sm:gap-3">
        {data.map((d, i) => (
          <div key={d.lvl} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
            <span className="text-[12px] font-semibold">{d.n}</span>
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${Math.max(6, (d.n / max) * 100)}%` }}
              transition={{ duration: 0.7, delay: 0.15 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
              className="w-full rounded-t-lg"
              style={{ background: BELT_COLOR[d.lvl], minHeight: 5 }}
            />
            <span className="w-full truncate text-center text-[10.5px]" style={{ color: "var(--cp-faint)" }}>{d.lvl.replace("Corda ", "")}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------- views */

function OverviewView({ students, posts, rsvps, conversations, onGo }: { students: Student[]; posts: EventPost[]; rsvps: RsvpMap; conversations: Conversation[]; onGo: (t: TabId) => void }) {
  const ativos = students.filter((s) => s.status === "ativo").length
  const unread = conversations.reduce((n, c) => n + c.unread, 0)
  const published = posts.filter((p) => p.published).length
  const totalSignups = Object.values(rsvps).reduce((n, list) => n + list.length, 0)
  const eventsWithSignups = Object.values(rsvps).filter((list) => list.length > 0).length
  const recent = [
    { id: "r1", text: "Nova foto adicionada à galeria", who: "Mestre João", when: "há 2 h" },
    { id: "r2", text: "Evento “Roda de Angola” publicado", who: "Contramestra Bia", when: "há 5 h" },
    { id: "r3", text: "3 alunos concluíram a aula de iniciação", who: "Sistema", when: "ontem" },
    { id: "r4", text: "Novo usuário criado: Carla Souza", who: "Mestre João", when: "ontem" },
  ]
  return (
    <>
      <SectionHead
        title="Visão geral"
        desc="Tudo o que acontece no grupo, em um só lugar."
      />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Total de alunos" value={students.length} hint={`${ativos} ativos este mês`} icon={Users} delay={0} />
        <StatCard label="Inscrições em eventos" value={totalSignups} hint={`em ${eventsWithSignups} evento${eventsWithSignups === 1 ? "" : "s"}`} icon={CalendarDays} tone="amber" delay={0.06} />
        <StatCard label="Eventos publicados" value={published} hint={`${posts.length} no total`} icon={Megaphone} tone="blue" delay={0.12} />
        <StatCard label="Mensagens não lidas" value={unread} hint="em conversas com alunos" icon={MessageSquare} tone="rose" delay={0.18} />
      </div>

      <div className="mt-3 grid gap-3 sm:mt-4 sm:gap-4 xl:grid-cols-[1.6fr_1fr]">
        <LevelChart students={students} />

        <div className="cp-card flex flex-col p-4 sm:p-5">
          <h2 className="text-[16px] font-semibold">Ações rápidas</h2>
          <div className="mt-3 grid gap-2">
            {[
              { t: "galeria" as TabId, label: "Editar galeria", icon: Images },
              { t: "calendario" as TabId, label: "Gerenciar calendário", icon: CalendarDays },
              { t: "usuarios" as TabId, label: "Criar usuário", icon: UserPlus },
              { t: "landing" as TabId, label: "Editar landing page", icon: PanelsTopLeft },
              { t: "musicas" as TabId, label: "Gerenciar músicas", icon: Disc3 },
            ].map((a) => (
              <button key={a.t} type="button" onClick={() => onGo(a.t)} className="cp-nav-item" style={{ background: "var(--cp-card-2)", border: "1px solid var(--cp-border)" }}>
                <a.icon className="size-4.5" />
                <span className="flex-1">{a.label}</span>
                <ArrowUpRight className="size-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 cp-card p-4 sm:mt-4 sm:p-5">
        <h2 className="text-[16px] font-semibold">Atividade recente</h2>
        <ul className="mt-3 grid gap-1">
          {recent.map((r) => (
            <li key={r.id} className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-[13.5px]" style={{ borderBottom: "1px solid var(--cp-border)" }}>
              <span className="grid size-8 flex-none place-items-center rounded-full" style={{ background: "color-mix(in srgb, var(--cp-accent) 16%, transparent)", color: "var(--cp-accent)" }}>
                <Check className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{r.text}</span>
                <span className="block text-[11.5px]" style={{ color: "var(--cp-faint)" }}>{r.who}</span>
              </span>
              <span className="flex-none text-[11.5px]" style={{ color: "var(--cp-faint)" }}>{r.when}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

function GalleryView({ images, selectedId, onSelect }: { images: GalleryImage[]; selectedId: string | null; onSelect: (id: string) => void }) {
  return (
    <>
      <SectionHead
        title="Galeria"
        desc="Selecione uma foto para editar, ocultar ou remover pelas ações ao lado."
      />
      {images.length === 0 ? <Empty>Nenhuma imagem. Adicione a primeira.</Empty> : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
          {images.map((image, i) => {
            const isSel = selectedId === image.id
            return (
              <motion.figure
                key={image.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.04 }}
                aria-current={isSel ? "true" : undefined}
                className="cp-card group relative overflow-hidden"
                style={isSel ? { boxShadow: "0 0 0 2px var(--cp-accent)" } : undefined}
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={image.src} alt={image.alt} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <span className="absolute left-3 top-3 cp-badge bg-black/40 text-white backdrop-blur" style={{ color: "#fff" }}>{image.category}</span>
                  {!image.visible && <span className="absolute right-3 top-3 cp-badge bg-black/50 text-white" style={{ color: "#fff" }}><EyeOff className="size-3" aria-hidden="true" /> Oculta</span>}
                  {isSel && <span className="absolute right-3 bottom-3 cp-badge" style={{ color: "var(--cp-accent)", background: "var(--cp-card)" }}><Check className="size-3" aria-hidden="true" /> Selecionada</span>}
                  <figcaption className="absolute inset-x-0 bottom-0 p-3 text-white">
                    <p className="text-[14px] font-semibold">{image.alt}</p>
                  </figcaption>
                </div>
                <div className="p-2.5">
                  <SelectButton selected={isSel} onClick={() => onSelect(image.id)} label={`imagem “${image.alt}”`} />
                </div>
              </motion.figure>
            )
          })}
        </div>
      )}
    </>
  )
}

function LandingView({ content, setContent }: { content: LandingContent; setContent: React.Dispatch<React.SetStateAction<LandingContent>> }) {
  const set = <K extends keyof LandingContent>(k: K, v: LandingContent[K]) => setContent((c) => ({ ...c, [k]: v }))
  return (
    <>
      <SectionHead
        title="Landing page"
        desc="Edite os textos e imagens da página inicial. Use “Salvar alterações” no painel de ações."
      />
      <div className="grid gap-3 sm:gap-4 xl:grid-cols-[1.4fr_1fr]">
        <div className="cp-card grid gap-3 p-4 sm:grid-cols-2 sm:gap-4 sm:p-5">
          <Labeled label="Frase de destaque (hero)" full><input className="cp-input" value={content.heroKicker} onChange={(e) => set("heroKicker", e.target.value)} /></Labeled>
          <Labeled label="Linha 1 do título"><input className="cp-input" value={content.heroLine1} onChange={(e) => set("heroLine1", e.target.value)} /></Labeled>
          <Labeled label="Linha 2 (contorno)"><input className="cp-input" value={content.heroLine2} onChange={(e) => set("heroLine2", e.target.value)} /></Labeled>
          <Labeled label="Linha 3 do título" full><input className="cp-input" value={content.heroLine3} onChange={(e) => set("heroLine3", e.target.value)} /></Labeled>
          <Labeled label="Texto do hero" full><textarea className="cp-input" rows={2} value={content.heroText} onChange={(e) => set("heroText", e.target.value)} /></Labeled>
          <Labeled label="Botão principal"><input className="cp-input" value={content.heroCtaPrimary} onChange={(e) => set("heroCtaPrimary", e.target.value)} /></Labeled>
          <Labeled label="Botão secundário"><input className="cp-input" value={content.heroCtaSecondary} onChange={(e) => set("heroCtaSecondary", e.target.value)} /></Labeled>
          <Labeled label="URL da imagem do hero" full><input className="cp-input" value={content.heroImage} onChange={(e) => set("heroImage", e.target.value)} /></Labeled>
          <Labeled label="Título da seção sobre (1 linha por frase)" full><textarea className="cp-input" rows={3} value={content.aboutHeadline} onChange={(e) => set("aboutHeadline", e.target.value)} /></Labeled>
          <Labeled label="Texto da seção sobre" full><textarea className="cp-input" rows={4} value={content.aboutText} onChange={(e) => set("aboutText", e.target.value)} /></Labeled>
          <Labeled label="URL da imagem da seção sobre" full><input className="cp-input" value={content.aboutImage} onChange={(e) => set("aboutImage", e.target.value)} /></Labeled>
        </div>
        <div className="cp-card overflow-hidden">
          <p className="px-4 pt-4 text-[12.5px] font-semibold uppercase tracking-wide" style={{ color: "var(--cp-faint)" }}>Prévia</p>
          <div className="p-4">
            <div className="relative overflow-hidden rounded-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={content.heroImage} alt="" className="aspect-video w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-center p-4 text-white">
                <p className="text-[9px] uppercase tracking-[0.2em] text-amber-400">{content.heroKicker}</p>
                <p className="mt-1 text-[16px] font-bold leading-[0.95]">{content.heroLine1}</p>
                <p className="text-[16px] font-bold leading-[0.95] text-transparent [-webkit-text-stroke:1px_#fafaf9]">{content.heroLine2}</p>
                <p className="text-[16px] font-bold leading-[0.95]">{content.heroLine3}</p>
                <p className="mt-1.5 line-clamp-2 text-[10px] text-white/75">{content.heroText}</p>
                <div className="mt-2 flex gap-1.5">
                  <span className="rounded-full bg-amber-600 px-2 py-0.5 text-[9px] font-semibold">{content.heroCtaPrimary}</span>
                  <span className="rounded-full border border-white/40 px-2 py-0.5 text-[9px] font-semibold">{content.heroCtaSecondary}</span>
                </div>
              </div>
            </div>
            <div className="mt-3 flex gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={content.aboutImage} alt="" className="size-20 flex-none rounded-lg object-cover" />
              <div className="min-w-0">
                <p className="text-[13.5px] font-semibold leading-tight">{content.aboutHeadline.split("\n")[0] || "Título"}</p>
                <p className="mt-1 line-clamp-3 text-[12px]" style={{ color: "var(--cp-muted)" }}>{content.aboutText}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

function CalendarView({ events, month, setMonth, selected, setSelected, selectedId, onSelect }: { events: CalEvent[]; month: Date; setMonth: (d: Date) => void; selected: string; setSelected: (s: string) => void; selectedId: string | null; onSelect: (id: string) => void }) {
  const year = month.getFullYear()
  const m = month.getMonth()
  const first = new Date(year, m, 1)
  const lead = first.getDay()
  const dim = new Date(year, m + 1, 0).getDate()
  const total = Math.ceil((lead + dim) / 7) * 7
  const cells = Array.from({ length: total }, (_, i) => new Date(year, m, 1 - lead + i, 12))
  const byDay = useMemo(() => {
    const map: Record<string, CalEvent[]> = {}
    for (const e of events) (map[e.date] ??= []).push(e)
    for (const l of Object.values(map)) l.sort((a, b) => a.time.localeCompare(b.time))
    return map
  }, [events])
  const dayEvents = byDay[selected] ?? []
  const step = (n: number) => setMonth(new Date(year, m + n, 1, 12))
  const todayIso = iso(new Date())

  return (
    <>
      <SectionHead
        title="Calendário"
        desc="Organize aulas, rodas e ensaios do grupo."
      />
      <div className="grid gap-3 sm:gap-4 xl:grid-cols-[1.5fr_1fr]">
        <div className="cp-card p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[18px] font-semibold">{MONTHS[m]} {year}</h2>
            <div className="flex gap-1.5">
              <button type="button" className="cp-icon-btn size-9" aria-label="Mês anterior" onClick={() => step(-1)}><ChevronLeft className="size-4.5" /></button>
              <button type="button" className="cp-icon-btn size-9" aria-label="Próximo mês" onClick={() => step(1)}><ChevronRight className="size-4.5" /></button>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-7 gap-1 sm:gap-1.5">
            {WEEKDAYS.map((d) => (
              <span key={d} className="pb-1 text-center text-[10.5px] font-semibold uppercase tracking-wide" style={{ color: "var(--cp-faint)" }}>{d}</span>
            ))}
            {cells.map((d) => {
              const k = iso(d)
              const out = d.getMonth() !== m
              const on = k === selected
              const isToday = k === todayIso
              const list = byDay[k] ?? []
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSelected(k)}
                  className="relative flex min-h-[46px] flex-col items-center gap-1 rounded-lg p-1 text-left transition-colors sm:min-h-[74px] sm:items-start sm:p-1.5"
                  style={{
                    background: on ? "color-mix(in srgb, var(--cp-accent) 14%, var(--cp-card-2))" : "var(--cp-card-2)",
                    border: on ? "1.5px solid var(--cp-accent)" : "1px solid var(--cp-border)",
                    opacity: out ? 0.45 : 1,
                  }}
                  aria-pressed={on}
                >
                  <span className={cn("grid size-6 place-items-center rounded-full text-[12px] font-semibold")} style={isToday ? { background: "var(--cp-accent)", color: "#f2f8f4" } : undefined}>{d.getDate()}</span>
                  <span className="flex flex-wrap gap-0.5">
                    {list.slice(0, 3).map((e) => <span key={e.id} className="size-1.5 rounded-full" style={{ background: e.type === "roda" ? "var(--cp-amber)" : e.type === "ensaio" ? "var(--cp-blue)" : e.type === "evento" ? "var(--cp-rose)" : "var(--cp-accent)" }} />)}
                  </span>
                  <span className="hidden w-full truncate text-[10px] font-medium sm:block" style={{ color: "var(--cp-muted)" }}>{list[0]?.title ?? ""}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="cp-card flex flex-col p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold">{fmtLong(selected)}</h2>
          </div>
          <div className="mt-3 grid gap-2">
            {dayEvents.length === 0 ? <p className="py-8 text-center text-[13px]" style={{ color: "var(--cp-faint)" }}>Nenhum evento neste dia.</p> : dayEvents.map((e) => {
              const isSel = selectedId === e.id
              return (
                <div key={e.id} className="flex flex-col gap-2 rounded-xl p-2.5" style={{ background: "var(--cp-card-2)", border: isSel ? "1.5px solid var(--cp-accent)" : "1px solid var(--cp-border)" }} aria-current={isSel ? "true" : undefined}>
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 flex-none place-items-center rounded-lg text-[12px] font-semibold" style={{ background: "color-mix(in srgb, var(--cp-accent) 14%, transparent)", color: "var(--cp-accent)" }}>{e.time}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-medium">{e.title}</p>
                      <p className="text-[11.5px]" style={{ color: "var(--cp-faint)" }}>{e.type}</p>
                    </div>
                  </div>
                  <SelectButton selected={isSel} onClick={() => onSelect(e.id)} label={`evento “${e.title}”`} />
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </>
  )
}

function UsersView({ users, selectedId, onSelect }: { users: AdminUser[]; selectedId: string | null; onSelect: (id: string) => void }) {
  const [reveal, setReveal] = useState<Record<string, boolean>>({})
  return (
    <>
      <SectionHead
        title="Usuários"
        desc="Selecione uma conta para gerenciar permissões, status e remoção pelas ações ao lado."
      />
      {users.length === 0 ? <Empty>Nenhum usuário cadastrado.</Empty> : (
        <>
          {/* desktop table */}
          <div className="cp-card hidden overflow-hidden md:block">
            <table className="w-full text-left text-[13.5px]">
              <thead>
                <tr style={{ color: "var(--cp-faint)" }} className="text-[11.5px] uppercase tracking-wide">
                  <th className="px-4 py-3 font-semibold">Usuário</th>
                  <th className="px-4 py-3 font-semibold">Cargo</th>
                  <th className="px-4 py-3 font-semibold">Senha</th>
                  <th className="px-4 py-3 font-semibold">Abas liberadas</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Seleção</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSel = selectedId === u.id
                  return (
                    <tr key={u.id} aria-current={isSel ? "true" : undefined} style={{ borderTop: "1px solid var(--cp-border)", background: isSel ? "color-mix(in srgb, var(--cp-accent) 8%, transparent)" : undefined }}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="grid size-9 place-items-center rounded-full text-[12px] font-bold" style={{ background: "color-mix(in srgb, var(--cp-accent) 18%, transparent)", color: "var(--cp-accent)" }}>{u.name.slice(0, 2).toUpperCase()}</span>
                          <div><p className="font-medium">{u.name}</p><p className="text-[11.5px]" style={{ color: "var(--cp-faint)" }}>@{u.username}</p></div>
                        </div>
                      </td>
                      <td className="px-4 py-3"><span className="cp-badge" style={{ color: u.role === "admin" ? "var(--cp-amber)" : u.role === "professor" ? "var(--cp-blue)" : "var(--cp-accent)" }}>{u.role === "admin" ? <Shield className="size-3" aria-hidden="true" /> : <Lock className="size-3" aria-hidden="true" />}{ROLE_LABEL[u.role]}</span></td>
                      <td className="px-4 py-3">
                        <button type="button" className="inline-flex items-center gap-2 text-[12.5px]" style={{ color: "var(--cp-muted)" }} onClick={() => setReveal((r) => ({ ...r, [u.id]: !r[u.id] }))} aria-label={reveal[u.id] ? `Ocultar senha de ${u.name}` : `Mostrar senha de ${u.name}`}>
                          {reveal[u.id] ? u.password : "••••••••"} {reveal[u.id] ? <EyeOff className="size-3.5" aria-hidden="true" /> : <Eye className="size-3.5" aria-hidden="true" />}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-[12px]" style={{ color: "var(--cp-muted)" }}>{u.tabs.length} de {TABS.length}</td>
                      <td className="px-4 py-3">
                        <span className="cp-badge" style={{ color: u.active ? "var(--cp-accent)" : "var(--cp-faint)" }}>{u.active ? "Ativo" : "Inativo"}</span>
                      </td>
                      <td className="px-4 py-3 align-middle">
                        <div className="flex justify-end">
                          <SelectButton selected={isSel} onClick={() => onSelect(u.id)} label={`usuário ${u.name}`} />
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* mobile cards */}
          <div className="grid gap-3 md:hidden">
            {users.map((u) => {
              const isSel = selectedId === u.id
              return (
                <div key={u.id} className="cp-card p-4" aria-current={isSel ? "true" : undefined} style={isSel ? { boxShadow: "0 0 0 2px var(--cp-accent)" } : undefined}>
                  <div className="flex items-start gap-3">
                    <span className="grid size-10 flex-none place-items-center rounded-full text-[12px] font-bold" style={{ background: "color-mix(in srgb, var(--cp-accent) 18%, transparent)", color: "var(--cp-accent)" }}>{u.name.slice(0, 2).toUpperCase()}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{u.name}</p>
                      <p className="text-[11.5px]" style={{ color: "var(--cp-faint)" }}>@{u.username} · {ROLE_LABEL[u.role]}</p>
                    </div>
                    <span className="cp-badge" style={{ color: u.active ? "var(--cp-accent)" : "var(--cp-faint)" }}>{u.active ? "Ativo" : "Inativo"}</span>
                  </div>
                  <div className="mt-3 text-[12px]" style={{ color: "var(--cp-muted)" }}>
                    <p className="mb-2">{u.tabs.length} de {TABS.length} abas</p>
                    <SelectButton selected={isSel} onClick={() => onSelect(u.id)} label={`usuário ${u.name}`} />
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </>
  )
}

function ChatView({ conversations, setConversations }: { conversations: Conversation[]; setConversations: React.Dispatch<React.SetStateAction<Conversation[]>> }) {
  const [activeId, setActiveId] = useState<string | null>(conversations[0]?.id ?? null)
  const [text, setText] = useState("")
  const active = conversations.find((c) => c.id === activeId) ?? null

  const open = (id: string) => {
    setActiveId(id)
    setConversations((l) => l.map((c) => (c.id === id ? { ...c, unread: 0 } : c)))
  }
  const send = () => {
    if (!active || !text.trim()) return
    const msg: ChatMessage = { id: uid(), from: "me", text: text.trim(), time: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) }
    setConversations((l) => l.map((c) => (c.id === active.id ? { ...c, messages: [...c.messages, msg] } : c)))
    setText("")
  }

  return (
    <>
      <SectionHead title="Conversas" desc="Converse com os alunos do grupo." />
      <div className="grid gap-3 lg:grid-cols-[320px_1fr]">
        <div className={cn("cp-card overflow-hidden", active ? "hidden lg:block" : "")}>
          <div className="p-3" style={{ borderBottom: "1px solid var(--cp-border)" }}>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2" style={{ color: "var(--cp-faint)" }} />
              <input className="cp-input pl-9" placeholder="Buscar aluno" />
            </div>
          </div>
          <ul className="max-h-[520px] overflow-y-auto cp-scroll">
            {conversations.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => open(c.id)} className="flex w-full items-center gap-3 px-3 py-3 text-left transition-colors hover:bg-[var(--cp-card-2)]" style={{ borderBottom: "1px solid var(--cp-border)", background: c.id === activeId ? "var(--cp-card-2)" : undefined }}>
                  <span className="relative grid size-10 flex-none place-items-center rounded-full text-[12px] font-bold" style={{ background: "color-mix(in srgb, var(--cp-accent) 18%, transparent)", color: "var(--cp-accent)" }}>
                    {c.avatar}
                    {c.unread > 0 && <span className="absolute -right-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-[var(--cp-rose)] text-[9px] font-bold text-white">{c.unread}</span>}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-medium">{c.student}</span>
                    <span className="block truncate text-[11.5px]" style={{ color: "var(--cp-faint)" }}>{c.messages[c.messages.length - 1]?.text ?? "Sem mensagens"}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className={cn("cp-card flex min-h-[520px] flex-col overflow-hidden", !active && "hidden lg:flex")}>
          {active ? (
            <>
              <div className="flex items-center gap-3 p-3" style={{ borderBottom: "1px solid var(--cp-border)" }}>
                <button type="button" className="cp-icon-btn size-9 lg:hidden" aria-label="Voltar" onClick={() => setActiveId(null)}><ChevronLeft className="size-4.5" /></button>
                <span className="grid size-9 place-items-center rounded-full text-[12px] font-bold" style={{ background: "color-mix(in srgb, var(--cp-accent) 18%, transparent)", color: "var(--cp-accent)" }}>{active.avatar}</span>
                <div><p className="text-[14px] font-semibold">{active.student}</p><p className="text-[11.5px]" style={{ color: "var(--cp-accent)" }}>online</p></div>
              </div>
              <div className="flex-1 space-y-2 overflow-y-auto p-3 cp-scroll" style={{ maxHeight: 420 }}>
                {active.messages.map((m) => (
                  <div key={m.id} className={cn("flex", m.from === "me" ? "justify-end" : "justify-start")}>
                    <div className={cn("max-w-[80%] rounded-2xl px-3.5 py-2 text-[13px]")} style={m.from === "me" ? { background: "var(--cp-accent)", color: "#f2f8f4", borderBottomRightRadius: 4 } : { background: "var(--cp-card-2)", border: "1px solid var(--cp-border)", borderBottomLeftRadius: 4 }}>
                      <p>{m.text}</p>
                      <p className="mt-1 text-right text-[10px]" style={{ color: m.from === "me" ? "rgba(242,248,244,.7)" : "var(--cp-faint)" }}>{m.time}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 p-3" style={{ borderTop: "1px solid var(--cp-border)" }}>
                <input className="cp-input" placeholder="Escreva uma mensagem..." value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} />
                <button type="button" className="cp-btn cp-btn-primary px-3.5" aria-label="Enviar" onClick={send}><Send className="size-4" /></button>
              </div>
            </>
          ) : <div className="grid flex-1 place-items-center text-[13px]" style={{ color: "var(--cp-faint)" }}>Selecione uma conversa.</div>}
        </div>
      </div>
    </>
  )
}

function EventsView({ posts, rsvps, selectedId, onSelect }: {
  posts: EventPost[]
  rsvps: RsvpMap
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  return (
    <>
      <SectionHead
        title="Eventos"
        desc="Selecione um evento para editar, publicar ou remover pelas ações ao lado."
      />
      {posts.length === 0 ? <Empty>Nenhum evento publicado.</Empty> : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {posts.map((p, i) => {
            const count = rsvps[p.id]?.length ?? 0
            const isSel = selectedId === p.id
            return (
              <motion.article key={p.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: i * 0.04 }} className="flex flex-col" aria-current={isSel ? "true" : undefined} style={isSel ? { borderRadius: 24, boxShadow: "0 0 0 2px var(--cp-accent)" } : undefined}>
                {isSel && (
                  <span className="mb-1 inline-flex items-center gap-1 self-start text-[11.5px] font-semibold" style={{ color: "var(--cp-accent)" }}>
                    <Check className="size-3.5" aria-hidden="true" /> Selecionado
                  </span>
                )}
                <ReadingMorphCard
                  title={p.title}
                  author={`${fmtLong(p.date)} · ${p.time || "—"} · ${(p.location || "Local a definir").split("·")[0].trim()}`}
                  synopsis={p.description}
                  stats={[
                    { value: String(count), label: "Inscritos" },
                    { value: p.capacity ? String(Math.max(p.capacity - count, 0)) : "∞", label: "Vagas" },
                    { value: p.published ? "Publicado" : "Rascunho", label: "Status" },
                    { value: p.date ? `${p.date.slice(8, 10)}/${p.date.slice(5, 7)}` : "—", label: "Data", restOnly: true },
                  ]}
                  scenes={[{ src: p.image, alt: p.title }]}
                  resumeLabel={isSel ? "Selecionado" : "Selecionar"}
                  onResume={() => onSelect(p.id)}
                  width="100%"
                  height="460px"
                />
              </motion.article>
            )
          })}
        </div>
      )}
    </>
  )
}

/* ------------------------------------------------------------------- views */

function SongsView({ songs, selectedId, onSelect }: {
  songs: Song[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  const publicadas = songs.filter((s) => s.published && s.rights).length
  const semDireitos = songs.filter((s) => !s.rights).length
  return (
    <>
      <SectionHead
        title="Músicas"
        desc="Selecione uma faixa para editar, publicar ou remover pelas ações ao lado."
      />

      <div className="mb-3 grid grid-cols-2 gap-3 sm:mb-4 sm:gap-4 xl:grid-cols-3">
        <StatCard label="Publicadas no site" value={publicadas} hint={`${songs.length} no acervo`} icon={Disc3} tone="amber" delay={0} />
        <StatCard label="Rascunhos" value={songs.filter((s) => !s.published).length} hint="ainda não exibidas" icon={EyeOff} delay={0.05} />
        <StatCard label="Sem direitos confirmados" value={semDireitos} hint="bloqueadas no site" icon={Lock} tone="rose" delay={0.1} />
      </div>

      <div className="mb-3 flex items-start gap-2 rounded-xl p-3 text-[12px] sm:mb-4" style={{ background: "color-mix(in srgb, var(--cp-amber) 12%, transparent)", border: "1px solid color-mix(in srgb, var(--cp-amber) 32%, transparent)", color: "var(--cp-muted)" }}>
        <Shield className="mt-0.5 size-4 flex-none" style={{ color: "var(--cp-amber)" }} />
        <p>
          Só entram na página pública as músicas <b style={{ color: "var(--cp-text)" }}>publicadas</b> e com <b style={{ color: "var(--cp-text)" }}>direitos autorais confirmados</b>.
          Ao marcar a confirmação, você declara ter autorização para exibir a faixa.
        </p>
      </div>

      {songs.length === 0 ? <Empty>Nenhuma música cadastrada. Adicione a primeira.</Empty> : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
          {songs.map((song, i) => {
            const isSel = selectedId === song.id
            return (
            <motion.article
              key={song.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.04 }}
              className="cp-card flex flex-col overflow-hidden"
              aria-current={isSel ? "true" : undefined}
              style={isSel ? { boxShadow: "0 0 0 2px var(--cp-accent)" } : undefined}
            >
              <div className="relative flex items-center gap-3 p-3" style={{ background: "var(--cp-card-2)" }}>
                <span className="relative size-16 flex-none overflow-hidden rounded-full ring-1 ring-black/20">
                  {song.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={song.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  ) : (
                    <span className="grid h-full w-full place-items-center" style={{ background: "color-mix(in srgb, var(--cp-accent) 16%, transparent)", color: "var(--cp-accent)" }}><Disc3 className="size-6" /></span>
                  )}
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="grid size-7 place-items-center rounded-full bg-black/50 text-white" style={{ padding: 3 }}><span className="size-2 rounded-full bg-white/80" /></span>
                  </span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold">{song.title}</p>
                  <p className="truncate text-[12px]" style={{ color: "var(--cp-muted)" }}>{song.artist}</p>
                  <p className="truncate text-[11px]" style={{ color: "var(--cp-faint)" }}>{[song.style, song.year].filter(Boolean).join(" · ")}</p>
                </div>
              </div>

              {song.description && <p className="line-clamp-2 px-3 pt-2.5 text-[12px]" style={{ color: "var(--cp-muted)" }}>{song.description}</p>}

              <div className="flex flex-wrap items-center gap-1.5 px-3 pt-2.5">
                <span className="cp-badge" style={{ color: song.rights ? "var(--cp-accent)" : "var(--cp-rose)" }}>
                  {song.rights ? <><Check className="size-3" /> Direitos ok</> : <><Lock className="size-3" /> Sem direitos</>}
                </span>
                <span className="cp-badge" style={{ color: song.published ? "var(--cp-blue)" : "var(--cp-amber)" }}>{song.published ? "Publicada" : "Rascunho"}</span>
                {song.audio ? (
                  <audio controls preload="none" src={song.audio} className="mt-1 h-9 w-full" style={{ colorScheme: "normal" }} />
                ) : (
                  <span className="text-[11px]" style={{ color: "var(--cp-faint)" }}>Sem áudio</span>
                )}
              </div>

              <div className="mt-auto p-2.5">
                <SelectButton selected={isSel} onClick={() => onSelect(song.id)} label={`música “${song.title}”`} />
              </div>
            </motion.article>
            )
          })}
        </div>
      )}
    </>
  )
}

/* ------------------------------------------------------------------ forms */

function SongForm({ initial, onSave, onCancel }: { initial?: Song; onSave: (v: Omit<Song, "id">) => void; onCancel: () => void }) {
  const [title, setTitle] = useState(initial?.title ?? "")
  const [artist, setArtist] = useState(initial?.artist ?? "Sete Quedas")
  const [year, setYear] = useState(initial?.year ?? String(new Date().getFullYear()))
  const [style, setStyle] = useState(initial?.style ?? "Angola")
  const [image, setImage] = useState(initial?.image ?? img(`musica-${uid()}`))
  const [audio, setAudio] = useState(initial?.audio ?? "")
  const [description, setDescription] = useState(initial?.description ?? "")
  const [published, setPublished] = useState(initial?.published ?? true)
  const [rights, setRights] = useState(initial?.rights ?? false)
  return (
    <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); if (title.trim()) onSave({ title: title.trim(), artist: artist.trim(), year, style: style.trim(), image: image.trim(), audio: audio.trim(), description: description.trim(), published, rights }) }}>
      <Labeled label="Título" full><input className="cp-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Paranauê" required /></Labeled>
      <Labeled label="Artista / grupo"><input className="cp-input" value={artist} onChange={(e) => setArtist(e.target.value)} /></Labeled>
      <Labeled label="Ano"><input className="cp-input" value={year} onChange={(e) => setYear(e.target.value)} placeholder="2026" /></Labeled>
      <Labeled label="Estilo"><input className="cp-input" value={style} onChange={(e) => setStyle(e.target.value)} placeholder="Angola, Corrido, Regional..." /></Labeled>
      <Labeled label="Status"><select className="cp-input" value={published ? "1" : "0"} onChange={(e) => setPublished(e.target.value === "1")}><option value="1">Publicada</option><option value="0">Rascunho</option></select></Labeled>
      <Labeled label="URL da capa / disco" full><input className="cp-input" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..." /></Labeled>
      <Labeled label="URL do áudio (mp3)" full><input className="cp-input" value={audio} onChange={(e) => setAudio(e.target.value)} placeholder="https://.../faixa.mp3" /></Labeled>
      <Labeled label="Descrição" full><textarea className="cp-input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} /></Labeled>
      <label className="flex items-start gap-2 rounded-xl p-3 text-[12.5px] sm:col-span-2" style={{ background: "var(--cp-card-2)", border: "1px solid var(--cp-border)", color: "var(--cp-muted)" }}>
        <input type="checkbox" checked={rights} onChange={(e) => setRights(e.target.checked)} className="mt-0.5 size-4 flex-none accent-[var(--cp-accent)]" />
        <span>Confirmo que possuo os <b style={{ color: "var(--cp-text)" }}>direitos autorais</b> ou autorização para exibir esta música no site.</span>
      </label>
      <div className="mt-1 flex justify-end gap-2 sm:col-span-2">
        <button type="button" className="cp-btn" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="cp-btn cp-btn-primary"><Check className="size-4" /> Salvar música</button>
      </div>
    </form>
  )
}

function GalleryForm({ initial, onSave, onCancel }: { initial?: GalleryImage; onSave: (v: Omit<GalleryImage, "id">) => void; onCancel: () => void }) {
  const [src, setSrc] = useState(initial?.src ?? img(`nova-${uid()}`))
  const [alt, setAlt] = useState(initial?.alt ?? "")
  const [category, setCategory] = useState(initial?.category ?? "Rodas")
  const [visible, setVisible] = useState(initial?.visible ?? true)
  return (
    <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); if (alt.trim() && src.trim()) onSave({ src: src.trim(), alt: alt.trim(), category, visible }) }}>
      <Labeled label="URL da imagem" full><input className="cp-input" value={src} onChange={(e) => setSrc(e.target.value)} required /></Labeled>
      <Labeled label="Descrição / alt"><input className="cp-input" value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Roda na praça" required /></Labeled>
      <Labeled label="Categoria"><input className="cp-input" value={category} onChange={(e) => setCategory(e.target.value)} /></Labeled>
      <label className="flex items-center gap-2 text-[13px] sm:col-span-2" style={{ color: "var(--cp-muted)" }}>
        <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="size-4 accent-[var(--cp-accent)]" /> Visível na galeria do site
      </label>
      <div className="mt-1 flex justify-end gap-2 sm:col-span-2">
        <button type="button" className="cp-btn" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="cp-btn cp-btn-primary"><Check className="size-4" /> Salvar</button>
      </div>
    </form>
  )
}

function EventForm({ initial, onSave, onCancel }: { initial?: EventPost; onSave: (v: Omit<EventPost, "id">) => void; onCancel: () => void }) {
  const [title, setTitle] = useState(initial?.title ?? "")
  const [date, setDate] = useState(initial?.date || iso(new Date()))
  const [time, setTime] = useState(initial?.time ?? "19:00")
  const [location, setLocation] = useState(initial?.location ?? "Sede do Grupo · Marcos Freire II")
  const [capacity, setCapacity] = useState(String(initial?.capacity ?? 60))
  const [image, setImage] = useState(initial?.image ?? img(`evento-${uid()}`))
  const [description, setDescription] = useState(initial?.description ?? "")
  const [published, setPublished] = useState(initial?.published ?? true)
  const cap = Number(capacity)
  return (
    <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); if (title.trim()) onSave({ title: title.trim(), date, time, location: location.trim(), capacity: Number.isFinite(cap) && cap > 0 ? cap : undefined, image: image.trim(), description: description.trim(), published }) }}>
      <Labeled label="Título" full><input className="cp-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Roda de Angola" required /></Labeled>
      <Labeled label="Data"><input type="date" className="cp-input" value={date} onChange={(e) => setDate(e.target.value)} required /></Labeled>
      <Labeled label="Horário"><input type="time" className="cp-input" value={time} onChange={(e) => setTime(e.target.value)} /></Labeled>
      <Labeled label="Local" full><input className="cp-input" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Praça Central · Socorro" /></Labeled>
      <Labeled label="Vagas"><input type="number" min={0} className="cp-input" value={capacity} onChange={(e) => setCapacity(e.target.value)} /></Labeled>
      <Labeled label="Status"><select className="cp-input" value={published ? "1" : "0"} onChange={(e) => setPublished(e.target.value === "1")}><option value="1">Publicado</option><option value="0">Rascunho</option></select></Labeled>
      <Labeled label="URL da imagem" full><input className="cp-input" value={image} onChange={(e) => setImage(e.target.value)} /></Labeled>
      <Labeled label="Descrição" full><textarea className="cp-input" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} /></Labeled>
      <div className="mt-1 flex justify-end gap-2 sm:col-span-2">
        <button type="button" className="cp-btn" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="cp-btn cp-btn-primary"><Check className="size-4" /> Salvar evento</button>
      </div>
    </form>
  )
}

function RsvpList({ post, list, onRemove }: { post: EventPost; list: { id: string; name: string; at: string }[]; onRemove: (id: string) => void }) {
  const sorted = [...list].sort((a, b) => a.name.localeCompare(b.name))
  const cap = post.capacity ?? 0
  return (
    <div className="grid gap-3">
      <div className="flex items-center gap-3 rounded-xl p-3" style={{ background: "var(--cp-card-2)", border: "1px solid var(--cp-border)" }}>
        <span className="grid size-11 flex-none place-items-center rounded-xl text-[18px] font-semibold" style={{ background: "color-mix(in srgb, var(--cp-accent) 16%, transparent)", color: "var(--cp-accent)" }}>{list.length}</span>
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-semibold">{list.length} inscrito{list.length === 1 ? "" : "s"}</p>
          <p className="text-[11.5px]" style={{ color: "var(--cp-faint)" }}>{cap > 0 ? `${Math.max(cap - list.length, 0)} de ${cap} vagas restantes` : "Sem limite de vagas"}</p>
        </div>
        <span className="cp-badge" style={{ color: post.published ? "var(--cp-accent)" : "var(--cp-amber)" }}>{post.published ? "Publicado" : "Rascunho"}</span>
      </div>

      {sorted.length === 0 ? (
        <p className="py-8 text-center text-[13px]" style={{ color: "var(--cp-faint)" }}>Ninguém se inscreveu ainda.</p>
      ) : (
        <ul className="max-h-[320px] overflow-y-auto cp-scroll" style={{ border: "1px solid var(--cp-border)", borderRadius: 12 }}>
          {sorted.map((a) => (
            <li key={a.id} className="flex items-center gap-3 px-3 py-2.5 text-[13px]" style={{ borderBottom: "1px solid var(--cp-border)" }}>
              <span className="grid size-8 flex-none place-items-center rounded-full text-[11px] font-bold" style={{ background: "color-mix(in srgb, var(--cp-accent) 16%, transparent)", color: "var(--cp-accent)" }}>{a.name.slice(0, 2).toUpperCase()}</span>
              <span className="min-w-0 flex-1 truncate font-medium">{a.name}</span>
              <span className="flex-none text-[11px]" style={{ color: "var(--cp-faint)" }}>{a.at ? new Date(a.at).toLocaleDateString("pt-BR") : ""}</span>
              <button type="button" className="cp-icon-btn size-8" aria-label={`Remover ${a.name}`} onClick={() => onRemove(a.id)}><Trash2 className="size-3.5" /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function CalEventForm({ date, onSave, onCancel }: { date: string; onSave: (v: Omit<CalEvent, "id">) => void; onCancel: () => void }) {
  const [title, setTitle] = useState("")
  const [time, setTime] = useState("19:00")
  const [type, setType] = useState<CalEvent["type"]>("aula")
  return (
    <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); if (title.trim()) onSave({ date, time, title: title.trim(), type }) }}>
      <Labeled label="Título" full><input className="cp-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Aula de iniciação" required /></Labeled>
      <Labeled label="Data"><input type="date" className="cp-input" value={date} readOnly /></Labeled>
      <Labeled label="Horário"><input type="time" className="cp-input" value={time} onChange={(e) => setTime(e.target.value)} /></Labeled>
      <Labeled label="Tipo" full><select className="cp-input" value={type} onChange={(e) => setType(e.target.value as CalEvent["type"])}><option value="aula">Aula</option><option value="roda">Roda</option><option value="ensaio">Ensaio</option><option value="evento">Evento</option></select></Labeled>
      <div className="mt-1 flex justify-end gap-2 sm:col-span-2">
        <button type="button" className="cp-btn" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="cp-btn cp-btn-primary"><Check className="size-4" /> Adicionar</button>
      </div>
    </form>
  )
}

function UserForm({ onSave, onCancel }: { onSave: (v: Omit<AdminUser, "id">) => void; onCancel: () => void }) {
  const [name, setName] = useState("")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<Role>("aluno")
  const [tabs, setTabs] = useState<TabId[]>(["visao", "chat"])
  const toggle = (id: TabId) => setTabs((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]))
  return (
    <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); if (name.trim() && username.trim() && password.trim()) onSave({ name: name.trim(), username: username.trim().toLowerCase(), password, role, tabs, active: true }) }}>
      <Labeled label="Nome completo" full><input className="cp-input" value={name} onChange={(e) => setName(e.target.value)} required /></Labeled>
      <Labeled label="Usuário"><input className="cp-input" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="ana.aluna" required /></Labeled>
      <Labeled label="Senha"><input className="cp-input" type="text" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required /></Labeled>
      <Labeled label="Cargo" full><select className="cp-input" value={role} onChange={(e) => setRole(e.target.value as Role)}><option value="aluno">Aluno</option><option value="professor">Professor</option><option value="admin">Administrador</option></select></Labeled>
      <div className="sm:col-span-2">
        <p className="mb-2 text-[12.5px] font-medium" style={{ color: "var(--cp-muted)" }}>Abas que pode usar</p>
        <div className="grid grid-cols-2 gap-1.5">
          {TABS.map((t) => (
            <label key={t.id} className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[12.5px]" style={{ background: "var(--cp-card-2)", border: "1px solid var(--cp-border)" }}>
              <input type="checkbox" checked={tabs.includes(t.id)} onChange={() => toggle(t.id)} className="size-4 accent-[var(--cp-accent)]" />
              <t.icon className="size-3.5" /> {t.short}
            </label>
          ))}
        </div>
      </div>
      <div className="mt-1 flex justify-end gap-2 sm:col-span-2">
        <button type="button" className="cp-btn" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="cp-btn cp-btn-primary"><UserPlus className="size-4" /> Criar usuário</button>
      </div>
    </form>
  )
}

function PermsForm({ user, onSave, onCancel }: { user: AdminUser; onSave: (tabs: TabId[]) => void; onCancel: () => void }) {
  const [tabs, setTabs] = useState<TabId[]>(user.tabs)
  const toggle = (id: TabId) => setTabs((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]))
  return (
    <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); onSave(tabs) }}>
      <p className="text-[13px]" style={{ color: "var(--cp-muted)" }}>Defina quais abas <b style={{ color: "var(--cp-text)" }}>{user.name}</b> pode acessar.</p>
      <div className="grid gap-1.5">
        {TABS.map((t) => (
          <label key={t.id} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px]" style={{ background: "var(--cp-card-2)", border: "1px solid var(--cp-border)" }}>
            <input type="checkbox" checked={tabs.includes(t.id)} onChange={() => toggle(t.id)} className="size-4 accent-[var(--cp-accent)]" />
            <t.icon className="size-4" />
            <span className="flex-1"><span className="block font-medium">{t.label}</span><span className="block text-[11px]" style={{ color: "var(--cp-faint)" }}>{t.desc}</span></span>
          </label>
        ))}
      </div>
      <div className="mt-1 flex justify-end gap-2">
        <button type="button" className="cp-btn" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="cp-btn cp-btn-primary"><Check className="size-4" /> Salvar permissões</button>
      </div>
    </form>
  )
}

/* ---------------------------------------------------------------- actions */

interface ActionsPanelProps {
  tab: TabId
  idPrefix?: string
  selectedImage?: GalleryImage
  selectedPost?: EventPost
  selectedSong?: Song
  selectedUser?: AdminUser
  selectedCalEvent?: CalEvent
  selectedPostSignups: number
  onPublishEvent: () => void
  onAddImage: () => void
  onSaveLanding: () => void
  onAddCalEvent: () => void
  onAddUser: () => void
  onAddEvent: () => void
  onAddSong: () => void
  onEditImage: (item: GalleryImage) => void
  onToggleImageVisible: (id: string) => void
  onRemoveImage: (id: string) => void
  onEditPost: (item: EventPost) => void
  onTogglePostPublished: (id: string) => void
  onViewRsvps: (post: EventPost) => void
  onRemovePost: (post: EventPost) => void
  onEditSong: (item: Song) => void
  onToggleSongPublished: (id: string) => void
  onRemoveSong: (id: string) => void
  onEditPerms: (user: AdminUser) => void
  onToggleUserActive: (id: string) => void
  onRemoveUser: (id: string) => void
  onRemoveCalEvent: (id: string) => void
}

function ActionsPanel(props: ActionsPanelProps) {
  const { tab, idPrefix = "", selectedPostSignups } = props
  const p = idPrefix
  const hasItemTab = tab === "galeria" || tab === "calendario" || tab === "usuarios" || tab === "eventos" || tab === "musicas"

  const pageAction = (() => {
    switch (tab) {
      case "visao":
        return <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={props.onPublishEvent}><Megaphone className="size-4" aria-hidden="true" /> Publicar evento</button>
      case "galeria":
        return <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={props.onAddImage}><Plus className="size-4" aria-hidden="true" /> Adicionar imagem</button>
      case "landing":
        return <button type="button" className="cp-btn cp-btn-primary cp-focus" style={ACTION_BTN_STYLE} onClick={props.onSaveLanding}><Check className="size-4" aria-hidden="true" /> Salvar alterações</button>
      case "calendario":
        return <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={props.onAddCalEvent}><Plus className="size-4" aria-hidden="true" /> Novo evento no dia</button>
      case "usuarios":
        return <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={props.onAddUser}><UserPlus className="size-4" aria-hidden="true" /> Novo usuário</button>
      case "eventos":
        return <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={props.onAddEvent}><Plus className="size-4" aria-hidden="true" /> Novo evento</button>
      case "musicas":
        return <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={props.onAddSong}><Plus className="size-4" aria-hidden="true" /> Nova música</button>
      case "chat":
        return <p className="text-[12.5px]" style={{ color: "var(--cp-faint)" }}>Nenhuma ação de página nesta seção.</p>
    }
  })()

  if (!hasItemTab) {
    return (
      <ActionsContent p={p} pageAction={pageAction}>
        <p className="text-[12.5px]" style={{ color: "var(--cp-faint)" }}>Esta seção não possui ações por item.</p>
      </ActionsContent>
    )
  }

  const dangerStyle: CSSProperties = { ...ACTION_BTN_STYLE, color: "var(--cp-rose)", borderColor: "color-mix(in srgb, var(--cp-rose) 40%, transparent)" }

  let itemAction: ReactNode
  if (tab === "galeria" && props.selectedImage) {
    const image = props.selectedImage
    itemAction = (
      <>
        <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={() => props.onEditImage(image)}><Pencil className="size-4" aria-hidden="true" /> Editar imagem</button>
        <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={() => props.onToggleImageVisible(image.id)}>
          {image.visible ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />} {image.visible ? "Ocultar da galeria" : "Exibir na galeria"}
        </button>
        <button type="button" className="cp-btn cp-focus" style={dangerStyle} aria-describedby={`${p}acoes-danger`} onClick={() => props.onRemoveImage(image.id)}><Trash2 className="size-4" aria-hidden="true" /> Remover imagem “{image.alt}”</button>
      </>
    )
  } else if (tab === "eventos" && props.selectedPost) {
    const post = props.selectedPost
    itemAction = (
      <>
        <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={() => props.onEditPost(post)}><Pencil className="size-4" aria-hidden="true" /> Editar evento</button>
        <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={() => props.onTogglePostPublished(post.id)}>
          {post.published ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />} {post.published ? "Despublicar evento" : "Publicar evento"}
        </button>
        <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={() => props.onViewRsvps(post)}><Users className="size-4" aria-hidden="true" /> Ver inscritos ({selectedPostSignups})</button>
        <button type="button" className="cp-btn cp-focus" style={dangerStyle} aria-describedby={`${p}acoes-danger`} onClick={() => props.onRemovePost(post)}><Trash2 className="size-4" aria-hidden="true" /> Remover evento “{post.title}”</button>
      </>
    )
  } else if (tab === "musicas" && props.selectedSong) {
    const song = props.selectedSong
    itemAction = (
      <>
        <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={() => props.onEditSong(song)}><Pencil className="size-4" aria-hidden="true" /> Editar música</button>
        <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={() => props.onToggleSongPublished(song.id)}>
          {song.published ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />} {song.published ? "Despublicar música" : "Publicar música"}
        </button>
        <button type="button" className="cp-btn cp-focus" style={dangerStyle} aria-describedby={`${p}acoes-danger`} onClick={() => props.onRemoveSong(song.id)}><Trash2 className="size-4" aria-hidden="true" /> Remover música “{song.title}”</button>
      </>
    )
  } else if (tab === "usuarios" && props.selectedUser) {
    const user = props.selectedUser
    itemAction = (
      <>
        <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={() => props.onEditPerms(user)}><Shield className="size-4" aria-hidden="true" /> Permissões</button>
        <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={() => props.onToggleUserActive(user.id)}>
          {user.active ? <EyeOff className="size-4" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />} {user.active ? "Desativar usuário" : "Ativar usuário"}
        </button>
        <button type="button" className="cp-btn cp-focus" style={dangerStyle} aria-describedby={`${p}acoes-danger`} onClick={() => props.onRemoveUser(user.id)}><Trash2 className="size-4" aria-hidden="true" /> Remover usuário “{user.name}”</button>
      </>
    )
  } else if (tab === "calendario" && props.selectedCalEvent) {
    const event = props.selectedCalEvent
    itemAction = (
      <button type="button" className="cp-btn cp-focus" style={dangerStyle} aria-describedby={`${p}acoes-danger`} onClick={() => props.onRemoveCalEvent(event.id)}><Trash2 className="size-4" aria-hidden="true" /> Remover evento “{event.title}”</button>
    )
  } else {
    itemAction = <p id={`${p}acoes-hint`} className="text-[12.5px]" style={{ color: "var(--cp-faint)" }}>Selecione um item para ver as ações.</p>
  }

  const showDangerHint = Boolean(
    (tab === "galeria" && props.selectedImage) ||
    (tab === "eventos" && props.selectedPost) ||
    (tab === "musicas" && props.selectedSong) ||
    (tab === "usuarios" && props.selectedUser) ||
    (tab === "calendario" && props.selectedCalEvent),
  )

  return (
    <ActionsContent
      p={p}
      pageAction={pageAction}
      itemAction={
        <>
          {itemAction}
          {showDangerHint && <p id={`${p}acoes-danger`} className="text-[11px]" style={{ color: "var(--cp-faint)" }}>A remoção é permanente e não pode ser desfeita.</p>}
        </>
      }
    />
  )
}

function ActionsContent({ p, pageAction, itemAction, children }: { p: string; pageAction: ReactNode; itemAction?: ReactNode; children?: ReactNode }) {
  return (
    <>
      <h2 id={`${p}acoes-title`} className="px-1 text-[16px] font-semibold tracking-[-0.02em]">Ações</h2>
      <section aria-labelledby={`${p}acoes-page-title`} className="mt-3 grid gap-2">
        <h3 id={`${p}acoes-page-title`} className="px-1 text-[11px] font-semibold uppercase tracking-wide" style={{ color: "var(--cp-faint)" }}>Ações da página</h3>
        {pageAction}
      </section>
      <section aria-labelledby={`${p}acoes-item-title`} className="mt-4 grid gap-2">
        <h3 id={`${p}acoes-item-title`} className="px-1 text-[11px] font-semibold uppercase tracking-wide" style={{ color: "var(--cp-faint)" }}>Item selecionado</h3>
        {itemAction ?? children}
      </section>
    </>
  )
}

/* ------------------------------------------------------------------- shell */

type DialogState =
  | null
  | { type: "gallery"; item?: GalleryImage }
  | { type: "event"; item?: EventPost }
  | { type: "rsvps"; post: EventPost }
  | { type: "song"; item?: Song }
  | { type: "cal"; date: string }
  | { type: "user" }
  | { type: "perms"; user: AdminUser }

export default function CapoeiraDashboard() {
  const [dark, setDark] = useLocalStorage("cp-dashboard-dark", true)
  const [tab, setTab] = useState<TabId>("visao")
  const [mobileNav, setMobileNav] = useState(false)
  const [mobileActions, setMobileActions] = useState(false)
  const [selection, setSelection] = useState<{ tab: TabId; id: string } | null>(null)
  const [dialog, setDialog] = useState<DialogState>(null)
  const [toast, setToast] = useState<{ id: string; msg: string } | null>(null)

  const { logout } = useAuth()
  const [students, setStudents] = useState<Student[]>([])
  const [images, setImages] = useLocalStorage<GalleryImage[]>(SITE_KEYS.gallery, DEFAULT_GALLERY)
  const [landing, setLanding] = useLocalStorage<LandingContent>(SITE_KEYS.landing, DEFAULT_LANDING)
  const [calEvents, setCalEvents] = useState<CalEvent[]>([])
  const [users, setUsers] = useLocalStorage<AdminUser[]>("cp-users", SEED_USERS)
  const [conversations, setConversations] = useLocalStorage<Conversation[]>("cp-conversations", SEED_CONVERSATIONS)
  const [posts, setPosts] = useLocalStorage<EventPost[]>(SITE_KEYS.events, DEFAULT_EVENTS)
  const [rsvps, setRsvps] = useLocalStorage<RsvpMap>(SITE_KEYS.rsvps, DEFAULT_RSVPS)
  const [songs, setSongs] = useLocalStorage<Song[]>(SITE_KEYS.songs, DEFAULT_SONGS)

  const [month, setMonth] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1, 12)
  })
  const [selectedDay, setSelectedDay] = useState(() => iso(new Date()))

  // Sincroniza as páginas públicas do site (mesma aba/rotas) quando o conteúdo muda.
  useEffect(() => {
    notifySiteContent()
  }, [images, landing, posts, rsvps, songs])

  const say = (msg: string) => {
    setToast({ id: uid(), msg })
    window.setTimeout(() => setToast((t) => (t && t.msg === msg ? null : t)), 2600)
  }

  // Alunos e agenda vêm do backend.
  useEffect(() => {
    let active = true
    const load = async <T,>(url: string): Promise<T> => {
      const response = await apiFetch(url)
      if (!response.ok) throw new Error(await readApiError(response))
      return (await response.json()) as T
    }
    Promise.all([
      load<{ students: PublicUser[] }>("/api/professor/alunos"),
      load<{ events: CalendarEventDTO[] }>("/api/eventos"),
    ])
      .then(([a, b]) => {
        if (!active) return
        setStudents(a.students.map(toStudent))
        setCalEvents(b.events.map(toCalEvent))
      })
      .catch((e: Error) => {
        if (active) setToast({ id: uid(), msg: e.message })
      })
    return () => {
      active = false
    }
  }, [])

  const addCalEvent = async (v: Omit<CalEvent, "id">) => {
    const start = new Date(`${v.date}T${v.time || "19:00"}:00`)
    const response = await apiFetch("/api/eventos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: v.title,
        startTime: start.toISOString(),
        endTime: new Date(start.getTime() + 60 * 60 * 1000).toISOString(),
        color: "green",
        category: "Livre",
        tags: [v.type],
      }),
    })
    if (!response.ok) return say(await readApiError(response))
    const data = (await response.json()) as { event: CalendarEventDTO }
    setCalEvents((l) => [...l, toCalEvent(data.event)])
    say("Evento adicionado ao calendário")
  }

  const removeCalEvent = async (id: string) => {
    const response = await apiFetch(`/api/eventos/${id}`, { method: "DELETE" })
    if (!response.ok) return say(await readApiError(response))
    setCalEvents((l) => l.filter((e) => e.id !== id))
    say("Evento removido")
    clearSelection()
  }

  const go = (t: TabId) => {
    setTab(t)
    setMobileNav(false)
    setMobileActions(false)
    setSelection(null)
  }

  const unread = conversations.reduce((n, c) => n + c.unread, 0)

  const currentTab = TABS.find((t) => t.id === tab) ?? TABS[0]

  // Fecha o painel de ações mobile com Escape.
  useEffect(() => {
    if (!mobileActions) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileActions(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [mobileActions])

  const clearSelection = () => setSelection(null)
  const select = (id: string) => setSelection({ tab, id })

  const selectedId = selection && selection.tab === tab ? selection.id : null
  const selectedImage = tab === "galeria" && selectedId ? images.find((i) => i.id === selectedId) : undefined
  const selectedPost = tab === "eventos" && selectedId ? posts.find((p) => p.id === selectedId) : undefined
  const selectedSong = tab === "musicas" && selectedId ? songs.find((s) => s.id === selectedId) : undefined
  const selectedUser = tab === "usuarios" && selectedId ? users.find((u) => u.id === selectedId) : undefined
  const selectedCalEvent = tab === "calendario" && selectedId ? calEvents.find((e) => e.id === selectedId) : undefined
  const selectedPostSignups = selectedPost ? rsvps[selectedPost.id]?.length ?? 0 : 0

  const statusMessage = (() => {
    if (!selectedId) return "Nenhum item selecionado"
    switch (tab) {
      case "galeria": return selectedImage ? `Imagem “${selectedImage.alt}” selecionada` : "Nenhum item selecionado"
      case "eventos": return selectedPost ? `Evento “${selectedPost.title}” selecionado` : "Nenhum item selecionado"
      case "musicas": return selectedSong ? `Música “${selectedSong.title}” selecionada` : "Nenhum item selecionado"
      case "usuarios": return selectedUser ? `Usuário “${selectedUser.name}” selecionado` : "Nenhum item selecionado"
      case "calendario": return selectedCalEvent ? `Evento “${selectedCalEvent.title}” selecionado` : "Nenhum item selecionado"
      default: return "Nenhum item selecionado"
    }
  })()

  const removePost = (post: EventPost) => {
    setPosts((l) => l.filter((x) => x.id !== post.id))
    setRsvps((l) => {
      const next = { ...l }
      delete next[post.id]
      return next
    })
    clearSelection()
  }

  const actionsPanel = (idPrefix?: string) => (
    <ActionsPanel
      tab={tab}
      idPrefix={idPrefix}
      selectedImage={selectedImage}
      selectedPost={selectedPost}
      selectedSong={selectedSong}
      selectedUser={selectedUser}
      selectedCalEvent={selectedCalEvent}
      selectedPostSignups={selectedPostSignups}
      onPublishEvent={() => go("eventos")}
      onAddImage={() => setDialog({ type: "gallery" })}
      onSaveLanding={() => say("Landing page atualizada")}
      onAddCalEvent={() => setDialog({ type: "cal", date: selectedDay })}
      onAddUser={() => setDialog({ type: "user" })}
      onAddEvent={() => setDialog({ type: "event" })}
      onAddSong={() => setDialog({ type: "song" })}
      onEditImage={(item) => setDialog({ type: "gallery", item })}
      onToggleImageVisible={(id) => setImages((l) => l.map((x) => (x.id === id ? { ...x, visible: !x.visible } : x)))}
      onRemoveImage={(id) => { setImages((l) => l.filter((x) => x.id !== id)); clearSelection() }}
      onEditPost={(item) => setDialog({ type: "event", item })}
      onTogglePostPublished={(id) => setPosts((l) => l.map((x) => (x.id === id ? { ...x, published: !x.published } : x)))}
      onViewRsvps={(post) => setDialog({ type: "rsvps", post })}
      onRemovePost={removePost}
      onEditSong={(item) => setDialog({ type: "song", item })}
      onToggleSongPublished={(id) => setSongs((l) => l.map((x) => (x.id === id ? { ...x, published: !x.published } : x)))}
      onRemoveSong={(id) => { setSongs((l) => l.filter((x) => x.id !== id)); clearSelection() }}
      onEditPerms={(user) => setDialog({ type: "perms", user })}
      onToggleUserActive={(id) => setUsers((l) => l.map((x) => (x.id === id ? { ...x, active: !x.active } : x)))}
      onRemoveUser={(id) => { setUsers((l) => l.filter((x) => x.id !== id)); clearSelection() }}
      onRemoveCalEvent={(id) => void removeCalEvent(id)}
    />
  )

  return (
    <div className={cn("cp-root min-h-svh w-full", !dark && "cp-light")} style={{ background: "var(--cp-bg)" }}>
      <style>{STYLE}</style>

      <a
        href="#acoes"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-[var(--cp-accent)] focus:px-3 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-white"
      >
        Pular para o painel de ações
      </a>

      <p role="status" aria-live="polite" className="sr-only">{statusMessage}</p>

      <div className="mx-auto flex w-full max-w-[1400px] gap-3 p-3 sm:gap-4 sm:p-4">
        {/* sidebar desktop */}
        <aside className="cp-panel sticky top-4 hidden h-[calc(100svh-2rem)] w-[248px] flex-none flex-col rounded-[22px] p-3 lg:flex" aria-label="Navegação principal">
          <Brand />
          <nav className="mt-5 grid gap-1 overflow-y-auto cp-scroll">
            {TABS.map((t) => (
              <button key={t.id} type="button" data-on={tab === t.id} onClick={() => go(t.id)} className="cp-nav-item cp-focus">
                <t.icon className="size-4.5" strokeWidth={1.8} />
                <span className="flex-1">{t.label}</span>
                {t.id === "chat" && unread > 0 && <span className="grid min-w-5 place-items-center rounded-full bg-[var(--cp-rose)] px-1.5 py-0.5 text-[10px] font-bold text-white">{unread}</span>}
              </button>
            ))}
          </nav>
          <div className="mt-auto rounded-2xl p-3" style={{ background: "var(--cp-card-2)", border: "1px solid var(--cp-border)" }}>
            <div className="flex items-center gap-2.5">
              <span className="grid size-10 place-items-center rounded-full text-[12px] font-bold" style={{ background: "color-mix(in srgb, var(--cp-accent) 20%, transparent)", color: "var(--cp-accent)" }}>MJ</span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold">Mestre João</p>
                <p className="truncate text-[11px]" style={{ color: "var(--cp-faint)" }}>Administrador</p>
              </div>
            </div>
            <button type="button" className="cp-nav-item mt-2 !py-2 text-[12.5px]" onClick={() => void logout()}>
              <LogOut className="size-4" /> Sair
            </button>
          </div>
        </aside>

        {/* main column */}
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:gap-4">
          {/* topbar */}
          <header className="cp-panel flex items-center gap-2 rounded-[18px] p-2 sm:gap-3 sm:p-3">
            <button type="button" className="cp-icon-btn lg:hidden" aria-label="Abrir menu" onClick={() => setMobileNav(true)}><Menu className="size-5" /></button>
            <button type="button" className="cp-btn cp-focus flex-none px-3 xl:hidden" style={{ height: 40 }} aria-label="Abrir painel de ações" aria-controls="acoes-mobile" aria-expanded={mobileActions} onClick={() => setMobileActions(true)}>
              <PanelsTopLeft className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Ações</span>
            </button>
            <div className="hidden min-w-0 sm:block">
              <p className="truncate text-[15px] font-semibold leading-tight">{currentTab.label}</p>
              <p className="truncate text-[11.5px]" style={{ color: "var(--cp-faint)" }}>{currentTab.desc}</p>
            </div>
            <div className="relative ml-auto w-full max-w-[220px] sm:max-w-[320px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2" style={{ color: "var(--cp-faint)" }} />
              <input className="cp-input h-10 pl-9" placeholder="Buscar..." aria-label="Buscar" />
            </div>
            <button type="button" className="cp-icon-btn size-10 flex-none" aria-label="Alternar tema" onClick={() => setDark((d) => !d)}>
              {dark ? <Sun className="size-4.5" /> : <Moon className="size-4.5" />}
            </button>
            <button type="button" className="cp-icon-btn relative hidden size-10 flex-none sm:grid" aria-label="Notificações" onClick={() => go("chat")}>
              <Bell className="size-4.5" />
              {unread > 0 && <span className="absolute right-2 top-2 size-2 rounded-full bg-[var(--cp-rose)]" />}
            </button>
            <span className="grid size-10 flex-none place-items-center rounded-full text-[12px] font-bold" style={{ background: "color-mix(in srgb, var(--cp-accent) 20%, transparent)", color: "var(--cp-accent)" }}>MJ</span>
          </header>

          {/* content */}
          <main className="min-w-0 flex-1">
            <AnimatePresence mode="wait">
              <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
                {tab === "visao" && <OverviewView students={students} posts={posts} rsvps={rsvps} conversations={conversations} onGo={go} />}
                {tab === "galeria" && <GalleryView images={images} selectedId={selectedId} onSelect={select} />}
                {tab === "landing" && <LandingView content={landing} setContent={setLanding} />}
                {tab === "calendario" && <CalendarView events={calEvents} month={month} setMonth={setMonth} selected={selectedDay} setSelected={setSelectedDay} selectedId={selectedId} onSelect={select} />}
                {tab === "usuarios" && <UsersView users={users} selectedId={selectedId} onSelect={select} />}
                {tab === "chat" && <ChatView conversations={conversations} setConversations={setConversations} />}
                {tab === "eventos" && <EventsView posts={posts} rsvps={rsvps} selectedId={selectedId} onSelect={select} />}
                {tab === "musicas" && <SongsView songs={songs} selectedId={selectedId} onSelect={select} />}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        {/* painel de ações desktop */}
        <aside
          id="acoes"
          aria-labelledby="acoes-title"
          className="cp-panel sticky top-4 hidden h-[calc(100svh-2rem)] w-[280px] flex-none flex-col overflow-y-auto rounded-[22px] p-3 cp-scroll xl:flex"
        >
          {actionsPanel()}
        </aside>
      </div>

      {/* painel de ações mobile */}
      <AnimatePresence>
        {mobileActions && (
          <>
            <motion.button type="button" aria-label="Fechar painel de ações" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileActions(false)} className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-[2px] xl:hidden" />
            <motion.aside
              id="acoes-mobile"
              aria-labelledby="m-acoes-title"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.35 }}
              className="cp-panel fixed inset-x-0 bottom-0 z-[71] flex max-h-[82svh] flex-col rounded-t-[22px] p-4 xl:hidden"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: "var(--cp-faint)" }}>Painel de ações</span>
                <button type="button" autoFocus className="cp-icon-btn size-9" aria-label="Fechar painel de ações" onClick={() => setMobileActions(false)}><X className="size-4.5" aria-hidden="true" /></button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto cp-scroll">
                {actionsPanel("m-")}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* mobile drawer */}
      <AnimatePresence>
        {mobileNav && (
          <>
            <motion.button type="button" aria-label="Fechar menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileNav(false)} className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-[2px] lg:hidden" />
            <motion.aside initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={{ type: "spring", bounce: 0, duration: 0.4 }} className="cp-panel fixed inset-y-0 left-0 z-[61] flex w-[280px] flex-col rounded-r-2xl p-3 lg:hidden" aria-label="Menu">
              <div className="flex items-center justify-between">
                <Brand />
                <button type="button" className="cp-icon-btn size-9" aria-label="Fechar menu" onClick={() => setMobileNav(false)}><X className="size-4.5" /></button>
              </div>
              <nav className="mt-4 grid gap-1 overflow-y-auto cp-scroll">
                {TABS.map((t) => (
                  <button key={t.id} type="button" data-on={tab === t.id} onClick={() => go(t.id)} className="cp-nav-item cp-focus">
                    <t.icon className="size-4.5" strokeWidth={1.8} />
                    <span className="flex-1">{t.label}</span>
                    {t.id === "chat" && unread > 0 && <span className="grid min-w-5 place-items-center rounded-full bg-[var(--cp-rose)] px-1.5 py-0.5 text-[10px] font-bold text-white">{unread}</span>}
                  </button>
                ))}
              </nav>
              <div className="mt-auto rounded-2xl p-3" style={{ background: "var(--cp-card-2)", border: "1px solid var(--cp-border)" }}>
                <div className="flex items-center gap-2.5">
                  <span className="grid size-10 place-items-center rounded-full text-[12px] font-bold" style={{ background: "color-mix(in srgb, var(--cp-accent) 20%, transparent)", color: "var(--cp-accent)" }}>MJ</span>
                  <div className="min-w-0"><p className="truncate text-[13px] font-semibold">Mestre João</p><p className="truncate text-[11px]" style={{ color: "var(--cp-faint)" }}>Administrador</p></div>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* dialogs */}
      <AnimatePresence>
        {dialog?.type === "gallery" && (
          <Modal title={dialog.item ? "Editar imagem" : "Nova imagem"} onClose={() => setDialog(null)} wide>
            <GalleryForm
              initial={dialog.item}
              onCancel={() => setDialog(null)}
              onSave={(v) => {
                if (dialog.item) setImages((l) => l.map((x) => (x.id === dialog.item!.id ? { ...x, ...v } : x)))
                else setImages((l) => [...l, { id: uid(), ...v }])
                setDialog(null)
                say("Galeria atualizada")
              }}
            />
          </Modal>
        )}
        {dialog?.type === "event" && (
          <Modal title={dialog.item ? "Editar evento" : "Novo evento"} onClose={() => setDialog(null)} wide>
            <EventForm
              initial={dialog.item}
              onCancel={() => setDialog(null)}
              onSave={(v) => {
                if (dialog.item) setPosts((l) => l.map((x) => (x.id === dialog.item!.id ? { ...x, ...v } : x)))
                else setPosts((l) => [{ id: uid(), ...v }, ...l])
                setDialog(null)
                say("Evento salvo")
              }}
            />
          </Modal>
        )}
        {dialog?.type === "song" && (
          <Modal title={dialog.item ? "Editar música" : "Nova música"} onClose={() => setDialog(null)} wide>
            <SongForm
              initial={dialog.item}
              onCancel={() => setDialog(null)}
              onSave={(v) => {
                if (dialog.item) setSongs((l) => l.map((x) => (x.id === dialog.item!.id ? { ...x, ...v } : x)))
                else setSongs((l) => [{ id: uid(), ...v }, ...l])
                setDialog(null)
                say(v.rights ? "Música salva com direitos confirmados" : "Música salva (direitos pendentes)")
              }}
            />
          </Modal>
        )}
        {dialog?.type === "cal" && (
          <Modal title={`Novo evento · ${fmtLong(dialog.date)}`} onClose={() => setDialog(null)}>
            <CalEventForm
              date={dialog.date}
              onCancel={() => setDialog(null)}
              onSave={(v) => {
                void addCalEvent(v)
                setDialog(null)
              }}
            />
          </Modal>
        )}
        {dialog?.type === "rsvps" && (
          <Modal title={`Inscritos · ${dialog.post.title}`} onClose={() => setDialog(null)} wide>
            <RsvpList
              post={dialog.post}
              list={rsvps[dialog.post.id] ?? []}
              onRemove={(id) => {
                setRsvps((l) => ({ ...l, [dialog.post.id]: (l[dialog.post.id] ?? []).filter((a) => a.id !== id) }))
                say("Inscrição removida")
              }}
            />
          </Modal>
        )}
        {dialog?.type === "user" && (
          <Modal title="Novo usuário" onClose={() => setDialog(null)} wide>
            <UserForm
              onCancel={() => setDialog(null)}
              onSave={(v) => {
                setUsers((l) => [...l, { id: uid(), ...v }])
                setDialog(null)
                say(`Usuário @${v.username} criado`)
              }}
            />
          </Modal>
        )}
        {dialog?.type === "perms" && (
          <Modal title={`Permissões · ${dialog.user.name}`} onClose={() => setDialog(null)}>
            <PermsForm
              user={dialog.user}
              onCancel={() => setDialog(null)}
              onSave={(tabs) => {
                setUsers((l) => l.map((x) => (x.id === dialog.user.id ? { ...x, tabs } : x)))
                setDialog(null)
                say("Permissões atualizadas")
              }}
            />
          </Modal>
        )}
      </AnimatePresence>

      {/* toast */}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 z-[90] flex justify-center px-4">
        <AnimatePresence>
          {toast && (
            <motion.p key={toast.id} initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.28 }} className="rounded-full px-4 py-2.5 text-[13px] font-medium text-white" style={{ background: "var(--cp-accent)" }}>
              {toast.msg}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5 px-1 pt-1">
      <span className="grid size-9 place-items-center rounded-xl" style={{ background: "color-mix(in srgb, var(--cp-accent) 18%, transparent)", color: "var(--cp-accent)" }}>
        <Shield className="size-5" strokeWidth={2} />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[15px] font-semibold leading-tight">Sete Quedas</p>
        <p className="truncate text-[10.5px] uppercase tracking-wide" style={{ color: "var(--cp-faint)" }}>Painel do grupo</p>
      </div>
    </div>
  )
}
