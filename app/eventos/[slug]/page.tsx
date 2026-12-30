import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { connection } from "next/server"
import { cache } from "react"

import MotionProvider from "@/components/providers/MotionProvider"
import Navigation from "@/components/ui/Navigation"
import EventDetail from "@/components/sections/EventDetail"
import { eventIdFromParam } from "@/lib/event-types"
import { findPublicEvent } from "@/lib/events"
import { optimizedImage } from "@/lib/image"
import CapoeiraDrawerFooter from "@/components/ui/capoeira-drawer-footer"

type Props = { params: Promise<{ slug: string }> }

const loadEvent = cache(findPublicEvent)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = await loadEvent(eventIdFromParam((await params).slug))
  if (!event) return { title: "Evento não encontrado" }
  const title = `${event.title} — Capoeira Sete Quedas`
  const description = event.description.slice(0, 160)
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: event.images[0] ? [optimizedImage(event.images[0], 1200)] : undefined,
    },
  }
}

export default async function EventoPage({ params }: Props) {
  await connection()
  const event = await loadEvent(eventIdFromParam((await params).slug))
  if (!event) notFound()

  return (
    <MotionProvider>
      <Navigation />
      <EventDetail event={event} />
      <CapoeiraDrawerFooter />
    </MotionProvider>
  )
}
