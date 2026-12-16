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
}
