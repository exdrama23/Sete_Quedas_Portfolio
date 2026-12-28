"use client"

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react"
import Link from "next/link"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Disc3,
  Eye,
  EyeOff,
  FolderPlus,
  FolderUp,
  Download,
  Images,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Maximize2,
  Megaphone,
  Menu,
  MessageSquare,
  Minimize2,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  PanelsTopLeft,
  Pencil,
  Plus,
  Search,
  Send,
  Shield,
  Sun,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { useAuth } from "@/components/providers/AuthProvider"
import ChangePasswordForm from "@/components/profile/change-password-form"
import { apiFetch, readApiError } from "@/lib/api-client"
import type { PublicUser } from "@/lib/auth/types"
import {
  eventPath,
  formatEventDate,
  formatEventTime,
  fromEventInputs,
  MAX_EVENT_IMAGES,
  toEventInputs,
  type CalendarEventDTO,
  type EventImage,
  type EventRsvpDTO,
} from "@/lib/event-types"
import { useLocalStorage } from "@/lib/use-local-storage"
import ReadingMorphCard from "@/components/ui/reading-morph-card"
import {
  DEFAULT_LANDING,
  type Song,
} from "@/lib/site-content"
import { useEventsAdmin, type EventValues } from "@/components/dashboard/use-events-admin"
import { useGalleryAdmin } from "@/components/dashboard/use-gallery-admin"
import { useLandingAdmin } from "@/components/dashboard/use-landing-admin"
import { useExpanded } from "@/components/ui/use-expanded"
import LandingSectionDrawer from "@/components/dashboard/landing-section-drawer"
import SongImportForm from "@/components/dashboard/song-import-form"
import { useSongsAdmin } from "@/components/dashboard/use-songs-admin"
import { AUDIO_UPLOAD_TYPES, songError, type NewSong } from "@/lib/song-import"
import { findLandingSection, type LandingSectionDTO, type LandingSectionKey } from "@/lib/landing-sections"
import { optimizedImage } from "@/lib/image"
import { GalleryFolder } from "@/components/gallery-folder"
import { GALLERY_UPLOAD_TYPES, type GalleryFolderDTO, type GalleryImageDTO } from "@/lib/gallery-types"

/* ------------------------------------------------------------------ types */

type TabId =
  | "visao"
  | "galeria"
  | "landing"
  | "calendario"
  | "usuarios"
  | "eventos"
  | "musicas"
  | "conta"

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
  { id: "usuarios", label: "Usuários", short: "Usuários", icon: Users, desc: "Contas de acesso dos alunos" },
  { id: "eventos", label: "Eventos", short: "Eventos", icon: Megaphone, desc: "Publique eventos com imagem e data" },
  // { id: "musicas", label: "Músicas", short: "Músicas", icon: Disc3, desc: "Adicione faixas e confirme os direitos autorais" },
  { id: "conta", label: "Minha conta", short: "Conta", icon: KeyRound, desc: "Altere sua senha de acesso" },
]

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

