import { defineRelations } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema";

const relations = defineRelations(schema, (_r) => ({}));

export const db = drizzle(process.env.DATABASE_URL!, { relations });
