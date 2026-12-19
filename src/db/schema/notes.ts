import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

import { userTable } from "@/db/schema/auth";

export const notesTable = pgTable(
  "notes",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: text()
      .notNull()
      .references(() => userTable.id, { onDelete: "cascade" }),
    content: text().notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.userId)],
);