const initials = (name: string) => name.trim().slice(0, 2).toUpperCase() || "?"
const sortByName = (list: PublicUser[]) => [...list].sort((a, b) => a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" }))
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
@layer components{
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
.cp-btn:disabled{opacity:.55;cursor:not-allowed}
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
@media (max-width:1023px){.cp-root .cp-icon-btn{min-width:40px;min-height:40px}.cp-root .cp-btn{min-height:40px}.cp-root [aria-label="Imagem anterior"],.cp-root [aria-label="Próxima imagem"]{min-width:40px;min-height:40px}}
}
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
      className="fixed inset-0 z-[80] grid grid-cols-[minmax(0,1fr)] place-items-center p-3 sm:p-4"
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
        className={cn("cp-card relative max-h-[calc(100dvh-1.5rem)] w-full overflow-y-auto p-4 sm:max-h-[90dvh] sm:p-6", wide ? "max-w-[620px]" : "max-w-[460px]")}
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="min-w-0 break-words text-[19px] font-semibold tracking-[-0.02em]">{title}</h2>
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
    <label className={cn("grid min-w-0 gap-1.5 text-[12.5px] font-medium", full && "sm:col-span-2")} style={{ color: "var(--cp-muted)" }}>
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

function OverviewView({ students, posts, conversations, onGo }: { students: Student[]; posts: CalendarEventDTO[]; conversations: Conversation[]; onGo: (t: TabId) => void }) {
  const ativos = students.filter((s) => s.status === "ativo").length
  const unread = conversations.reduce((n, c) => n + c.unread, 0)
  const published = posts.filter((p) => p.published).length
  const totalSignups = posts.reduce((n, p) => n + p.signups, 0)
  const eventsWithSignups = posts.filter((p) => p.signups > 0).length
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

      <div className="mt-3 grid grid-cols-1 gap-3 sm:mt-4 sm:gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <LevelChart students={students} />

        <div className="cp-card flex flex-col p-4 sm:p-5">
          <h2 className="text-[16px] font-semibold">Ações rápidas</h2>
          <div className="mt-3 grid gap-2">
            {[
              { t: "galeria" as TabId, label: "Editar galeria", icon: Images },
              { t: "calendario" as TabId, label: "Gerenciar calendário", icon: CalendarDays },
              { t: "usuarios" as TabId, label: "Criar usuário", icon: UserPlus },
              { t: "landing" as TabId, label: "Editar landing page", icon: PanelsTopLeft },
              // { t: "musicas" as TabId, label: "Gerenciar músicas", icon: Disc3 },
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
        <ul className="mt-3 grid grid-cols-1 gap-1">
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

interface GalleryViewProps {
  folders: GalleryFolderDTO[]
  folder?: GalleryFolderDTO
  loading: boolean
  busy: boolean
  progress: { done: number; total: number } | null
  selectedId: string | null
  dark: boolean
  onSelect: (id: string) => void
  onOpen: (id: string | null) => void
  onUploadFiles: () => void
  onUploadFolder: () => void
}

function GalleryView({ folders, folder, loading, busy, progress, selectedId, dark, onSelect, onOpen, onUploadFiles, onUploadFolder }: GalleryViewProps) {
  const hiddenBadge = <span className="absolute right-3 top-3 cp-badge bg-black/50 text-white" style={{ color: "#fff" }}><EyeOff className="size-3" aria-hidden="true" /> Oculta</span>
  const selectedBadge = <span className="absolute right-3 bottom-3 cp-badge" style={{ color: "var(--cp-accent)", background: "var(--cp-card)" }}><Check className="size-3" aria-hidden="true" /> Selecionada</span>
  const cardStyle = (isSel: boolean) => (isSel ? { boxShadow: "0 0 0 2px var(--cp-accent)" } : undefined)

  return (
    <>
      <SectionHead
        title={folder ? folder.name : "Galeria"}
        desc={folder ? "Selecione uma foto para editar, ocultar ou remover pelas ações." : "Abra uma pasta para ver as fotos, ou selecione para gerenciar pelas ações."}
        action={
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            {folder && (
              <>
                <button type="button" className="cp-btn cp-focus flex-1 sm:flex-none" onClick={() => onOpen(null)}><ChevronLeft className="size-4" aria-hidden="true" /> Voltar</button>
                <button type="button" className="cp-btn cp-btn-primary cp-focus flex-1 sm:flex-none" disabled={busy} onClick={onUploadFiles}><Upload className="size-4" aria-hidden="true" /> Enviar imagens</button>
              </>
            )}
            <button type="button" className="cp-btn cp-focus flex-1 sm:flex-none" disabled={busy} onClick={onUploadFolder}><FolderUp className="size-4" aria-hidden="true" /> Enviar pasta</button>
          </div>
        }
      />
      {progress && (
        <div role="status" className="cp-card mb-3 p-3 text-[13px]">
          Enviando {progress.done + 1} de {progress.total}...
          <progress className="mt-2 block h-2 w-full accent-[var(--cp-accent)]" value={progress.done} max={progress.total} />
        </div>
      )}
      {loading ? <Empty>Carregando galeria...</Empty> : folder ? (
        folder.images.length === 0 ? <Empty>Pasta vazia. Envie as primeiras imagens.</Empty> : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-4">
            {folder.images.map((image) => {
              const isSel = selectedId === image.id
              return (
                <figure
                  key={image.id}
                  aria-current={isSel ? "true" : undefined}
                  className="group relative min-w-0 overflow-hidden rounded-2xl"
                  style={{
                    background: dark ? "linear-gradient(180deg, #2c2c30 0%, #1c1c1f 100%)" : "linear-gradient(180deg, #ffffff 0%, #f2f2f0 100%)",
                    boxShadow: dark
                      ? "inset 0 1px 0 rgba(255,255,255,.14), 0 0 0 .5px rgba(255,255,255,.08), 0 12px 28px -8px rgba(0,0,0,.7)"
                      : "inset 0 1px 0 rgba(255,255,255,.9), 0 0 0 .5px rgba(0,0,0,.1), 0 10px 26px -8px rgba(10,12,20,.28)",
                  }}>
                  <div className="relative aspect-[4/3] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={optimizedImage(image.url, 600)} alt={image.alt} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                    {!image.visible && hiddenBadge}
                    {isSel && selectedBadge}
                    <figcaption className="absolute inset-x-0 bottom-0 p-3 text-white">
                      <p className="truncate text-[13px] font-semibold sm:text-[14px]">{image.alt}</p>
                    </figcaption>
                  </div>
                  <div className="p-2 sm:p-2.5">
                    <SelectButton selected={isSel} onClick={() => onSelect(image.id)} label={`imagem “${image.alt}”`} />
                  </div>
                </figure>
              )
            })}
          </div>
        )
      ) : folders.length === 0 ? <Empty>Nenhuma pasta. Crie uma, envie uma pasta do seu dispositivo ou importe a galeria padrão pelas ações.</Empty> : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 2xl:grid-cols-3">
          {folders.map((f) => {
            const isSel = selectedId === f.id
            return (
              <article key={f.id} aria-current={isSel ? "true" : undefined} className="relative min-w-0">
                <GalleryFolder folder={f} tone={dark ? "dark" : "light"} onOpen={() => onOpen(f.id)} />
                {!f.visible && hiddenBadge}
                <div className="mt-3">
                  <SelectButton selected={isSel} onClick={() => onSelect(f.id)} label={`pasta “${f.name}”`} />
                </div>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}

function LandingView({ sections, loading, busy, canImport, onImport, onOpen }: { sections: LandingSectionDTO[]; loading: boolean; busy: boolean; canImport: boolean; onImport: () => void; onOpen: (key: LandingSectionKey) => void }) {
  return (
    <>
      <SectionHead
        title="Landing page"
        desc="Selecione uma seção para editar os textos e as imagens."
        action={canImport ? (
          <button type="button" className="cp-btn cp-focus w-full sm:w-auto" disabled={busy} onClick={onImport}><Download className="size-4" aria-hidden="true" /> Importar edições deste navegador</button>
        ) : undefined}
      />
      {loading ? <Empty>Carregando seções...</Empty> : sections.length === 0 ? <Empty>Não foi possível carregar as seções. Recarregue a página.</Empty> : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 2xl:grid-cols-3">
          {/* card de Músicas oculto por enquanto; antes: sections.map */}
          {sections.filter((s) => s.key !== "musicas").map((section) => {
            const def = findLandingSection(section.key)!
            const entries = [
              ...def.fields.map((f) => ({ type: f.type, value: section.content[f.id] })),
              ...section.items.flatMap((item) => def.list?.fields.map((f) => ({ type: f.type, value: item[f.id] })) ?? []),
            ]
            const images = entries.filter((f) => f.type === "image")
            const texts = entries.length - images.length
            const thumb = images[0]?.value ?? ""
            return (
              <button key={section.key} type="button" onClick={() => onOpen(section.key)} className="cp-card cp-focus min-w-0 cursor-pointer overflow-hidden text-left">
                <span className="grid aspect-video place-items-center overflow-hidden" style={{ background: "var(--cp-card-2)" }}>
                  {thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={optimizedImage(thumb, 600)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  ) : <PanelsTopLeft className="size-8" style={{ color: "var(--cp-faint)" }} aria-hidden="true" />}
                </span>
                <span className="grid gap-2 p-3 sm:p-4">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-[15px] font-semibold">{def.label}</span>
                    <span className="cp-badge flex-none" style={{ color: section.visible ? "var(--cp-accent)" : "var(--cp-faint)" }}>{section.visible ? <Eye className="size-3" aria-hidden="true" /> : <EyeOff className="size-3" aria-hidden="true" />} {section.visible ? "Visível" : "Oculta"}</span>
                  </span>
                  <span className="text-[12.5px]" style={{ color: "var(--cp-muted)" }}>{texts} texto{texts === 1 ? "" : "s"} · {images.length} {images.length === 1 ? "imagem" : "imagens"}</span>
                </span>
              </button>
            )
          })}
        </div>
      )}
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
  const [expanded, setExpanded] = useExpanded()

  return (
    <>
      <SectionHead
        title="Calendário"
        desc="Organize aulas, rodas e ensaios do grupo."
      />
      <div
        className={cn("grid grid-cols-1 gap-3 sm:gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]", expanded && "fixed inset-0 z-[75] overflow-y-auto p-3 sm:p-5")}
        style={expanded ? { background: "var(--cp-bg)" } : undefined}
      >
        <div className={cn("cp-card p-2.5 sm:p-5", expanded && "flex flex-col")}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[18px] font-semibold">{MONTHS[m]} {year}</h2>
            <div className="flex gap-1.5">
              <button type="button" className="cp-btn cp-focus px-3" style={{ height: 36 }} aria-pressed={expanded} onClick={() => setExpanded((v) => !v)}>
                {expanded ? <Minimize2 className="size-4" aria-hidden="true" /> : <Maximize2 className="size-4" aria-hidden="true" />}
                {expanded ? "Reduzir" : "Ampliar"}
              </button>
              <button type="button" className="cp-icon-btn size-9" aria-label="Mês anterior" onClick={() => step(-1)}><ChevronLeft className="size-4.5" /></button>
              <button type="button" className="cp-icon-btn size-9" aria-label="Próximo mês" onClick={() => step(1)}><ChevronRight className="size-4.5" /></button>
            </div>
          </div>
          <div className={cn("mt-4 grid grid-cols-7 gap-1 sm:gap-1.5", expanded && "flex-1 grid-rows-[auto] auto-rows-fr")}>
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
          <div className="mt-3 grid grid-cols-1 gap-2">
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

function UsersView({ users, selectedId, onSelect }: { users: PublicUser[]; selectedId: string | null; onSelect: (id: string) => void }) {
  const [search, setSearch] = useState("")
  const query = search.trim().toLowerCase()
  const filtered = query ? users.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(query)) : users
  const avatar = { background: "color-mix(in srgb, var(--cp-accent) 18%, transparent)", color: "var(--cp-accent)" }
  const status = (u: PublicUser) => <span className="cp-badge" style={{ color: u.active ? "var(--cp-accent)" : "var(--cp-faint)" }}>{u.active ? "Ativo" : "Inativo"}</span>
  return (
    <>
      <SectionHead
        title="Usuários"
        desc="Selecione um aluno para editar, desativar ou reativar o acesso pelas ações ao lado."
      />
      <div className="relative mb-3 sm:max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2" style={{ color: "var(--cp-faint)" }} />
        <input className="cp-input pl-9" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por nome ou e-mail..." aria-label="Buscar aluno" />
      </div>
      {filtered.length === 0 ? <Empty>{users.length === 0 ? "Nenhum aluno cadastrado." : "Nenhum aluno encontrado."}</Empty> : (
        <>
          {/* desktop table */}
          <div className="cp-card cp-scroll hidden overflow-x-auto md:block">
            <table className="w-full text-left text-[13.5px]">
              <thead>
                <tr style={{ color: "var(--cp-faint)" }} className="text-[11.5px] uppercase tracking-wide">
                  <th className="px-4 py-3 font-semibold">Aluno</th>
                  <th className="px-4 py-3 font-semibold">Cadastro</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Seleção</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => {
                  const isSel = selectedId === u.id
                  return (
                    <tr key={u.id} aria-current={isSel ? "true" : undefined} style={{ borderTop: "1px solid var(--cp-border)", background: isSel ? "color-mix(in srgb, var(--cp-accent) 8%, transparent)" : undefined }}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="grid size-9 place-items-center rounded-full text-[12px] font-bold" style={avatar}>{initials(u.name)}</span>
                          <div><p className="font-medium">{u.name}</p><p className="text-[11.5px]" style={{ color: "var(--cp-faint)" }}>{u.email}</p></div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[12px]" style={{ color: "var(--cp-muted)" }}>{fmtLong(u.createdAt.slice(0, 10))}</td>
                      <td className="px-4 py-3">{status(u)}</td>
                      <td className="px-4 py-3 align-middle">
                        <div className="flex justify-end">
                          <SelectButton selected={isSel} onClick={() => onSelect(u.id)} label={`aluno ${u.name}`} />
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* mobile cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filtered.map((u) => {
              const isSel = selectedId === u.id
              return (
                <div key={u.id} className="cp-card p-4" aria-current={isSel ? "true" : undefined} style={isSel ? { boxShadow: "0 0 0 2px var(--cp-accent)" } : undefined}>
                  <div className="flex items-start gap-3">
                    <span className="grid size-10 flex-none place-items-center rounded-full text-[12px] font-bold" style={avatar}>{initials(u.name)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{u.name}</p>
                      <p className="truncate text-[11.5px]" style={{ color: "var(--cp-faint)" }}>{u.email}</p>
                    </div>
                    {status(u)}
                  </div>
                  <div className="mt-3">
                    <SelectButton selected={isSel} onClick={() => onSelect(u.id)} label={`aluno ${u.name}`} />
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
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[320px_minmax(0,1fr)]">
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
                    <div className={cn("max-w-[80%] break-words rounded-2xl px-3.5 py-2 text-[13px]")} style={m.from === "me" ? { background: "var(--cp-accent)", color: "#f2f8f4", borderBottomRightRadius: 4 } : { background: "var(--cp-card-2)", border: "1px solid var(--cp-border)", borderBottomLeftRadius: 4 }}>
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

function EventsView({ posts, selectedId, onSelect }: {
  posts: CalendarEventDTO[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  return (
    <>
      <SectionHead
        title="Eventos"
        desc="Selecione um evento para editar, publicar ou remover pelas ações ao lado."
      />
      {posts.length === 0 ? <Empty>Nenhum evento cadastrado.</Empty> : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {posts.map((p, i) => {
            const count = p.signups
            const date = toEventInputs(p.startTime).date
            const isSel = selectedId === p.id
            return (
              <motion.article key={p.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: i * 0.04 }} className="flex flex-col" aria-current={isSel ? "true" : undefined} style={isSel ? { borderRadius: 24, boxShadow: "0 0 0 2px var(--cp-accent)" } : undefined}>
                <ReadingMorphCard
                  title={p.title}
                  author={`${fmtLong(date)} · ${formatEventTime(p.startTime)} · ${(p.location || "Local a definir").split("·")[0].trim()}`}
                  synopsis={p.description}
                  stats={[
                    { value: String(count), label: "Inscritos" },
                    { value: p.capacity ? String(Math.max(p.capacity - count, 0)) : "∞", label: "Vagas" },
                    { value: p.published ? "Publicado" : "Rascunho", label: "Status" },
                  ]}
                  scenes={(p.images.length ? p.images : [{ url: DEFAULT_LANDING.heroImage }]).map((image) => ({ src: optimizedImage(image.url, 900), alt: p.title }))}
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

function SongsView({ songs, loading, selectedIds, onSelect, onSelectAll }: {
  songs: Song[]
  loading: boolean
  selectedIds: string[]
  onSelect: (id: string) => void
  onSelectAll: (ids: string[]) => void
}) {
  const publicadas = songs.filter((s) => s.published && s.rights).length
  const semDireitos = songs.filter((s) => !s.rights).length
  return (
    <>
      <SectionHead
        title="Músicas"
        desc="Selecione uma ou mais faixas para publicar, despublicar ou remover pelas ações ao lado."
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

      {songs.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2 sm:mb-4">
          <button type="button" className="cp-btn cp-focus" disabled={selectedIds.length === songs.length} onClick={() => onSelectAll(songs.map((s) => s.id))}><Check className="size-4" aria-hidden="true" /> Selecionar todas</button>
          {selectedIds.length > 0 && <button type="button" className="cp-btn cp-btn-ghost cp-focus" onClick={() => onSelectAll([])}><X className="size-4" aria-hidden="true" /> Limpar seleção</button>}
          <span className="text-[12.5px]" style={{ color: "var(--cp-faint)" }}>{selectedIds.length} de {songs.length} selecionada(s)</span>
        </div>
      )}

      {songs.length === 0 ? <Empty>{loading ? "Carregando músicas..." : "Nenhuma música cadastrada. Adicione a primeira."}</Empty> : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
          {songs.map((song, i) => {
            const isSel = selectedIds.includes(song.id)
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
                {song.external && <span className="text-[11px]" style={{ color: "var(--cp-faint)" }}>Link externo</span>}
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

function SongForm({ initial, existing, busy, onSave, onCancel }: { initial?: Song; existing: Song[]; busy: boolean; onSave: (v: NewSong) => void; onCancel: () => void }) {
  const [title, setTitle] = useState(initial?.title ?? "")
  const [artist, setArtist] = useState(initial?.artist ?? "Sete Quedas")
  const [year, setYear] = useState(initial?.year ?? String(new Date().getFullYear()))
  const [style, setStyle] = useState(initial?.style ?? "Angola")
  const [image, setImage] = useState(initial?.image ?? "")
  const [audio, setAudio] = useState(initial?.audio ?? "")
  const [description, setDescription] = useState(initial?.description ?? "")
  const [published, setPublished] = useState(initial?.published ?? true)
  const [rights, setRights] = useState(initial?.rights ?? false)
  const [audioFile, setAudioFile] = useState<File>()
  const [imageFile, setImageFile] = useState<File>()
  const [error, setError] = useState<string | null>(null)
  return (
    <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); const problem = songError({ title, artist, audio: audioFile ? "" : audio }, existing, initial); setError(problem); if (!problem) onSave({ audioFile, imageFile, title: title.trim(), artist: artist.trim(), year, style: style.trim(), image: image.trim(), audio: audio.trim(), description: description.trim(), published, rights }) }}>
      <Labeled label="Título" full><input className="cp-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Paranauê" required /></Labeled>
      <Labeled label="Artista / grupo"><input className="cp-input" value={artist} onChange={(e) => setArtist(e.target.value)} /></Labeled>
      <Labeled label="Ano"><input className="cp-input" value={year} onChange={(e) => setYear(e.target.value)} placeholder="2026" /></Labeled>
      <Labeled label="Estilo"><input className="cp-input" value={style} onChange={(e) => setStyle(e.target.value)} placeholder="Angola, Corrido, Regional..." /></Labeled>
      <Labeled label="Status"><select className="cp-input" value={published ? "1" : "0"} onChange={(e) => setPublished(e.target.value === "1")}><option value="1">Publicada</option><option value="0">Rascunho</option></select></Labeled>
      <Labeled label="Enviar capa (JPEG, PNG ou WebP até 10 MB)" full><input type="file" accept={GALLERY_UPLOAD_TYPES.join(",")} onChange={(e) => setImageFile(e.target.files?.[0])} /></Labeled>
      <Labeled label="Enviar áudio (até 20 MB)" full><input type="file" accept={AUDIO_UPLOAD_TYPES.join(",")} onChange={(e) => setAudioFile(e.target.files?.[0])} /></Labeled>
      <Labeled label="URL da capa / disco" full><input className="cp-input" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..." /></Labeled>
      <Labeled label="Ou URL do áudio (link externo)" full><input className="cp-input" value={audio} onChange={(e) => setAudio(e.target.value)} placeholder="https://.../faixa.mp3" /></Labeled>
      <Labeled label="Descrição" full><textarea className="cp-input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} /></Labeled>
      <label className="flex items-start gap-2 rounded-xl p-3 text-[12.5px] sm:col-span-2" style={{ background: "var(--cp-card-2)", border: "1px solid var(--cp-border)", color: "var(--cp-muted)" }}>
        <input type="checkbox" checked={rights} onChange={(e) => setRights(e.target.checked)} className="mt-0.5 size-4 flex-none accent-[var(--cp-accent)]" />
        <span>Confirmo que possuo os <b style={{ color: "var(--cp-text)" }}>direitos autorais</b> ou autorização para exibir esta música no site.</span>
      </label>
      {error && <p role="alert" className="text-[12.5px] sm:col-span-2" style={{ color: "var(--cp-rose)" }}>{error}</p>}
      <div className="mt-1 flex flex-wrap justify-end gap-2 sm:col-span-2">
        <button type="button" className="cp-btn" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="cp-btn cp-btn-primary" disabled={busy}><Check className="size-4" /> {busy ? "Salvando..." : "Salvar música"}</button>
      </div>
    </form>
  )
}

const SONG_MODES = [
  { id: "manual", label: "Uma música" },
  { id: "lote", label: "Várias de uma vez" },
  { id: "url", label: "Importar de URL/API" },
] as const

function AddSongs({ existing, busy, onSave, onCancel }: { existing: Song[]; busy: boolean; onSave: (songs: NewSong[]) => void; onCancel: () => void }) {
  const [mode, setMode] = useState<(typeof SONG_MODES)[number]["id"]>("manual")
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <div role="group" aria-label="Forma de adicionar" className="grid gap-2 sm:grid-cols-3">
        {SONG_MODES.map((m) => (
          <button key={m.id} type="button" className="cp-btn cp-focus" aria-pressed={mode === m.id} style={mode === m.id ? SELECTED_SURFACE : undefined} onClick={() => setMode(m.id)}>{m.label}</button>
        ))}
      </div>
      {mode === "manual"
        ? <SongForm existing={existing} busy={busy} onCancel={onCancel} onSave={(v) => onSave([v])} />
        : <SongImportForm key={mode} mode={mode} existing={existing} busy={busy} onCancel={onCancel} onSave={onSave} />}
    </div>
  )
}

function FolderForm({ initial, busy, onSave, onCancel }: { initial?: GalleryFolderDTO; busy: boolean; onSave: (name: string) => void; onCancel: () => void }) {
  const [name, setName] = useState(initial?.name ?? "")
  return (
    <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); if (name.trim()) onSave(name.trim()) }}>
      <Labeled label="Nome da pasta"><input className="cp-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Batizado 2026" maxLength={80} required autoFocus /></Labeled>
      <div className="mt-1 flex flex-wrap justify-end gap-2">
        <button type="button" className="cp-btn" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="cp-btn cp-btn-primary" disabled={busy}><Check className="size-4" /> Salvar</button>
      </div>
    </form>
  )
}

/** Sem `initial`, adiciona imagem por URL; com `initial`, edita a descrição. */
function GalleryForm({ initial, busy, onSave, onCancel }: { initial?: GalleryImageDTO; busy: boolean; onSave: (v: { url: string; alt: string }) => void; onCancel: () => void }) {
  const [url, setUrl] = useState(initial?.url ?? "")
  const [alt, setAlt] = useState(initial?.alt ?? "")
  return (
    <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); if (alt.trim() && url.trim()) onSave({ url: url.trim(), alt: alt.trim() }) }}>
      {!initial && <Labeled label="URL da imagem"><input type="url" className="cp-input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." required /></Labeled>}
      <Labeled label="Descrição / alt"><input className="cp-input" value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Roda na praça" maxLength={200} required /></Labeled>
      <div className="mt-1 flex flex-wrap justify-end gap-2">
        <button type="button" className="cp-btn" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="cp-btn cp-btn-primary" disabled={busy}><Check className="size-4" /> Salvar</button>
      </div>
    </form>
  )
}

function EventForm({ initial, draft, busy, onSave, onCancel }: { initial?: CalendarEventDTO; draft?: EventDraft; busy: boolean; onSave: (v: EventValues, files: File[]) => void; onCancel: () => void }) {
  const start = initial ? toEventInputs(initial.startTime) : { date: draft?.date ?? iso(new Date()), time: draft?.time || "19:00" }
  const [title, setTitle] = useState(initial?.title ?? draft?.title ?? "")
  const [date, setDate] = useState(start.date)
  const [time, setTime] = useState(start.time)
  const [location, setLocation] = useState(initial?.location ?? "Sede do Grupo · Marcos Freire II")
  const [capacity, setCapacity] = useState(String(initial?.capacity ?? ""))
  const [images, setImages] = useState<EventImage[]>(initial?.images ?? [])
  const [files, setFiles] = useState<File[]>([])
  const [url, setUrl] = useState("")
  const [description, setDescription] = useState(initial?.description ?? "")
  const [published, setPublished] = useState(initial?.published ?? true)
  const total = images.length + files.length

  const addUrl = () => {
    const value = url.trim()
    if (!value.startsWith("https://") || total >= MAX_EVENT_IMAGES) return
    setImages((l) => [...l, { url: value }])
    setUrl("")
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || busy) return
    const startTime = fromEventInputs(date, time)
    const duration = initial ? Date.parse(initial.endTime) - Date.parse(initial.startTime) : 2 * 60 * 60 * 1000
    onSave(
      {
        title: title.trim(),
        description: description.trim(),
        startTime: startTime.toISOString(),
        endTime: new Date(startTime.getTime() + duration).toISOString(),
        location: location.trim(),
        capacity: Number(capacity) > 0 ? Math.floor(Number(capacity)) : null,
        published,
        images,
      },
      files,
    )
  }

  return (
    <form className="grid gap-3 sm:grid-cols-2" onSubmit={submit}>
      <Labeled label="Título" full><input className="cp-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Roda de Angola" maxLength={120} required /></Labeled>
      <Labeled label="Data"><input type="date" className="cp-input" value={date} onChange={(e) => setDate(e.target.value)} required /></Labeled>
      <Labeled label="Horário"><input type="time" className="cp-input" value={time} onChange={(e) => setTime(e.target.value)} required /></Labeled>
      <Labeled label="Local" full><input className="cp-input" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Praça Central · Socorro" maxLength={160} /></Labeled>
      <Labeled label="Vagas (opcional)"><input type="number" min={1} className="cp-input" value={capacity} onChange={(e) => setCapacity(e.target.value)} placeholder="Sem limite" /></Labeled>
      <Labeled label="Status"><select className="cp-input" value={published ? "1" : "0"} onChange={(e) => setPublished(e.target.value === "1")}><option value="1">Publicado</option><option value="0">Rascunho</option></select></Labeled>
      <Labeled label="Imagens do dispositivo (JPEG, PNG ou WebP até 10 MB)" full>
        <input
          type="file"
          multiple
          accept={GALLERY_UPLOAD_TYPES.join(",")}
          className="cp-input py-2"
          onChange={(e) => {
            const picked = Array.from(e.target.files ?? []).slice(0, MAX_EVENT_IMAGES - total)
            setFiles((l) => [...l, ...picked])
            e.target.value = ""
          }}
        />
      </Labeled>
      <Labeled label="Ou URL https de uma imagem" full>
        <span className="flex gap-2">
          <input className="cp-input" value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addUrl() } }} placeholder="https://" />
          <button type="button" className="cp-btn flex-none" onClick={addUrl}><Plus className="size-4" /> Adicionar</button>
        </span>
      </Labeled>
      {total > 0 && (
        <ul className="flex flex-wrap gap-2 sm:col-span-2">
          {images.map((image, i) => (
            <li key={`${image.url}-${i}`} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={optimizedImage(image.url, 200)} alt={`Imagem ${i + 1}`} className="size-20 rounded-xl object-cover" />
              <button type="button" className="cp-icon-btn absolute right-1 top-1 size-7" aria-label={`Remover imagem ${i + 1}`} onClick={() => setImages((l) => l.filter((_, j) => j !== i))}><Trash2 className="size-3.5" /></button>
            </li>
          ))}
          {files.map((file, i) => (
            <li key={`${file.name}-${i}`} className="flex items-center gap-2 rounded-xl px-3 text-[12px]" style={{ background: "var(--cp-card-2)", border: "1px solid var(--cp-border)" }}>
              <span className="max-w-[160px] truncate">{file.name}</span>
              <button type="button" className="cp-icon-btn size-7" aria-label={`Remover ${file.name}`} onClick={() => setFiles((l) => l.filter((_, j) => j !== i))}><Trash2 className="size-3.5" /></button>
            </li>
          ))}
        </ul>
      )}
      <Labeled label="Descrição" full><textarea className="cp-input" rows={3} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} /></Labeled>
      <div className="mt-1 flex flex-wrap justify-end gap-2 sm:col-span-2">
        <button type="button" className="cp-btn" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="cp-btn cp-btn-primary" disabled={busy}><Check className="size-4" /> {busy ? "Salvando..." : "Salvar evento"}</button>
      </div>
    </form>
  )
}

function RsvpList({ post, load, onRemove }: { post: CalendarEventDTO; load: (id: string) => Promise<EventRsvpDTO[]>; onRemove: (id: string) => Promise<boolean> }) {
  const [list, setList] = useState<EventRsvpDTO[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const cap = post.capacity ?? 0

  useEffect(() => {
    load(post.id).then(setList).catch((e: Error) => setError(e.message))
    // recarrega só quando muda o evento
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post.id])

  if (!list) {
    return <p className="py-8 text-center text-[13px]" style={{ color: "var(--cp-faint)" }}>{error ?? "Carregando..."}</p>
  }

  const remove = async (id: string) => {
    if (await onRemove(id)) setList((l) => l?.filter((a) => a.id !== id) ?? null)
  }

  return (
    <div className="grid grid-cols-1 gap-3">
      <div className="flex items-center gap-3 rounded-xl p-3" style={{ background: "var(--cp-card-2)", border: "1px solid var(--cp-border)" }}>
        <span className="grid size-11 flex-none place-items-center rounded-xl text-[18px] font-semibold" style={{ background: "color-mix(in srgb, var(--cp-accent) 16%, transparent)", color: "var(--cp-accent)" }}>{list.length}</span>
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-semibold">{list.length} inscrito{list.length === 1 ? "" : "s"}</p>
          <p className="text-[11.5px]" style={{ color: "var(--cp-faint)" }}>{cap > 0 ? `${Math.max(cap - list.length, 0)} de ${cap} vagas restantes` : "Sem limite de vagas"}</p>
        </div>
        <span className="cp-badge" style={{ color: post.published ? "var(--cp-accent)" : "var(--cp-amber)" }}>{post.published ? "Publicado" : "Rascunho"}</span>
      </div>

      {list.length === 0 ? (
        <p className="py-8 text-center text-[13px]" style={{ color: "var(--cp-faint)" }}>Ninguém se inscreveu ainda.</p>
      ) : (
        <ul className="max-h-[320px] overflow-y-auto cp-scroll" style={{ border: "1px solid var(--cp-border)", borderRadius: 12 }}>
          {list.map((a) => (
            <li key={a.id} className="flex items-center gap-3 px-3 py-2.5 text-[13px]" style={{ borderBottom: "1px solid var(--cp-border)" }}>
              <span className="grid size-8 flex-none place-items-center rounded-full text-[11px] font-bold" style={{ background: "color-mix(in srgb, var(--cp-accent) 16%, transparent)", color: "var(--cp-accent)" }}>{a.name.slice(0, 2).toUpperCase() || "?"}</span>
              <span className="min-w-0 flex-1 truncate font-medium">{a.name || "Sem nome"}</span>
              <span className="flex-none text-[11px]" style={{ color: "var(--cp-faint)" }}>{formatEventDate(a.createdAt, { dateStyle: "short" })}</span>
              <button type="button" className="cp-icon-btn size-8" aria-label={`Remover ${a.name || "inscrição sem nome"}`} onClick={() => void remove(a.id)}><Trash2 className="size-3.5" /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function CalEventForm({ date, onEvent, onSave, onCancel }: { date: string; onEvent: (draft: EventDraft) => void; onSave: (v: Omit<CalEvent, "id">) => void; onCancel: () => void }) {
  const [title, setTitle] = useState("")
  const [time, setTime] = useState("19:00")
  const [type, setType] = useState<CalEvent["type"]>("aula")
  return (
    <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); if (title.trim()) onSave({ date, time, title: title.trim(), type }) }}>
      <Labeled label="Título" full><input className="cp-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Aula de iniciação" required /></Labeled>
      <Labeled label="Data"><input type="date" className="cp-input" value={date} readOnly /></Labeled>
      <Labeled label="Horário"><input type="time" className="cp-input" value={time} onChange={(e) => setTime(e.target.value)} /></Labeled>
      <Labeled label="Tipo" full><select className="cp-input" value={type} onChange={(e) => { if (e.target.value === "evento") onEvent({ date, time, title }); else setType(e.target.value as CalEvent["type"]) }}><option value="aula">Aula</option><option value="roda">Roda</option><option value="ensaio">Ensaio</option><option value="evento">Evento</option></select></Labeled>
      <div className="mt-1 flex flex-wrap justify-end gap-2 sm:col-span-2">
        <button type="button" className="cp-btn" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="cp-btn cp-btn-primary"><Check className="size-4" /> Adicionar</button>
      </div>
    </form>
  )
}

function StudentForm({ initial, onSaved, onCancel }: { initial?: PublicUser; onSaved: (student: PublicUser) => void; onCancel: () => void }) {
  const [name, setName] = useState(initial?.name ?? "")
  const [email, setEmail] = useState(initial?.email ?? "")
  const [password, setPassword] = useState("")
  const [active, setActive] = useState(initial?.active ?? true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      const base = { name: name.trim(), email: email.trim() }
      const response = await apiFetch(initial ? `/api/professor/alunos/${initial.id}` : "/api/professor/alunos", {
        method: initial ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(initial ? { ...base, active, ...(password ? { password } : {}) } : { ...base, password }),
      })
      if (!response.ok) return setError(await readApiError(response, "Não foi possível salvar o aluno."))
      onSaved(((await response.json()) as { student: PublicUser }).student)
    } catch {
      setError("Falha de conexão. Tente novamente.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => void submit(e)}>
      <Labeled label="Nome completo" full><input className="cp-input" value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={120} required /></Labeled>
      <Labeled label="E-mail" full><input type="email" className="cp-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="aluno@exemplo.com" required /></Labeled>
      <Labeled label={initial ? "Nova senha (opcional)" : "Senha inicial"} full><input type="password" className="cp-input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={initial ? "Deixe em branco para manter a senha atual" : "Mínimo de 8 caracteres"} minLength={8} maxLength={72} autoComplete="new-password" required={!initial} /></Labeled>
      {initial && (
        <label className="flex items-center gap-2 text-[13px] sm:col-span-2" style={{ color: "var(--cp-muted)" }}>
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="size-4 accent-[var(--cp-accent)]" /> Aluno ativo (pode fazer login)
        </label>
      )}
      {error && <p role="alert" className="text-[12.5px] sm:col-span-2" style={{ color: "var(--cp-rose)" }}>{error}</p>}
      <div className="mt-1 flex flex-wrap justify-end gap-2 sm:col-span-2">
        <button type="button" className="cp-btn" onClick={onCancel} disabled={saving}>Cancelar</button>
        <button type="submit" className="cp-btn cp-btn-primary" disabled={saving}>{initial ? <Check className="size-4" /> : <UserPlus className="size-4" />} {saving ? "Salvando..." : initial ? "Salvar alterações" : "Criar aluno"}</button>
      </div>
    </form>
  )
}

/* ---------------------------------------------------------------- actions */

interface ActionsPanelProps {
  tab: TabId
  idPrefix?: string
  selectedImage?: GalleryImageDTO
  selectedFolder?: GalleryFolderDTO
  openFolder?: GalleryFolderDTO
  galleryBusy: boolean
  selectedPost?: CalendarEventDTO
  selectedSongs: Song[]
  selectedUser?: PublicUser
  selectedCalEvent?: CalEvent
  selectedPostSignups: number
  onPublishEvent: () => void
  onAddImage: () => void
  onAddFolder: () => void
  onImportGallery: () => void
  onUploadFiles: () => void
  onUploadFolder: () => void
  onRenameFolder: (folder: GalleryFolderDTO) => void
  onToggleFolderVisible: (folder: GalleryFolderDTO) => void
  onMoveFolder: (folder: GalleryFolderDTO, move: "up" | "down") => void
  onRemoveFolder: (folder: GalleryFolderDTO) => void
  onAddCalEvent: () => void
  onAddUser: () => void
  onAddEvent: () => void
  onAddSong: () => void
  onEditImage: (item: GalleryImageDTO) => void
  onToggleImageVisible: (image: GalleryImageDTO) => void
  onRemoveImage: (image: GalleryImageDTO) => void
  onEditPost: (item: CalendarEventDTO) => void
  onTogglePostPublished: (post: CalendarEventDTO) => void
  onViewRsvps: (post: CalendarEventDTO) => void
  onRemovePost: (post: CalendarEventDTO) => void
  onEditSong: (item: Song) => void
  onSetSongsPublished: (ids: string[], published: boolean) => void
  onRemoveSongs: (songs: Song[]) => void
  canImportSongs: boolean
  songsBusy: boolean
  onImportSongs: () => void
  onEditUser: (user: PublicUser) => void
  onToggleUserActive: (user: PublicUser) => void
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
      case "galeria": {
        const action = (label: string, Icon: LucideIcon, onClick: () => void) => (
          <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} disabled={props.galleryBusy} onClick={onClick}><Icon className="size-4" aria-hidden="true" /> {label}</button>
        )
        return props.openFolder ? (
          <>
            {action("Enviar imagens", Upload, props.onUploadFiles)}
            {action("Enviar pasta", FolderUp, props.onUploadFolder)}
            {action("Adicionar por URL", Plus, props.onAddImage)}
          </>
        ) : (
          <>
            {action("Nova pasta", FolderPlus, props.onAddFolder)}
            {action("Enviar pasta", FolderUp, props.onUploadFolder)}
            {action("Importar galeria padrão", Download, props.onImportGallery)}
          </>
        )
      }
      case "landing":
        return <Link href="/" target="_blank" className="cp-btn cp-focus" style={ACTION_BTN_STYLE}><ArrowUpRight className="size-4" aria-hidden="true" /> Ver landing page</Link>
      case "calendario":
        return (
          <>
            <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={props.onAddCalEvent}><Plus className="size-4" aria-hidden="true" /> Novo evento no dia</button>
            <Link href="/calendario" className="cp-btn cp-focus" style={ACTION_BTN_STYLE}><ArrowUpRight className="size-4" aria-hidden="true" /> Agenda completa</Link>
          </>
        )
      case "usuarios":
        return <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={props.onAddUser}><UserPlus className="size-4" aria-hidden="true" /> Novo aluno</button>
      case "eventos":
        return <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={props.onAddEvent}><Plus className="size-4" aria-hidden="true" /> Novo evento</button>
      case "musicas":
        return (
          <>
            <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={props.onAddSong}><Plus className="size-4" aria-hidden="true" /> Adicionar músicas</button>
            {props.canImportSongs && <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} disabled={props.songsBusy} onClick={props.onImportSongs}><Download className="size-4" aria-hidden="true" /> Importar músicas deste navegador</button>}
          </>
        )
      case "conta":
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
        <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={() => props.onToggleImageVisible(image)}>
          {image.visible ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />} {image.visible ? "Ocultar da galeria" : "Exibir na galeria"}
        </button>
        <button type="button" className="cp-btn cp-focus" style={dangerStyle} aria-describedby={`${p}acoes-danger`} onClick={() => props.onRemoveImage(image)}><Trash2 className="size-4" aria-hidden="true" /> Remover imagem “{image.alt}”</button>
      </>
    )
  } else if (tab === "galeria" && props.selectedFolder) {
    const folder = props.selectedFolder
    const button = (label: string, Icon: LucideIcon, onClick: () => void, style = ACTION_BTN_STYLE) => (
      <button type="button" className="cp-btn cp-focus" style={style} disabled={props.galleryBusy} onClick={onClick}><Icon className="size-4" aria-hidden="true" /> {label}</button>
    )
    itemAction = (
      <>
        {button("Renomear pasta", Pencil, () => props.onRenameFolder(folder))}
        {button("Mover para antes", ArrowUp, () => props.onMoveFolder(folder, "up"))}
        {button("Mover para depois", ArrowDown, () => props.onMoveFolder(folder, "down"))}
        {button(folder.visible ? "Ocultar pasta" : "Exibir pasta", folder.visible ? EyeOff : Eye, () => props.onToggleFolderVisible(folder))}
        {button(`Excluir pasta “${folder.name}”`, Trash2, () => props.onRemoveFolder(folder), dangerStyle)}
      </>
    )
  } else if (tab === "eventos" && props.selectedPost) {
    const post = props.selectedPost
    itemAction = (
      <>
        <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={() => props.onEditPost(post)}><Pencil className="size-4" aria-hidden="true" /> Editar evento</button>
        <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={() => props.onTogglePostPublished(post)}>
          {post.published ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />} {post.published ? "Despublicar evento" : "Publicar evento"}
        </button>
        <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={() => props.onViewRsvps(post)}><Users className="size-4" aria-hidden="true" /> Ver inscritos ({selectedPostSignups})</button>
        {post.published && <Link href={eventPath(post)} target="_blank" className="cp-btn cp-focus" style={ACTION_BTN_STYLE}><ArrowUpRight className="size-4" aria-hidden="true" /> Abrir página do evento</Link>}
        <button type="button" className="cp-btn cp-focus" style={dangerStyle} aria-describedby={`${p}acoes-danger`} onClick={() => props.onRemovePost(post)}><Trash2 className="size-4" aria-hidden="true" /> Remover evento “{post.title}”</button>
      </>
    )
  } else if (tab === "musicas" && props.selectedSongs.length) {
    const list = props.selectedSongs
    const ids = list.map((x) => x.id)
    const one = list.length === 1 ? list[0] : null
    itemAction = (
      <>
        {one && <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={() => props.onEditSong(one)}><Pencil className="size-4" aria-hidden="true" /> Editar música</button>}
        {list.some((x) => !x.published) && <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} disabled={props.songsBusy} onClick={() => props.onSetSongsPublished(ids, true)}><Eye className="size-4" aria-hidden="true" /> {one ? "Publicar música" : `Publicar ${list.length} músicas`}</button>}
        {list.some((x) => x.published) && <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} disabled={props.songsBusy} onClick={() => props.onSetSongsPublished(ids, false)}><EyeOff className="size-4" aria-hidden="true" /> {one ? "Despublicar música" : `Despublicar ${list.length} músicas`}</button>}
        <button type="button" className="cp-btn cp-focus" style={dangerStyle} aria-describedby={`${p}acoes-danger`} disabled={props.songsBusy} onClick={() => props.onRemoveSongs(list)}><Trash2 className="size-4" aria-hidden="true" /> {one ? `Remover música “${one.title}”` : `Remover ${list.length} músicas`}</button>
      </>
    )
  } else if (tab === "usuarios" && props.selectedUser) {
    const user = props.selectedUser
    itemAction = (
      <>
        <button type="button" className="cp-btn cp-focus" style={ACTION_BTN_STYLE} onClick={() => props.onEditUser(user)}><Pencil className="size-4" aria-hidden="true" /> Editar aluno</button>
        <button type="button" className="cp-btn cp-focus" style={user.active ? dangerStyle : ACTION_BTN_STYLE} onClick={() => props.onToggleUserActive(user)}>
          {user.active ? <EyeOff className="size-4" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />} {user.active ? "Desativar" : "Reativar"} “{user.name}”
        </button>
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
    (tab === "galeria" && (props.selectedImage || props.selectedFolder)) ||
    (tab === "eventos" && props.selectedPost) ||
    (tab === "musicas" && props.selectedSongs.length > 0) ||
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

type EventDraft = { date: string; time: string; title: string }

type DialogState =
  | null
  | { type: "gallery"; item?: GalleryImageDTO }
  | { type: "folder"; item?: GalleryFolderDTO }
  | { type: "event"; item?: CalendarEventDTO; draft?: EventDraft }
  | { type: "rsvps"; post: CalendarEventDTO }
  | { type: "song"; item?: Song }
  | { type: "cal"; date: string }
  | { type: "user"; item?: PublicUser }

export default function CapoeiraDashboard() {
  const [dark, setDark] = useLocalStorage("cp-dashboard-dark", true)
  const [tab, setTab] = useState<TabId>("visao")
  const [mobileNav, setMobileNav] = useState(false)
  const [mobileActions, setMobileActions] = useState(false)
  const [navCollapsed, setNavCollapsed] = useLocalStorage("cp-dashboard-nav-collapsed", false)
  const [actionsCollapsed, setActionsCollapsed] = useLocalStorage("cp-dashboard-actions-collapsed", false)
  const [selection, setSelection] = useState<{ tab: TabId; id: string } | null>(null)
  const [songIds, setSongIds] = useState<string[]>([])
  const [dialog, setDialog] = useState<DialogState>(null)
  const [toast, setToast] = useState<{ id: string; msg: string } | null>(null)

  const { user, logout } = useAuth()
  const userName = user?.name ?? "Professor"
  const [users, setUsers] = useState<PublicUser[]>([])
  const students = useMemo(() => users.map(toStudent), [users])
  const [conversations, setConversations] = useLocalStorage<Conversation[]>("cp-conversations", SEED_CONVERSATIONS)

  const [month, setMonth] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1, 12)
  })
  const [selectedDay, setSelectedDay] = useState(() => iso(new Date()))

  const say = (msg: string) => {
    setToast({ id: uid(), msg })
    window.setTimeout(() => setToast((t) => (t && t.msg === msg ? null : t)), 2600)
  }

  const eventsAdmin = useEventsAdmin(say)
  const songsAdmin = useSongsAdmin(say)
  const songs = songsAdmin.songs
  const calEvents = useMemo(() => eventsAdmin.events.map(toCalEvent), [eventsAdmin.events])
  const posts = useMemo(() => eventsAdmin.events.filter((e) => e.kind === "EVENTO"), [eventsAdmin.events])
  const gallery = useGalleryAdmin(say)
  const landing = useLandingAdmin(say)
  const [landingKey, setLandingKey] = useState<LandingSectionKey | null>(null)
  const landingSection = landing.sections.find((s) => s.key === landingKey)
  const [openFolderId, setOpenFolderId] = useState<string | null>(null)
  const openFolder = gallery.folders.find((f) => f.id === openFolderId)
  const filesInput = useRef<HTMLInputElement>(null)
  const folderInput = useRef<HTMLInputElement>(null)

  const openGalleryFolder = (id: string | null) => {
    setOpenFolderId(id)
    setSelection(null)
  }

  // Dentro de uma pasta envia para ela; na lista, cria uma com o nome da pasta escolhida.
  const pickFiles = async (input: HTMLInputElement) => {
    const files = Array.from(input.files ?? []).sort((a, b) => a.name.localeCompare(b.name, "pt-BR", { numeric: true }))
    input.value = ""
    if (files.length === 0) return
    let folderId = openFolder?.id
    if (!folderId) {
      if (!files.some((f) => GALLERY_UPLOAD_TYPES.includes(f.type))) return say("A pasta não tem imagens JPEG, PNG ou WebP.")
      const name = files[0].webkitRelativePath.split("/")[0] || "Nova pasta"
      const data = await gallery.request("/api/galeria", "POST", { name: name.slice(0, 80) }, "Pasta criada")
      folderId = data?.folder?.id
      if (!folderId) return
      openGalleryFolder(folderId)
    }
    await gallery.upload(folderId, files)
  }

  const removeFolder = async (folder: GalleryFolderDTO) => {
    if (!window.confirm(`Excluir a pasta “${folder.name}” e suas ${folder.images.length} fotos?`)) return
    if (await gallery.request(`/api/galeria/${folder.id}`, "DELETE", null, "Pasta excluída")) setSelection(null)
  }

  const removeImage = async (image: GalleryImageDTO) => {
    if (!window.confirm(`Remover a imagem “${image.alt}”?`)) return
    if (await gallery.request(`/api/galeria/imagens/${image.id}`, "DELETE", null, "Imagem removida")) setSelection(null)
  }

  // Remove a lista de usuários fictícia (com senhas) gravada por versões anteriores.
  useEffect(() => {
    window.localStorage.removeItem("cp-users")
  }, [])

  // Alunos vêm do backend.
  useEffect(() => {
    let active = true
    const load = async <T,>(url: string): Promise<T> => {
      const response = await apiFetch(url)
      if (!response.ok) throw new Error(await readApiError(response))
      return (await response.json()) as T
    }
    load<{ students: PublicUser[] }>("/api/professor/alunos")
      .then((data) => {
        if (active) setUsers(data.students)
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
    await eventsAdmin.create({
      title: v.title,
      startTime: start.toISOString(),
      endTime: new Date(start.getTime() + 60 * 60 * 1000).toISOString(),
      color: "green",
      category: "Livre",
      tags: [v.type],
    })
  }

  const removeCalEvent = async (id: string) => {
    const post = posts.find((e) => e.id === id)
    if (post) return removePost(post)
    if (await eventsAdmin.remove(id)) clearSelection()
  }

  const saveStudent = (saved: PublicUser) =>
    setUsers((l) => sortByName([...l.filter((u) => u.id !== saved.id), saved]))

  const toggleStudent = async (student: PublicUser) => {
    try {
      const response = await apiFetch(
        `/api/professor/alunos/${student.id}`,
        student.active
          ? { method: "DELETE" }
          : { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ active: true }) },
      )
      if (!response.ok) return say(await readApiError(response, "Não foi possível atualizar o aluno."))
      const data = (await response.json()) as { student: PublicUser }
      saveStudent(data.student)
      say(data.student.active ? "Aluno reativado" : "Aluno desativado")
    } catch {
      say("Falha de conexão. Tente novamente.")
    }
  }

  const go = (t: TabId) => {
    setTab(t)
    setMobileNav(false)
    setMobileActions(false)
    setSelection(null)
    setSongIds([])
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
  const selectedImage = tab === "galeria" && selectedId ? openFolder?.images.find((i) => i.id === selectedId) : undefined
  const selectedFolder = tab === "galeria" && selectedId && !openFolder ? gallery.folders.find((f) => f.id === selectedId) : undefined
  const selectedPost = tab === "eventos" && selectedId ? posts.find((p) => p.id === selectedId) : undefined
  const selectedSongs = tab === "musicas" ? songs.filter((s) => songIds.includes(s.id)) : []
  const selectedUser = tab === "usuarios" && selectedId ? users.find((u) => u.id === selectedId) : undefined
  const selectedCalEvent = tab === "calendario" && selectedId ? calEvents.find((e) => e.id === selectedId) : undefined
  const selectedPostSignups = selectedPost?.signups ?? 0

  const statusMessage = (() => {
    if (selectedSongs.length === 1) return `Música “${selectedSongs[0].title}” selecionada`
    if (selectedSongs.length) return `${selectedSongs.length} músicas selecionadas`
    if (!selectedId) return "Nenhum item selecionado"
    switch (tab) {
      case "galeria": return selectedImage ? `Imagem “${selectedImage.alt}” selecionada` : selectedFolder ? `Pasta “${selectedFolder.name}” selecionada` : "Nenhum item selecionado"
      case "eventos": return selectedPost ? `Evento “${selectedPost.title}” selecionado` : "Nenhum item selecionado"
      case "usuarios": return selectedUser ? `Aluno “${selectedUser.name}” selecionado` : "Nenhum item selecionado"
      case "calendario": return selectedCalEvent ? `Evento “${selectedCalEvent.title}” selecionado` : "Nenhum item selecionado"
      default: return "Nenhum item selecionado"
    }
  })()

  const removePost = async (post: CalendarEventDTO) => {
    if (!window.confirm(`Remover o evento “${post.title}” e suas inscrições?`)) return
    if (await eventsAdmin.remove(post.id)) clearSelection()
  }

  const removeSongs = async (list: Song[]) => {
    const name = list.length === 1 ? `a música “${list[0].title}”` : `${list.length} músicas`
    if (!window.confirm(`Remover ${name}?`)) return
    if (await songsAdmin.remove(list.map((x) => x.id))) setSongIds([])
  }

  const actionsPanel = (idPrefix?: string) => (
    <ActionsPanel
      tab={tab}
      idPrefix={idPrefix}
      selectedImage={selectedImage}
      selectedFolder={selectedFolder}
      openFolder={openFolder}
      galleryBusy={gallery.busy}
      selectedPost={selectedPost}
      selectedSongs={selectedSongs}
      selectedUser={selectedUser}
      selectedCalEvent={selectedCalEvent}
      selectedPostSignups={selectedPostSignups}
      onPublishEvent={() => go("eventos")}
      onAddImage={() => setDialog({ type: "gallery" })}
      onAddFolder={() => setDialog({ type: "folder" })}
      onImportGallery={() => void gallery.request("/api/galeria/importar", "POST", null, "Galeria padrão importada")}
      onUploadFiles={() => filesInput.current?.click()}
      onUploadFolder={() => folderInput.current?.click()}
      onRenameFolder={(item) => setDialog({ type: "folder", item })}
      onToggleFolderVisible={(f) => void gallery.request(`/api/galeria/${f.id}`, "PATCH", { visible: !f.visible }, "Galeria atualizada")}
      onMoveFolder={(f, move) => void gallery.request(`/api/galeria/${f.id}`, "PATCH", { move }, "Ordem atualizada")}
      onRemoveFolder={(f) => void removeFolder(f)}
      onAddCalEvent={() => setDialog({ type: "cal", date: selectedDay })}
      onAddUser={() => setDialog({ type: "user" })}
      onAddEvent={() => setDialog({ type: "event" })}
      onAddSong={() => setDialog({ type: "song" })}
      onEditImage={(item) => setDialog({ type: "gallery", item })}
      onToggleImageVisible={(image) => void gallery.request(`/api/galeria/imagens/${image.id}`, "PATCH", { visible: !image.visible }, "Galeria atualizada")}
      onRemoveImage={(image) => void removeImage(image)}
      onEditPost={(item) => setDialog({ type: "event", item })}
      onTogglePostPublished={(post) => void eventsAdmin.togglePublished(post)}
      onViewRsvps={(post) => setDialog({ type: "rsvps", post })}
      onRemovePost={(post) => void removePost(post)}
      onEditSong={(item) => setDialog({ type: "song", item })}
      onSetSongsPublished={(ids, published) => void songsAdmin.setPublished(ids, published)}
      onRemoveSongs={(list) => void removeSongs(list)}
      canImportSongs={songsAdmin.importable.length > 0}
      songsBusy={songsAdmin.busy}
      onImportSongs={() => void songsAdmin.add(songsAdmin.importable)}
      onEditUser={(item) => setDialog({ type: "user", item })}
      onToggleUserActive={(item) => void toggleStudent(item)}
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

      <div className={cn("mx-auto flex w-full gap-3 p-3 sm:gap-4 sm:p-4", navCollapsed && actionsCollapsed ? "max-w-none" : "max-w-[1400px]")}>
        {/* sidebar desktop */}
        <aside id="cp-sidebar" className={cn("cp-panel sticky top-4 hidden h-[calc(100svh-2rem)] flex-none flex-col rounded-[22px] lg:flex", navCollapsed ? "w-[68px] p-2" : "w-[248px] p-3")} aria-label="Navegação principal">
          <div className={cn("flex items-center gap-2", navCollapsed ? "justify-center" : "justify-between")}>
            {!navCollapsed && <Brand />}
            <button type="button" className="cp-icon-btn cp-focus size-9 flex-none" aria-label={navCollapsed ? "Expandir barra lateral" : "Recolher barra lateral"} title={navCollapsed ? "Expandir barra lateral" : "Recolher barra lateral"} aria-expanded={!navCollapsed} aria-controls="cp-sidebar" onClick={() => setNavCollapsed((c) => !c)}>
              {navCollapsed ? <PanelLeftOpen className="size-4.5" aria-hidden="true" /> : <PanelLeftClose className="size-4.5" aria-hidden="true" />}
            </button>
          </div>
          <nav className="mt-5 grid min-h-0 gap-1 overflow-y-auto cp-scroll">
            {TABS.map((t) => (
              <button key={t.id} type="button" data-on={tab === t.id} onClick={() => go(t.id)} className={cn("cp-nav-item cp-focus", navCollapsed && "justify-center !px-0")} aria-label={navCollapsed ? t.label : undefined} title={navCollapsed ? t.label : undefined}>
                <t.icon className="size-4.5" strokeWidth={1.8} aria-hidden="true" />
                {!navCollapsed && <span className="flex-1">{t.label}</span>}
              </button>
            ))}
          </nav>
          <div className={cn("mt-auto rounded-2xl", navCollapsed ? "grid justify-items-center gap-2 py-2" : "p-3")} style={{ background: "var(--cp-card-2)", border: "1px solid var(--cp-border)" }}>
            <div className="flex items-center gap-2.5" title={navCollapsed ? `${userName} · Professor` : undefined}>
              <span className="grid size-10 place-items-center rounded-full text-[12px] font-bold" style={{ background: "color-mix(in srgb, var(--cp-accent) 20%, transparent)", color: "var(--cp-accent)" }}>{initials(userName)}</span>
              {!navCollapsed && (
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold">{userName}</p>
                  <p className="truncate text-[11px]" style={{ color: "var(--cp-faint)" }}>Professor</p>
                </div>
              )}
            </div>
            <button type="button" className={cn("cp-nav-item cp-focus !py-2 text-[12.5px]", navCollapsed ? "justify-center !px-0" : "mt-2")} aria-label={navCollapsed ? "Sair" : undefined} title={navCollapsed ? "Sair" : undefined} onClick={() => void logout()}>
              <LogOut className="size-4" aria-hidden="true" /> {!navCollapsed && "Sair"}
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
            <div className="relative ml-auto w-full min-w-0 max-w-[220px] sm:max-w-[320px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2" style={{ color: "var(--cp-faint)" }} />
              <input className="cp-input h-10 pl-9" placeholder="Buscar..." aria-label="Buscar" />
            </div>
            <button type="button" className="cp-icon-btn size-10 flex-none" aria-label="Alternar tema" onClick={() => setDark((d) => !d)}>
              {dark ? <Sun className="size-4.5" /> : <Moon className="size-4.5" />}
            </button>
          </header>

          {/* content */}
          <main className="min-w-0 flex-1">
            <AnimatePresence mode="wait">
              <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
                {tab === "visao" && <OverviewView students={students} posts={posts} conversations={conversations} onGo={go} />}
                {tab === "galeria" && <GalleryView folders={gallery.folders} folder={openFolder} loading={gallery.loading} busy={gallery.busy} progress={gallery.progress} selectedId={selectedId} dark={dark} onSelect={select} onOpen={openGalleryFolder} onUploadFiles={() => filesInput.current?.click()} onUploadFolder={() => folderInput.current?.click()} />}
                {tab === "landing" && <LandingView sections={landing.sections} loading={landing.loading} busy={landing.busy} canImport={landing.canImport} onImport={() => void landing.importLocal()} onOpen={setLandingKey} />}
                {tab === "calendario" && <CalendarView events={calEvents} month={month} setMonth={setMonth} selected={selectedDay} setSelected={setSelectedDay} selectedId={selectedId} onSelect={select} />}
                {tab === "usuarios" && <UsersView users={users} selectedId={selectedId} onSelect={select} />}
                {tab === "eventos" && <EventsView posts={posts} selectedId={selectedId} onSelect={select} />}
                {/* {tab === "musicas" && <SongsView songs={songs} loading={songsAdmin.loading} selectedIds={songIds} onSelect={(id) => setSongIds((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]))} onSelectAll={setSongIds} />} */}
                {tab === "conta" && (
                  <>
                    <SectionHead title="Minha conta" desc={user ? `${user.name} · ${user.email}` : undefined} />
                    <div className="max-lg:[&_button]:min-h-10">
                      <ChangePasswordForm />
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        {/* painel de ações desktop */}
        <aside
          id="acoes"
          aria-labelledby={actionsCollapsed ? undefined : "acoes-title"}
          aria-label={actionsCollapsed ? "Ações" : undefined}
          className={cn("cp-panel sticky top-4 hidden h-[calc(100svh-2rem)] flex-none flex-col overflow-y-auto rounded-[22px] cp-scroll xl:flex", actionsCollapsed ? "w-[68px] items-center p-2" : "w-[280px] p-3")}
        >
          <button type="button" className={cn("cp-icon-btn cp-focus size-9 flex-none", !actionsCollapsed && "absolute right-3 top-3")} aria-label={actionsCollapsed ? "Expandir painel de ações" : "Recolher painel de ações"} title={actionsCollapsed ? "Expandir painel de ações" : "Recolher painel de ações"} aria-expanded={!actionsCollapsed} aria-controls="acoes" onClick={() => setActionsCollapsed((c) => !c)}>
            {actionsCollapsed ? <PanelRightOpen className="size-4.5" aria-hidden="true" /> : <PanelRightClose className="size-4.5" aria-hidden="true" />}
          </button>
          {!actionsCollapsed && actionsPanel()}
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
            <motion.aside initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={{ type: "spring", bounce: 0, duration: 0.4 }} className="cp-panel fixed inset-y-0 left-0 z-[61] flex w-[280px] max-w-[85vw] flex-col rounded-r-2xl p-3 lg:hidden" aria-label="Menu">
              <div className="flex items-center justify-between">
                <Brand />
                <button type="button" className="cp-icon-btn size-9" aria-label="Fechar menu" onClick={() => setMobileNav(false)}><X className="size-4.5" /></button>
              </div>
              <nav className="mt-4 grid min-h-0 gap-1 overflow-y-auto cp-scroll">
                {TABS.map((t) => (
                  <button key={t.id} type="button" data-on={tab === t.id} onClick={() => go(t.id)} className="cp-nav-item cp-focus">
                    <t.icon className="size-4.5" strokeWidth={1.8} />
                    <span className="flex-1">{t.label}</span>
                  </button>
                ))}
              </nav>
              <div className="mt-auto rounded-2xl p-3" style={{ background: "var(--cp-card-2)", border: "1px solid var(--cp-border)" }}>
                <div className="flex items-center gap-2.5">
                  <span className="grid size-10 place-items-center rounded-full text-[12px] font-bold" style={{ background: "color-mix(in srgb, var(--cp-accent) 20%, transparent)", color: "var(--cp-accent)" }}>{initials(userName)}</span>
                  <div className="min-w-0"><p className="truncate text-[13px] font-semibold">{userName}</p><p className="truncate text-[11px]" style={{ color: "var(--cp-faint)" }}>Professor</p></div>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <input ref={filesInput} type="file" hidden multiple accept={GALLERY_UPLOAD_TYPES.join(",")} onChange={(e) => void pickFiles(e.currentTarget)} />
      <input ref={folderInput} type="file" hidden multiple {...{ webkitdirectory: "" }} onChange={(e) => void pickFiles(e.currentTarget)} />

      <AnimatePresence>
        {tab === "landing" && landingSection && (
          <LandingSectionDrawer
            key={landingSection.key}
            def={findLandingSection(landingSection.key)!}
            section={landingSection}
            busy={landing.busy}
            onUpload={landing.upload}
            onSave={(body) => landing.save(landingSection.key, body)}
            onClose={() => setLandingKey(null)}
          />
        )}
      </AnimatePresence>

      {/* dialogs */}
      <AnimatePresence>
        {dialog?.type === "folder" && (
          <Modal title={dialog.item ? "Renomear pasta" : "Nova pasta"} onClose={() => setDialog(null)}>
            <FolderForm
              initial={dialog.item}
              busy={gallery.busy}
              onCancel={() => setDialog(null)}
              onSave={async (name) => {
                const ok = dialog.item
                  ? await gallery.request(`/api/galeria/${dialog.item.id}`, "PATCH", { name }, "Pasta renomeada")
                  : await gallery.request("/api/galeria", "POST", { name }, "Pasta criada")
                if (ok) setDialog(null)
              }}
            />
          </Modal>
        )}
        {dialog?.type === "gallery" && (
          <Modal title={dialog.item ? "Editar imagem" : "Nova imagem"} onClose={() => setDialog(null)}>
            <GalleryForm
              initial={dialog.item}
              busy={gallery.busy}
              onCancel={() => setDialog(null)}
              onSave={async ({ url, alt }) => {
                const ok = dialog.item
                  ? await gallery.request(`/api/galeria/imagens/${dialog.item.id}`, "PATCH", { alt }, "Imagem atualizada")
                  : await gallery.request("/api/galeria/imagens", "POST", { folderId: openFolderId, url, alt }, "Imagem adicionada")
                if (ok) setDialog(null)
              }}
            />
          </Modal>
        )}
        {dialog?.type === "event" && (
          <Modal title={dialog.item ? "Editar evento" : "Novo evento"} onClose={() => setDialog(null)} wide>
            <EventForm
              initial={dialog.item}
              draft={dialog.draft}
              busy={eventsAdmin.busy}
              onCancel={() => setDialog(null)}
              onSave={async (v, files) => {
                if (await eventsAdmin.save(v, files, dialog.item)) setDialog(null)
              }}
            />
          </Modal>
        )}
        {dialog?.type === "song" && (
          <Modal title={dialog.item ? "Editar música" : "Adicionar músicas"} onClose={() => setDialog(null)} wide>
            {dialog.item ? (
              <SongForm
                initial={dialog.item}
                existing={songs}
                busy={songsAdmin.busy}
                onCancel={() => setDialog(null)}
                onSave={async (v) => {
                  if (await songsAdmin.update(dialog.item!.id, v)) setDialog(null)
                }}
              />
            ) : (
              <AddSongs
                existing={songs}
                busy={songsAdmin.busy}
                onCancel={() => setDialog(null)}
                onSave={async (added) => {
                  if (await songsAdmin.add(added)) setDialog(null)
                }}
              />
            )}
          </Modal>
        )}
        {dialog?.type === "cal" && (
          <Modal title={`Novo evento · ${fmtLong(dialog.date)}`} onClose={() => setDialog(null)}>
            <CalEventForm
              date={dialog.date}
              onEvent={(draft) => setDialog({ type: "event", draft })}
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
              load={eventsAdmin.listRsvps}
              onRemove={(id) => eventsAdmin.removeRsvp(dialog.post.id, id)}
            />
          </Modal>
        )}
        {dialog?.type === "user" && (
          <Modal title={dialog.item ? "Editar aluno" : "Novo aluno"} onClose={() => setDialog(null)}>
            <StudentForm
              initial={dialog.item}
              onCancel={() => setDialog(null)}
              onSaved={(student) => {
                saveStudent(student)
                setDialog(null)
                say(dialog.item ? "Aluno atualizado" : "Aluno criado")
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
      <div className="min-w-0">
        <p className="truncate text-[15px] font-semibold leading-tight">Sete Quedas</p>
        <p className="truncate text-[10.5px] uppercase tracking-wide" style={{ color: "var(--cp-faint)" }}>Painel do grupo</p>
      </div>
    </div>
  )
}
