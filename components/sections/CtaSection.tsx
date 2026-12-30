"use client"

import type { FormEvent, ReactNode } from "react"
import { Mail } from "lucide-react"

import type { LandingValues } from "@/lib/landing-sections"

// Layout inspirado em "Contact Page" (21st.dev, @shaban): e-mail em destaque e redes em botões.

const icon = (children: ReactNode) => (
  <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
)

const SOCIALS = [
  { id: "instagram", label: "Instagram", icon: icon(<><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></>) },
  { id: "facebook", label: "Facebook", icon: icon(<path d="M17 3h-3a4 4 0 0 0-4 4v3H7v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2z" />) },
  { id: "youtube", label: "YouTube", icon: icon(<><rect x="2" y="5" width="20" height="14" rx="4" /><path d="m10 9 5 3-5 3z" /></>) },
  { id: "tiktok", label: "TikTok", icon: icon(<path d="M14 3v12a4 4 0 1 1-4-4M14 3c.5 3 2.5 5 6 5" />) },
  { id: "whatsapp", label: "WhatsApp", icon: icon(<><path d="m3 21 1.7-5A9 9 0 1 1 8 19.3z" /><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2.3-1-1 1a6 6 0 0 1-2.7-2.7l1-1-1-2.3z" /></>) },
]

const input =
  "w-full min-w-0 rounded-md border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-600/30"

export default function CtaSection({ content }: { content: LandingValues }) {
  const socials = SOCIALS.filter((social) => content[social.id]?.startsWith("https://"))

  // Sem servidor de e-mail: o formulário abre o programa de e-mail do visitante já preenchido.
  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const subject = encodeURIComponent(`Contato pelo site: ${data.get("name")}`)
    const body = encodeURIComponent(`${data.get("message")}`)
    window.location.href = `mailto:${content.email}?subject=${subject}&body=${body}`
  }

  return (
    <section id="contato" className="bg-stone-50 px-4 py-24 text-stone-900 sm:px-6 md:py-28">
      <div className="mx-auto grid max-w-5xl gap-12 md:grid-cols-2">
        <div data-reveal className="min-w-0 text-center md:text-left">
          <h2 className="font-display text-5xl font-bold tracking-tight">{content.title}</h2>
          <p className="mt-4 text-lg text-stone-500">{content.text}</p>

          {content.email && (
            <a
              href={`mailto:${content.email}`}
              className="mt-8 inline-flex max-w-full items-center gap-3 font-serif text-xl font-medium hover:text-amber-700"
            >
              <Mail aria-hidden className="size-5 shrink-0 text-amber-600" />
              <span className="min-w-0 break-all">{content.email}</span>
            </a>
          )}

          {socials.length > 0 && (
            <ul className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
              {socials.map((social) => (
                <li key={social.id}>
                  <a
                    href={content[social.id]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:border-amber-600 hover:text-amber-700"
                  >
                    {social.icon}
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        {content.email && (
          <form data-reveal onSubmit={send} className="flex min-w-0 flex-col gap-4 rounded-md border border-stone-200 bg-white p-5 sm:p-8">
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Nome
              <input name="name" required autoComplete="name" className={input} />
            </label>
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Mensagem
              <textarea name="message" required rows={5} className={input} />
            </label>
            <button type="submit" className="rounded-full bg-amber-600 px-10 py-4 text-sm font-semibold uppercase tracking-wider text-white shadow-lg transition hover:bg-amber-500">
              {content.primaryLabel}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
