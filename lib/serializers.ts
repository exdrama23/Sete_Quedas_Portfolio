import { toPermissions } from "@/lib/auth/permissions";
import type { EventImage } from "@/lib/event-types";
import type { Role } from "@/lib/auth/types";

interface UserLike {
  id: string;
  name: string;
  email: string;
  role: Role | string;
  active: boolean;
  professorId: string | null;
  createdAt: Date | string;
  accessRoleId?: string | null;
  accessRole?: { name: string; permissions: unknown } | null;
}

interface EventLike {
  id: string;
  title: string;
  description: string;
  startTime: Date | string;
  endTime: Date | string;
  color: string;
  category: string;
  tags: string[];
  professorId: string;
  kind: "AULA" | "EVENTO";
  published: boolean;
  location: string;
  images: unknown;
  capacity: number | null;
  _count?: { rsvps: number };
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

export function toEventImages(value: unknown): EventImage[] {
  return Array.isArray(value)
    ? value.filter((image): image is EventImage => typeof image?.url === "string")
    : [];
}

export function toPublicUser(user: UserLike) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role as Role,
    active: user.active,
    professorId: user.professorId,
    createdAt: toIso(user.createdAt),
    accessRoleId: user.accessRoleId ?? null,
    accessRoleName: user.accessRole?.name ?? null,
    permissions: user.accessRole ? toPermissions(user.accessRole.permissions) : null,
  };
}

export function toEventResponse(event: EventLike) {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    startTime: toIso(event.startTime),
    endTime: toIso(event.endTime),
    color: event.color,
    category: event.category,
    tags: event.tags,
    professorId: event.professorId,
    kind: event.kind,
    published: event.published,
    location: event.location,
    images: toEventImages(event.images),
    capacity: event.capacity,
    signups: event._count?.rsvps ?? 0,
  };
}
