import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  decimal,
  boolean,
  integer,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from 'drizzle-orm';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Enums
export const halalStatusEnum = pgEnum('halal_status', ['compliant', 'non_compliant', 'under_review']);
export const exchangeEnum = pgEnum('exchange', ['NSE', 'BSE', 'NYSE', 'NASDAQ']);

// Companies/Stocks table
export const companies = pgTable("companies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  ticker: varchar("ticker", { length: 20 }).notNull(),
  bseId: varchar("bse_id", { length: 50 }),
  nseCode: varchar("nse_code", { length: 50 }),
  isin: varchar("isin", { length: 12 }),
  exchange: exchangeEnum("exchange"),
  sector: text("sector"),
  industry: text("industry"),
  description: text("description"),
  halalStatus: halalStatusEnum("halal_status").default('under_review'),
  halalNotes: text("halal_notes"),
  sourceUrl: text("source_url"),
  lastSeen: timestamp("last_seen"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_companies_ticker").on(table.ticker),
  index("idx_companies_halal_status").on(table.halalStatus),
  index("idx_companies_sector").on(table.sector),
]);

// Stock quotes/prices
export const quotes = pgTable("quotes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: varchar("company_id").notNull().references(() => companies.id),
  datetime: timestamp("datetime").notNull(),
  price: decimal("price", { precision: 12, scale: 2 }),
  marketCap: decimal("market_cap", { precision: 15, scale: 2 }),
  peRatio: decimal("pe_ratio", { precision: 8, scale: 2 }),
  eps: decimal("eps", { precision: 8, scale: 2 }),
  dividendYield: decimal("dividend_yield", { precision: 5, scale: 2 }),
  dayChange: decimal("day_change", { precision: 8, scale: 2 }),
  dayChangePercent: decimal("day_change_percent", { precision: 5, scale: 2 }),
  volume: integer("volume"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_quotes_company_datetime").on(table.companyId, table.datetime),
]);

// Halal compliance audit log
export const halalAuditLog = pgTable("halal_audit_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: varchar("company_id").notNull().references(() => companies.id),
  ruleName: text("rule_name").notNull(),
  ruleValue: decimal("rule_value", { precision: 10, scale: 4 }),
  threshold: decimal("threshold", { precision: 10, scale: 4 }),
  resultBool: boolean("result_bool").notNull(),
  notes: text("notes"),
  source: text("source"),
  timestamp: timestamp("timestamp").defaultNow(),
}, (table) => [
  index("idx_audit_company_timestamp").on(table.companyId, table.timestamp),
]);

