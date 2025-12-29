import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const games = pgTable("games", {
  id: serial("id").primaryKey(),
  winner: text("winner"), // 'X', 'O', or 'Draw'
  playedAt: timestamp("played_at").defaultNow(),
});

export const insertGameSchema = createInsertSchema(games).omit({ id: true, playedAt: true });

export type Game = typeof games.$inferSelect;
export type InsertGame = z.infer<typeof insertGameSchema>;
