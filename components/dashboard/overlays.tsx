"use client"

import { createContext, useContext, type ReactNode } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { MoreHorizontal, type LucideIcon } from "lucide-react"

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

/** Avisos do painel: erros ficam na tela até serem fechados. */
export type Say = (msg: string, opts?: { error?: boolean; href?: string }) => void

/** Menus e diálogos vão para o body; o tema do painel precisa ir junto. */
export const CpDark = createContext(true)
const useThemeClass = () => cn("cp-root", !useContext(CpDark) && "cp-light")

export interface ConfirmRequest {
  title: string
  message: ReactNode
  confirmLabel: string
  onConfirm: () => void
}

export function ConfirmDialog({ request, onClose }: { request: ConfirmRequest | null; onClose: () => void }) {
  const theme = useThemeClass()
  return (
    <Dialog.Root open={Boolean(request)} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[95] bg-black/60" />
        {request ? (
          <Dialog.Content className={cn(theme, "cp-card fixed left-1/2 top-1/2 z-[96] w-[min(420px,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2 p-5")} style={{ background: "var(--cp-card)" }}>
            <Dialog.Title className="break-words text-[18px] font-semibold tracking-[-0.02em]">{request.title}</Dialog.Title>
            <Dialog.Description className="mt-2 break-words text-[14px]" style={{ color: "var(--cp-muted)" }}>{request.message}</Dialog.Description>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Dialog.Close className="cp-btn cp-focus">Cancelar</Dialog.Close>
              <button type="button" className="cp-btn cp-btn-danger cp-focus" onClick={() => { onClose(); request.onConfirm() }}>{request.confirmLabel}</button>
            </div>
          </Dialog.Content>
        ) : null}
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export interface MenuAction {
  label: string
  icon: LucideIcon
  onSelect?: () => void
  href?: string
  danger?: boolean
  disabled?: boolean
  /** Explica o item; aparece mesmo desabilitado. */
  title?: string
}

/** Menu "..." com as ações de um card ou linha. */
export function ItemMenu({ label, actions, className }: { label: string; actions: MenuAction[]; className?: string }) {
  const theme = useThemeClass()
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button type="button" className={cn("cp-icon-btn cp-focus flex-none", className)} aria-label={`Ações: ${label}`} title="Ações">
          <MoreHorizontal className="size-4.5" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={cn(theme, "z-[85] min-w-[210px] rounded-xl border-[var(--cp-border)] bg-[var(--cp-card)] p-1.5 text-[var(--cp-text)]")}>
        {actions.map((action) => {
          const itemClass = cn(
            "min-h-10 cursor-pointer gap-2.5 rounded-lg px-2.5 text-[13.5px] focus:bg-[var(--cp-card-2)]",
            action.danger ? "text-[var(--cp-rose)] focus:text-[var(--cp-rose)]" : "focus:text-[var(--cp-text)]",
            action.title && "data-[disabled]:pointer-events-auto data-[disabled]:cursor-not-allowed",
          )
          const content = <><action.icon aria-hidden="true" /> {action.label}</>
          return action.href ? (
            <DropdownMenuItem key={action.label} asChild className={itemClass}>
              <a href={action.href} target="_blank" rel="noreferrer">{content}</a>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem key={action.label} className={itemClass} disabled={action.disabled} title={action.title} onSelect={action.onSelect}>{content}</DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
