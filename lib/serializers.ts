import type { Role } from "@/lib/auth/types";

interface UserLike {
  id: string;
  name: string;
  email: string;
  role: Role | string;
  active: boolean;
  professorId: string | null;
  createdAt: Date | string;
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
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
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
  };
}
