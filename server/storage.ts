import {
  users,
  companies,
  quotes,
  halalAuditLog,
  funds,
  watchlists,
  watchlistItems,
  sipCalculations,
  vectorDocuments,
  type User,
  type UpsertUser,
  type Company,
  type InsertCompany,
  type Quote,
  type InsertQuote,
  type HalalAuditLog,
  type InsertHalalAuditLog,
  type Fund,
  type InsertFund,
  type Watchlist,
  type InsertWatchlist,
  type WatchlistItem,
  type InsertWatchlistItem,
  type SipCalculation,
  type InsertSipCalculation,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, ilike, sql, inArray } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Company operations
  getCompanies(filters?: {
    halalStatus?: string;
    sector?: string;
    search?: string;
    limit?: number;
    offset?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<{ companies: Company[]; total: number }>;
  getCompanyById(id: string): Promise<Company | undefined>;
  getCompanyByTicker(ticker: string): Promise<Company | undefined>;
  createCompany(company: InsertCompany): Promise<Company>;
  updateCompany(id: string, company: Partial<InsertCompany>): Promise<Company | undefined>;
  bulkUpsertCompanies(companies: InsertCompany[]): Promise<void>;
  
  // Quote operations
  getLatestQuotes(companyIds: string[]): Promise<Quote[]>;
  getQuoteHistory(companyId: string, days?: number): Promise<Quote[]>;
  createQuote(quote: InsertQuote): Promise<Quote>;
  bulkCreateQuotes(quotes: InsertQuote[]): Promise<void>;
  
  // Halal audit operations
  getComplianceAudit(companyId: string): Promise<HalalAuditLog[]>;
  createAuditLog(log: InsertHalalAuditLog): Promise<HalalAuditLog>;
  
  // Fund operations
  getFunds(filters?: { halalStatus?: string; category?: string }): Promise<Fund[]>;
  getFundById(id: string): Promise<Fund | undefined>;
  createFund(fund: InsertFund): Promise<Fund>;
  
  // Watchlist operations
  getUserWatchlists(userId: string): Promise<Watchlist[]>;
  getWatchlistWithItems(watchlistId: string): Promise<(Watchlist & { items: (WatchlistItem & { company: Company })[] }) | undefined>;
  createWatchlist(watchlist: InsertWatchlist): Promise<Watchlist>;
  addToWatchlist(item: InsertWatchlistItem): Promise<WatchlistItem>;
  removeFromWatchlist(watchlistId: string, companyId: string): Promise<void>;
  
  // SIP operations
  getUserSipCalculations(userId: string): Promise<SipCalculation[]>;
  createSipCalculation(calculation: InsertSipCalculation): Promise<SipCalculation>;
  
  // Stats operations
  getHalalStockStats(): Promise<{
    totalStocks: number;
    halalCount: number;
    nonHalalCount: number;
    underReviewCount: number;
    totalMarketCap: string;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Company operations
  async getCompanies(filters?: {
    halalStatus?: string;
    sector?: string;
    search?: string;
    limit?: number;
    offset?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<{ companies: Company[]; total: number }> {
    // Build WHERE clause conditions
    const conditions = [];
    
    if (filters?.halalStatus && filters.halalStatus !== 'all') {
      conditions.push(eq(companies.halalStatus, filters.halalStatus as any));
    }
    
    if (filters?.sector) {
      conditions.push(eq(companies.sector, filters.sector));
    }
    
    if (filters?.search) {
      conditions.push(
        sql`${companies.name} ILIKE ${`%${filters.search}%`} OR ${companies.ticker} ILIKE ${`%${filters.search}%`}`
      );
    }
    
    // Execute count query
    const countResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(companies)
      .where(conditions.length > 0 ? and(...conditions) : undefined);
    
    // Build main query
    let query = db.select().from(companies);
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    // Sorting
    if (filters?.sortBy) {
      const order = filters.sortOrder === 'desc' ? desc : asc;
      if (filters.sortBy === 'name') {
        query = query.orderBy(order(companies.name));
      } else if (filters.sortBy === 'ticker') {
        query = query.orderBy(order(companies.ticker));
      }
    } else {
      query = query.orderBy(asc(companies.name));
    }
    
    // Pagination
    if (filters?.limit) {
      query = query.limit(filters.limit);
    }
    if (filters?.offset) {
      query = query.offset(filters.offset);
    }
    
    const companiesResult = await query;
    
    return {
      companies: companiesResult,
      total: countResult[0]?.count || 0
    };
  }

  async getCompanyById(id: string): Promise<Company | undefined> {
    const [company] = await db.select().from(companies).where(eq(companies.id, id));
    return company;
  }

  async getCompanyByTicker(ticker: string): Promise<Company | undefined> {
    const [company] = await db.select().from(companies).where(eq(companies.ticker, ticker));
    return company;
  }

  async createCompany(company: InsertCompany): Promise<Company> {
    const [newCompany] = await db.insert(companies).values(company).returning();
    return newCompany;
  }

  async updateCompany(id: string, company: Partial<InsertCompany>): Promise<Company | undefined> {
    const [updatedCompany] = await db
      .update(companies)
      .set({ ...company, updatedAt: new Date() })
      .where(eq(companies.id, id))
      .returning();
    return updatedCompany;
  }

  async bulkUpsertCompanies(companiesData: InsertCompany[]): Promise<void> {
    if (companiesData.length === 0) return;
    
    await db
      .insert(companies)
      .values(companiesData)
      .onConflictDoUpdate({
        target: companies.ticker,
        set: {
          name: sql`excluded.name`,
          bseId: sql`excluded.bse_id`,
          nseCode: sql`excluded.nse_code`,
          sector: sql`excluded.sector`,
          industry: sql`excluded.industry`,
          halalStatus: sql`excluded.halal_status`,
          halalNotes: sql`excluded.halal_notes`,
          sourceUrl: sql`excluded.source_url`,
          lastSeen: sql`excluded.last_seen`,
          updatedAt: sql`NOW()`,
        },
      });
  }

  // Quote operations
  async getLatestQuotes(companyIds: string[]): Promise<Quote[]> {
    if (companyIds.length === 0) return [];
    
    const latestQuotes = await db
      .select()
      .from(quotes)
      .where(
        inArray(quotes.companyId, companyIds)
      )
      .orderBy(desc(quotes.datetime));
      
    // Get only the latest quote for each company
    const latestByCompany = new Map<string, Quote>();
    for (const quote of latestQuotes) {
      if (!latestByCompany.has(quote.companyId)) {
        latestByCompany.set(quote.companyId, quote);
      }
    }
    
    return Array.from(latestByCompany.values());
  }

  async getQuoteHistory(companyId: string, days: number = 30): Promise<Quote[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    return await db
      .select()
      .from(quotes)
      .where(
        and(
          eq(quotes.companyId, companyId),
          sql`${quotes.datetime} >= ${startDate}`
        )
      )
      .orderBy(asc(quotes.datetime));
  }

  async createQuote(quote: InsertQuote): Promise<Quote> {
    const [newQuote] = await db.insert(quotes).values(quote).returning();
    return newQuote;
  }

  async bulkCreateQuotes(quotesData: InsertQuote[]): Promise<void> {
    if (quotesData.length === 0) return;
    await db.insert(quotes).values(quotesData);
  }

  // Halal audit operations
  async getComplianceAudit(companyId: string): Promise<HalalAuditLog[]> {
    return await db
      .select()
      .from(halalAuditLog)
      .where(eq(halalAuditLog.companyId, companyId))
      .orderBy(desc(halalAuditLog.timestamp));
  }

  async createAuditLog(log: InsertHalalAuditLog): Promise<HalalAuditLog> {
    const [newLog] = await db.insert(halalAuditLog).values(log).returning();
    return newLog;
  }

  // Fund operations
  async getFunds(filters?: { halalStatus?: string; category?: string }): Promise<Fund[]> {
    let query = db.select().from(funds);
    
    const conditions = [];
    if (filters?.halalStatus) {
      conditions.push(eq(funds.halalStatus, filters.halalStatus as any));
    }
    if (filters?.category) {
      conditions.push(eq(funds.category, filters.category));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(asc(funds.name));
  }

  async getFundById(id: string): Promise<Fund | undefined> {
    const [fund] = await db.select().from(funds).where(eq(funds.id, id));
    return fund;
  }

  async createFund(fund: InsertFund): Promise<Fund> {
    const [newFund] = await db.insert(funds).values(fund).returning();
    return newFund;
  }

  // Watchlist operations
  async getUserWatchlists(userId: string): Promise<Watchlist[]> {
    return await db
      .select()
      .from(watchlists)
      .where(eq(watchlists.userId, userId))
      .orderBy(desc(watchlists.isDefault), asc(watchlists.name));
  }

  async getWatchlistWithItems(watchlistId: string): Promise<(Watchlist & { items: (WatchlistItem & { company: Company })[] }) | undefined> {
    const [watchlist] = await db
      .select()
      .from(watchlists)
      .where(eq(watchlists.id, watchlistId));
      
    if (!watchlist) return undefined;
    
    const items = await db
      .select({
        id: watchlistItems.id,
        watchlistId: watchlistItems.watchlistId,
        companyId: watchlistItems.companyId,
        addedAt: watchlistItems.addedAt,
        company: companies,
      })
      .from(watchlistItems)
      .innerJoin(companies, eq(watchlistItems.companyId, companies.id))
      .where(eq(watchlistItems.watchlistId, watchlistId))
      .orderBy(desc(watchlistItems.addedAt));
    
    return { ...watchlist, items };
  }

  async createWatchlist(watchlist: InsertWatchlist): Promise<Watchlist> {
    const [newWatchlist] = await db.insert(watchlists).values(watchlist).returning();
    return newWatchlist;
  }

  async addToWatchlist(item: InsertWatchlistItem): Promise<WatchlistItem> {
    const [newItem] = await db.insert(watchlistItems).values(item).returning();
    return newItem;
  }

  async removeFromWatchlist(watchlistId: string, companyId: string): Promise<void> {
    await db
      .delete(watchlistItems)
      .where(
        and(
          eq(watchlistItems.watchlistId, watchlistId),
          eq(watchlistItems.companyId, companyId)
        )
      );
  }

  // SIP operations
  async getUserSipCalculations(userId: string): Promise<SipCalculation[]> {
    return await db
      .select()
      .from(sipCalculations)
      .where(eq(sipCalculations.userId, userId))
      .orderBy(desc(sipCalculations.createdAt));
  }

  async createSipCalculation(calculation: InsertSipCalculation): Promise<SipCalculation> {
    const [newCalculation] = await db.insert(sipCalculations).values(calculation).returning();
    return newCalculation;
  }

  // Stats operations
  async getHalalStockStats(): Promise<{
    totalStocks: number;
    halalCount: number;
    nonHalalCount: number;
    underReviewCount: number;
    totalMarketCap: string;
  }> {
    const statsQuery = await db
      .select({
        totalStocks: sql<number>`count(*)`,
        halalCount: sql<number>`count(*) filter (where halal_status = 'compliant')`,
        nonHalalCount: sql<number>`count(*) filter (where halal_status = 'non_compliant')`,
        underReviewCount: sql<number>`count(*) filter (where halal_status = 'under_review')`,
      })
      .from(companies);
    
    // Get total market cap from latest quotes
    const marketCapQuery = await db
      .select({
        totalMarketCap: sql<string>`coalesce(sum(market_cap), 0)`,
      })
      .from(quotes)
      .where(
        sql`datetime = (select max(datetime) from quotes q2 where q2.company_id = quotes.company_id)`
      );
    
    const stats = statsQuery[0];
    const marketCap = marketCapQuery[0];
    
    return {
      totalStocks: stats?.totalStocks || 0,
      halalCount: stats?.halalCount || 0,
      nonHalalCount: stats?.nonHalalCount || 0,
      underReviewCount: stats?.underReviewCount || 0,
      totalMarketCap: marketCap?.totalMarketCap || '0',
    };
  }
}

export const storage = new DatabaseStorage();
