export const CALENDAR_EVENT_COLORS = [
  "blue",
  "green",
  "orange",
  "red",
  "pink",
  "purple",
  "yellow",
  "emerald",
] as const;

export type CalendarEventColor = (typeof CALENDAR_EVENT_COLORS)[number];

export interface CalendarEventDTO {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  color: string;
  category: string;
  tags: string[];
  professorId: string;
  kind: "AULA" | "EVENTO";
  published: boolean;
  location: string;
  images: EventImage[];
  capacity: number | null;
  signups: number;
}

export interface EventImage {
  url: string;
  publicId?: string;
}

export interface PublicEventDTO {
  id: string;
  title: string;
  description: string;
  startTime: string;
  location: string;
  images: string[];
  capacity: number | null;
  signups: number;
}

export interface EventRsvpDTO {
  id: string;
  name: string;
  createdAt: string;
}

export const EVENT_TIME_ZONE = "America/Maceio";
export const MAX_EVENT_IMAGES = 12;

export function eventPath(event: { id: string; title: string }): string {
  const slug = event.title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60)
    .replace(/^-|-$/g, "");
  return `/eventos/${slug || "evento"}-${event.id}`;
}

export function eventIdFromParam(param: string): string {
  return param.slice(param.lastIndexOf("-") + 1);
}

export function formatEventDate(value: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: EVENT_TIME_ZONE, ...options }).format(new Date(value));
}

export const formatEventTime = (value: string) =>
  formatEventDate(value, { hour: "2-digit", minute: "2-digit" });

/** Data (YYYY-MM-DD) e hora (HH:MM) no fuso do grupo, para os campos do formulário. */
export function toEventInputs(value: string): { date: string; time: string } {
  const [date, time] = new Intl.DateTimeFormat("sv-SE", {
    timeZone: EVENT_TIME_ZONE,
    dateStyle: "short",
    timeStyle: "short",
  })
    .format(new Date(value))
    .split(" ");
  return { date, time };
}

/** Maceió não tem horário de verão. */
export const fromEventInputs = (date: string, time: string) => new Date(`${date}T${time}:00-03:00`);
