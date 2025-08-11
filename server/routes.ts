import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { stockService } from "./services/stockService";
import { complianceService } from "./services/complianceService";
import { sipService } from "./services/sipService";
import { scrapingService } from "./services/scrapingService";
import { insertCompanySchema, insertWatchlistSchema, insertWatchlistItemSchema, insertSipCalculationSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Stock routes
  app.get('/api/stocks', async (req, res) => {
    try {
      const {
        halalStatus,
        sector,
        search,
        page = '1',
        limit = '25',
        sortBy = 'name',
        sortOrder = 'asc'
      } = req.query;

      const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
      
      const result = await storage.getCompanies({
        halalStatus: halalStatus as string,
        sector: sector as string,
        search: search as string,
        limit: parseInt(limit as string),
        offset,
        sortBy: sortBy as string,
        sortOrder: sortOrder as 'asc' | 'desc'
      });

      // Get latest quotes for the companies
      const companyIds = result.companies.map(c => c.id);
      const quotes = await storage.getLatestQuotes(companyIds);
      const quotesMap = new Map(quotes.map(q => [q.companyId, q]));

      const companiesWithQuotes = result.companies.map(company => ({
        ...company,
        quote: quotesMap.get(company.id) || null
      }));

      res.json({
        companies: companiesWithQuotes,
        total: result.total,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        totalPages: Math.ceil(result.total / parseInt(limit as string))
      });
    } catch (error) {
      console.error("Error fetching stocks:", error);
      res.status(500).json({ message: "Failed to fetch stocks" });
    }
  });

  app.get('/api/stocks/:id', async (req, res) => {
    try {
      const company = await storage.getCompanyById(req.params.id);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }

      const [quotes, auditLogs] = await Promise.all([
        storage.getLatestQuotes([company.id]),
        storage.getComplianceAudit(company.id)
      ]);

      res.json({
        ...company,
        quote: quotes[0] || null,
        auditLogs
      });
    } catch (error) {
      console.error("Error fetching stock details:", error);
      res.status(500).json({ message: "Failed to fetch stock details" });
    }
  });

  app.get('/api/stocks/:id/history', async (req, res) => {
    try {
      const { days = '30' } = req.query;
      const quotes = await storage.getQuoteHistory(req.params.id, parseInt(days as string));
      res.json(quotes);
    } catch (error) {
      console.error("Error fetching stock history:", error);
      res.status(500).json({ message: "Failed to fetch stock history" });
    }
  });

  // Compliance routes
  app.get('/api/compliance/explain/:companyId', async (req, res) => {
    try {
      const explanation = await complianceService.generateComplianceExplanation(req.params.companyId);
      res.json({ explanation });
    } catch (error) {
      console.error("Error generating compliance explanation:", error);
      res.status(500).json({ message: "Failed to generate compliance explanation" });
    }
  });

  app.post('/api/compliance/screen/:companyId', isAuthenticated, async (req, res) => {
    try {
      const result = await complianceService.runComplianceScreening(req.params.companyId);
      res.json(result);
    } catch (error) {
      console.error("Error running compliance screening:", error);
      res.status(500).json({ message: "Failed to run compliance screening" });
    }
  });

  // Fund routes
  app.get('/api/funds', async (req, res) => {
    try {
      const { halalStatus, category } = req.query;
      const funds = await storage.getFunds({
        halalStatus: halalStatus as string,
        category: category as string
      });
      res.json(funds);
    } catch (error) {
      console.error("Error fetching funds:", error);
      res.status(500).json({ message: "Failed to fetch funds" });
    }
  });

  // SIP routes
  app.post('/api/sip/calculate', async (req, res) => {
    try {
      const calculationSchema = z.object({
        monthlyAmount: z.number().positive(),
        durationYears: z.number().positive(),
        expectedReturnPercent: z.number().positive(),
        fundId: z.string().optional()
      });

      const data = calculationSchema.parse(req.body);
      const result = sipService.calculateSIP(data);
      
      // Save calculation if user is authenticated
      if (req.user) {
        const userId = (req.user as any).claims.sub;
        await storage.createSipCalculation({
          userId,
          fundId: data.fundId,
          monthlyAmount: data.monthlyAmount.toString(),
          durationYears: data.durationYears,
          expectedReturnPercent: data.expectedReturnPercent.toString(),
          totalInvestment: result.totalInvestment.toString(),
          expectedReturns: result.expectedReturns.toString(),
          maturityValue: result.maturityValue.toString(),
          cagr: result.cagr.toString()
        });
      }

      res.json(result);
    } catch (error) {
      console.error("Error calculating SIP:", error);
      res.status(500).json({ message: "Failed to calculate SIP" });
    }
  });

  app.get('/api/sip/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const calculations = await storage.getUserSipCalculations(userId);
      res.json(calculations);
    } catch (error) {
      console.error("Error fetching SIP history:", error);
      res.status(500).json({ message: "Failed to fetch SIP history" });
    }
  });

  // Watchlist routes
  app.get('/api/watchlists', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const watchlists = await storage.getUserWatchlists(userId);
      res.json(watchlists);
    } catch (error) {
      console.error("Error fetching watchlists:", error);
      res.status(500).json({ message: "Failed to fetch watchlists" });
    }
  });

  app.post('/api/watchlists', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertWatchlistSchema.parse({ ...req.body, userId });
      const watchlist = await storage.createWatchlist(data);
      res.status(201).json(watchlist);
    } catch (error) {
      console.error("Error creating watchlist:", error);
      res.status(500).json({ message: "Failed to create watchlist" });
    }
  });

  app.get('/api/watchlists/:id', isAuthenticated, async (req: any, res) => {
    try {
      const watchlist = await storage.getWatchlistWithItems(req.params.id);
      if (!watchlist) {
        return res.status(404).json({ message: "Watchlist not found" });
      }

      // Check if user owns the watchlist
      const userId = req.user.claims.sub;
      if (watchlist.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      // Get latest quotes for watchlist items
      const companyIds = watchlist.items.map(item => item.companyId);
      const quotes = await storage.getLatestQuotes(companyIds);
      const quotesMap = new Map(quotes.map(q => [q.companyId, q]));

      const itemsWithQuotes = watchlist.items.map(item => ({
        ...item,
        quote: quotesMap.get(item.companyId) || null
      }));

      res.json({
        ...watchlist,
        items: itemsWithQuotes
      });
    } catch (error) {
      console.error("Error fetching watchlist:", error);
      res.status(500).json({ message: "Failed to fetch watchlist" });
    }
  });

  app.post('/api/watchlists/:id/items', isAuthenticated, async (req: any, res) => {
    try {
      const data = insertWatchlistItemSchema.parse({
        watchlistId: req.params.id,
        companyId: req.body.companyId
      });
      
      const item = await storage.addToWatchlist(data);
      res.status(201).json(item);
    } catch (error) {
      console.error("Error adding to watchlist:", error);
      res.status(500).json({ message: "Failed to add to watchlist" });
    }
  });

  app.delete('/api/watchlists/:id/items/:companyId', isAuthenticated, async (req, res) => {
    try {
      await storage.removeFromWatchlist(req.params.id, req.params.companyId);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing from watchlist:", error);
      res.status(500).json({ message: "Failed to remove from watchlist" });
    }
  });

  // Search routes
  app.get('/api/search', async (req, res) => {
    try {
      const { q, type = 'companies' } = req.query;
      
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ message: "Search query required" });
      }

      if (type === 'companies') {
        const result = await storage.getCompanies({
          search: q,
          limit: 20
        });
        res.json(result.companies);
      } else {
        res.json([]);
      }
    } catch (error) {
      console.error("Error searching:", error);
      res.status(500).json({ message: "Failed to search" });
    }
  });

  // Stats routes
  app.get('/api/stats', async (req, res) => {
    try {
      const stats = await storage.getHalalStockStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Admin routes for data ingestion
  app.post('/api/admin/ingest/halalstock', isAuthenticated, async (req: any, res) => {
    try {
      // TODO: Add admin role check
      const result = await scrapingService.scrapeHalalStockData();
      res.json({ message: "Ingestion completed", result });
    } catch (error) {
      console.error("Error during ingestion:", error);
      res.status(500).json({ message: "Failed to ingest data" });
    }
  });

  app.post('/api/admin/companies', isAuthenticated, async (req: any, res) => {
    try {
      // TODO: Add admin role check
      const data = insertCompanySchema.parse(req.body);
      const company = await storage.createCompany(data);
      res.status(201).json(company);
    } catch (error) {
      console.error("Error creating company:", error);
      res.status(500).json({ message: "Failed to create company" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
