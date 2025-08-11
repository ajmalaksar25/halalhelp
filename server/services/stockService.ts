import { storage } from "../storage";
import type { Company, Quote } from "@shared/schema";

export class StockService {
  async getStockWithLatestQuote(companyId: string): Promise<(Company & { quote: Quote | null }) | null> {
    const company = await storage.getCompanyById(companyId);
    if (!company) return null;

    const quotes = await storage.getLatestQuotes([companyId]);
    return {
      ...company,
      quote: quotes[0] || null
    };
  }

  async searchStocks(query: string, halalOnly: boolean = false): Promise<Company[]> {
    const result = await storage.getCompanies({
      search: query,
      halalStatus: halalOnly ? 'compliant' : undefined,
      limit: 20
    });
    
    return result.companies;
  }

  async getTopMovers(limit: number = 10): Promise<(Company & { quote: Quote })[]> {
    // Get companies with latest quotes
    const result = await storage.getCompanies({ limit: 100 });
    const companyIds = result.companies.map(c => c.id);
    const quotes = await storage.getLatestQuotes(companyIds);
    
    // Filter companies that have quotes and sort by day change percentage
    const companiesWithQuotes = result.companies
      .map(company => {
        const quote = quotes.find(q => q.companyId === company.id);
        return quote ? { ...company, quote } : null;
      })
      .filter((item): item is Company & { quote: Quote } => item !== null)
      .sort((a, b) => {
        const aChange = parseFloat(a.quote.dayChangePercent || '0');
        const bChange = parseFloat(b.quote.dayChangePercent || '0');
        return Math.abs(bChange) - Math.abs(aChange);
      })
      .slice(0, limit);

    return companiesWithQuotes;
  }

  async getSectorDistribution(): Promise<{ sector: string; count: number; halalCount: number }[]> {
    // This would be implemented with a more complex query
    // For now, return empty array - this would need custom SQL
    return [];
  }

  async getMarketCapRanges(): Promise<{ range: string; count: number }[]> {
    // Similar to sector distribution, needs custom SQL
    return [];
  }

  formatPrice(price: string | null): string {
    if (!price) return 'N/A';
    const num = parseFloat(price);
    if (num >= 10000000) { // 1 crore
      return `₹${(num / 10000000).toFixed(2)} Cr`;
    } else if (num >= 100000) { // 1 lakh
      return `₹${(num / 100000).toFixed(2)} L`;
    } else {
      return `₹${num.toFixed(2)}`;
    }
  }

  formatMarketCap(marketCap: string | null): string {
    if (!marketCap) return 'N/A';
    const num = parseFloat(marketCap);
    if (num >= 10000000) { // 1 crore
      return `₹${(num / 10000000).toFixed(0)} Cr`;
    } else if (num >= 100000) { // 1 lakh
      return `₹${(num / 100000).toFixed(0)} L`;
    } else {
      return `₹${num.toFixed(0)}`;
    }
  }

  formatChangePercent(change: string | null): { formatted: string; isPositive: boolean } {
    if (!change) return { formatted: '0.00%', isPositive: true };
    const num = parseFloat(change);
    return {
      formatted: `${num > 0 ? '+' : ''}${num.toFixed(2)}%`,
      isPositive: num >= 0
    };
  }
}

export const stockService = new StockService();
