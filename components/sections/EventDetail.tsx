"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, CalendarDays, Check, MapPin, Users } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { formatEventDate, formatEventTime, type PublicEventDTO } from "@/lib/event-types"
import { optimizedImage } from "@/lib/image"

export default function EventDetail({ event }: { event: PublicEventDTO }) {
  const [signups, setSignups] = useState(event.signups)
  const [current, setCurrent] = useState(0)
  const [name, setName] = useState("")
  const [askOpen, setAskOpen] = useState(false)
  const [step, setStep] = useState<"ask" | "name">("ask")
  const [confirmed, setConfirmed] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [started] = useState(() => new Date(event.startTime) <= new Date())

  const full = event.capacity !== null && signups >= event.capacity

  const send = async (value: string) => {
    setError(null)
    setSending(true)
    try {
      const response = await fetch(`/api/eventos/${event.id}/presenca`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: value }),
      })
      const data = (await response.json()) as {
        signups?: number
        error?: { message: string; details?: { message: string }[] }
      }
      if (!response.ok) {
        setError(data.error?.details?.[0]?.message ?? data.error?.message ?? "Não foi possível confirmar.")
        return
      }
      setSignups(data.signups ?? signups + 1)
      setConfirmed(value)
      setName("")
      setAskOpen(false)
    } catch {
      setError("Falha de conexão. Tente novamente.")
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="bg-stone-950 px-4 pb-24 pt-28 text-stone-300 sm:px-6 sm:pt-36">
      <article className="mx-auto grid max-w-6xl gap-x-10 gap-y-6 lg:grid-cols-2 lg:items-start">
        <Link href="/eventos" className="inline-flex items-center gap-2 text-sm text-stone-400 hover:text-amber-400 lg:col-start-1 justify-self-start">
          <ArrowLeft className="size-4" /> Todos os eventos
        </Link>
        <h1 className="font-display text-3xl font-bold tracking-tight text-amber-50 sm:text-5xl lg:col-start-1">
          {event.title}
        </h1>

        {event.images.length > 0 && (
          <div className="lg:col-start-2 lg:row-start-1 lg:row-span-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={optimizedImage(event.images[current], 1600)}
              alt={event.title}
              className="max-h-[70vh] w-full rounded-3xl border border-stone-800 bg-stone-900 object-contain"
            />
            {event.images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {event.images.map((url, i) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setCurrent(i)}
                    aria-label={`Mostrar imagem ${i + 1} de ${event.images.length}`}
                    aria-current={i === current}
                    className="size-20 flex-none overflow-hidden rounded-xl border-2 border-transparent aria-[current=true]:border-amber-500"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={optimizedImage(url, 200)} alt="" loading="lazy" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="grid gap-2 text-sm text-stone-400 lg:col-start-1 lg:order-2">
          <p className="flex items-center gap-2">
            <CalendarDays className="size-4 text-amber-500" />
            {formatEventDate(event.startTime, { weekday: "long", day: "2-digit", month: "long", year: "numeric" })} ·{" "}
            {formatEventTime(event.startTime)}
          </p>
          {event.location && (
            <p className="flex items-center gap-2">
              <MapPin className="size-4 text-amber-500" /> {event.location}
            </p>
          )}
          <p className="flex items-center gap-2">
            <Users className="size-4 text-amber-500" /> {signups} {signups === 1 ? "inscrito" : "inscritos"}
            {event.capacity !== null && ` · ${Math.max(event.capacity - signups, 0)} de ${event.capacity} vagas`}
          </p>
        </div>

        {event.description && <p className="whitespace-pre-line leading-relaxed lg:col-start-1 lg:order-3">{event.description}</p>}

        <div className="lg:col-start-1 lg:order-1">
          {confirmed !== null && (
            <p role="status" className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-white">
              <Check className="size-4" /> Presença confirmada{confirmed && ` como ${confirmed}`}.
            </p>
          )}
          {started ? (
            <p className="text-sm text-stone-400">Este evento já aconteceu ou está em andamento.</p>
          ) : full ? (
            <p className="text-sm text-rose-300">As vagas para este evento estão esgotadas.</p>
          ) : (
            <button
              type="button"
              onClick={() => {
                setStep("ask")
                setAskOpen(true)
              }}
              disabled={sending}
              className="h-11 rounded-full bg-amber-500 px-6 text-sm font-bold text-stone-950 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {sending ? "Confirmando..." : "Confirmar presença"}
            </button>
          )}
          {error && (
            <p role="alert" className="mt-3 text-sm text-rose-300">
              {error}
            </p>
          )}

          <Dialog open={askOpen} onOpenChange={setAskOpen}>
            <DialogContent className="border-stone-800 bg-stone-900 text-stone-200 sm:max-w-md">
              {step === "ask" ? (
                <>
                  <DialogHeader>
                    <DialogTitle className="text-stone-100">Quer colocar seu nome?</DialogTitle>
                    <DialogDescription className="text-stone-400">
                      Seu nome serve só para o professor ver quem vem. Você também pode confirmar de forma anônima.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter className="gap-2 sm:justify-stretch">
                    <button
                      type="button"
                      disabled={sending}
                      onClick={() => void send("")}
                      className="h-11 rounded-full border border-stone-700 px-6 text-sm font-semibold text-stone-200 disabled:opacity-40"
                    >
                      Confirmar anônimo
                    </button>
                    <button
                      type="button"
                      disabled={sending}
                      onClick={() => setStep("name")}
                      className="h-11 rounded-full bg-amber-500 px-6 text-sm font-bold text-stone-950 disabled:opacity-40"
                    >
                      Confirmar com nome
                    </button>
                  </DialogFooter>
                </>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    void send(name.trim())
                  }}
                  className="grid gap-4"
                >
                  <DialogHeader>
                    <DialogTitle className="text-stone-100">Qual é o seu nome?</DialogTitle>
                  </DialogHeader>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={80}
                    autoFocus
                    placeholder="Como devemos chamar você?"
                    className="h-11 rounded-xl border border-stone-700 bg-stone-950/60 px-3 text-sm text-stone-100 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/30"
                  />
                  <DialogFooter className="gap-2 sm:justify-stretch">
                    <button
                      type="button"
                      onClick={() => setStep("ask")}
                      className="h-11 rounded-full border border-stone-700 px-6 text-sm font-semibold text-stone-200"
                    >
                      Voltar
                    </button>
                    <button
                      type="submit"
                      disabled={sending || !name.trim()}
                      className="h-11 rounded-full bg-amber-500 px-6 text-sm font-bold text-stone-950 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {sending ? "Confirmando..." : "Confirmar presença"}
                    </button>
                  </DialogFooter>
                </form>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </article>
    </section>
  )
}