// Mutual funds
export const funds = pgTable("funds", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  isin: varchar("isin", { length: 12 }),
  amfiCode: varchar("amfi_code", { length: 20 }),
  fundHouse: text("fund_house"),
  category: text("category"),
  expenseRatio: decimal("expense_ratio", { precision: 5, scale: 2 }),
  aum: decimal("aum", { precision: 15, scale: 2 }),
  halalStatus: halalStatusEnum("halal_status").default('under_review'),
  inceptionDate: timestamp("inception_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Fund NAV history
export const fundNav = pgTable("fund_nav", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fundId: varchar("fund_id").notNull().references(() => funds.id),
  date: timestamp("date").notNull(),
  nav: decimal("nav", { precision: 10, scale: 4 }).notNull(),
}, (table) => [
  index("idx_fund_nav_fund_date").on(table.fundId, table.date),
]);

// User watchlists
export const watchlists = pgTable("watchlists", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  description: text("description"),
  isDefault: boolean("is_default").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Watchlist items
export const watchlistItems = pgTable("watchlist_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  watchlistId: varchar("watchlist_id").notNull().references(() => watchlists.id),
  companyId: varchar("company_id").notNull().references(() => companies.id),
  addedAt: timestamp("added_at").defaultNow(),
}, (table) => [
  index("idx_watchlist_items_watchlist").on(table.watchlistId),
]);

// SIP calculations/simulations
export const sipCalculations = pgTable("sip_calculations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  fundId: varchar("fund_id").references(() => funds.id),
  monthlyAmount: decimal("monthly_amount", { precision: 10, scale: 2 }).notNull(),
  durationYears: integer("duration_years").notNull(),
  expectedReturnPercent: decimal("expected_return_percent", { precision: 5, scale: 2 }).notNull(),
  totalInvestment: decimal("total_investment", { precision: 12, scale: 2 }),
  expectedReturns: decimal("expected_returns", { precision: 12, scale: 2 }),
  maturityValue: decimal("maturity_value", { precision: 12, scale: 2 }),
  cagr: decimal("cagr", { precision: 5, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Vector documents for RAG/semantic search
export const vectorDocuments = pgTable("vector_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  docType: text("doc_type").notNull(), // 'company', 'compliance_rule', 'qa'
  title: text("title"),
  content: text("content").notNull(),
  metadata: jsonb("metadata"),
  embedding: text("embedding"), // JSON array as text for pgvector
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_vector_docs_type").on(table.docType),
]);

// Relations
export const companiesRelations = relations(companies, ({ many }) => ({
  quotes: many(quotes),
  auditLogs: many(halalAuditLog),
  watchlistItems: many(watchlistItems),
}));

export const quotesRelations = relations(quotes, ({ one }) => ({
  company: one(companies, {
    fields: [quotes.companyId],
    references: [companies.id],
  }),
}));

export const halalAuditLogRelations = relations(halalAuditLog, ({ one }) => ({
  company: one(companies, {
    fields: [halalAuditLog.companyId],
    references: [companies.id],
  }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  watchlists: many(watchlists),
  sipCalculations: many(sipCalculations),
}));

export const watchlistsRelations = relations(watchlists, ({ one, many }) => ({
  user: one(users, {
    fields: [watchlists.userId],
    references: [users.id],
  }),
  items: many(watchlistItems),
}));

export const watchlistItemsRelations = relations(watchlistItems, ({ one }) => ({
  watchlist: one(watchlists, {
    fields: [watchlistItems.watchlistId],
    references: [watchlists.id],
  }),
  company: one(companies, {
    fields: [watchlistItems.companyId],
    references: [companies.id],
  }),
}));

export const fundsRelations = relations(funds, ({ many }) => ({
  navHistory: many(fundNav),
  sipCalculations: many(sipCalculations),
}));

export const fundNavRelations = relations(fundNav, ({ one }) => ({
  fund: one(funds, {
    fields: [fundNav.fundId],
    references: [funds.id],
  }),
}));

export const sipCalculationsRelations = relations(sipCalculations, ({ one }) => ({
  user: one(users, {
    fields: [sipCalculations.userId],
    references: [users.id],
  }),
  fund: one(funds, {
    fields: [sipCalculations.fundId],
    references: [funds.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
});

export const insertCompanySchema = createInsertSchema(companies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertQuoteSchema = createInsertSchema(quotes).omit({
  id: true,
  createdAt: true,
});

export const insertHalalAuditLogSchema = createInsertSchema(halalAuditLog).omit({
  id: true,
  timestamp: true,
});

export const insertFundSchema = createInsertSchema(funds).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWatchlistSchema = createInsertSchema(watchlists).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWatchlistItemSchema = createInsertSchema(watchlistItems).omit({
  id: true,
  addedAt: true,
});

export const insertSipCalculationSchema = createInsertSchema(sipCalculations).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Company = typeof companies.$inferSelect;
export type InsertCompany = z.infer<typeof insertCompanySchema>;
export type Quote = typeof quotes.$inferSelect;
export type InsertQuote = z.infer<typeof insertQuoteSchema>;
export type HalalAuditLog = typeof halalAuditLog.$inferSelect;
export type InsertHalalAuditLog = z.infer<typeof insertHalalAuditLogSchema>;
export type Fund = typeof funds.$inferSelect;
export type InsertFund = z.infer<typeof insertFundSchema>;
export type Watchlist = typeof watchlists.$inferSelect;
export type InsertWatchlist = z.infer<typeof insertWatchlistSchema>;
export type WatchlistItem = typeof watchlistItems.$inferSelect;
export type InsertWatchlistItem = z.infer<typeof insertWatchlistItemSchema>;
export type SipCalculation = typeof sipCalculations.$inferSelect;
export type InsertSipCalculation = z.infer<typeof insertSipCalculationSchema>;
export type VectorDocument = typeof vectorDocuments.$inferSelect;
