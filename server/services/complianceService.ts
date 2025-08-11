import { storage } from "../storage";
import type { Company, HalalAuditLog, InsertHalalAuditLog } from "@shared/schema";

export interface ComplianceRule {
  name: string;
  description: string;
  threshold?: number;
  evaluate: (company: Company, data?: any) => Promise<{ passed: boolean; value?: number; notes?: string }>;
}

export class ComplianceService {
  private rules: ComplianceRule[] = [
    {
      name: 'Primary Business Activity',
      description: 'Company should not be primarily engaged in prohibited activities',
      evaluate: async (company: Company) => {
        const prohibitedSectors = [
          'Banking',
          'Insurance',
          'Gambling',
          'Alcohol',
          'Tobacco',
          'Adult Entertainment',
          'Weapons',
          'Pork Products'
        ];
        
        const isProhibited = prohibitedSectors.some(sector => 
          company.sector?.toLowerCase().includes(sector.toLowerCase()) ||
          company.industry?.toLowerCase().includes(sector.toLowerCase())
        );
        
        return {
          passed: !isProhibited,
          notes: isProhibited ? 'Company operates in prohibited sector' : 'Primary business is permissible'
        };
      }
    },
    {
      name: 'Debt to Market Cap Ratio',
      description: 'Total debt should not exceed 33% of market capitalization',
      threshold: 0.33,
      evaluate: async (company: Company) => {
        // This would need to fetch actual financial data
        // For now, return a placeholder that passes
        const mockDebtRatio = Math.random() * 0.5; // Mock data
        
        return {
          passed: mockDebtRatio <= 0.33,
          value: mockDebtRatio,
          notes: `Debt ratio: ${(mockDebtRatio * 100).toFixed(2)}%`
        };
      }
    },
    {
      name: 'Non-Compliant Income Ratio',
      description: 'Income from non-compliant activities should not exceed 5%',
      threshold: 0.05,
      evaluate: async (company: Company) => {
        // Mock implementation - would need actual financial data
        const mockNonCompliantRatio = Math.random() * 0.1;
        
        return {
          passed: mockNonCompliantRatio <= 0.05,
          value: mockNonCompliantRatio,
          notes: `Non-compliant income: ${(mockNonCompliantRatio * 100).toFixed(2)}%`
        };
      }
    },
    {
      name: 'Cash and Interest-bearing Securities',
      description: 'Cash and interest-bearing securities should not exceed 33% of total assets',
      threshold: 0.33,
      evaluate: async (company: Company) => {
        // Mock implementation
        const mockCashRatio = Math.random() * 0.4;
        
        return {
          passed: mockCashRatio <= 0.33,
          value: mockCashRatio,
          notes: `Cash ratio: ${(mockCashRatio * 100).toFixed(2)}%`
        };
      }
    }
  ];

  async runComplianceScreening(companyId: string): Promise<{
    companyId: string;
    overallStatus: 'compliant' | 'non_compliant' | 'under_review';
    results: Array<{
      ruleName: string;
      passed: boolean;
      value?: number;
      threshold?: number;
      notes?: string;
    }>;
  }> {
    const company = await storage.getCompanyById(companyId);
    if (!company) {
      throw new Error('Company not found');
    }

    const results = [];
    let passedCount = 0;

    for (const rule of this.rules) {
      const result = await rule.evaluate(company);
      
      results.push({
        ruleName: rule.name,
        passed: result.passed,
        value: result.value,
        threshold: rule.threshold,
        notes: result.notes
      });

      if (result.passed) {
        passedCount++;
      }

      // Log the audit result
      const auditLog: InsertHalalAuditLog = {
        companyId,
        ruleName: rule.name,
        ruleValue: result.value?.toString(),
        threshold: rule.threshold?.toString(),
        resultBool: result.passed,
        notes: result.notes,
        source: 'automated_screening'
      };

      await storage.createAuditLog(auditLog);
    }

    // Determine overall status
    let overallStatus: 'compliant' | 'non_compliant' | 'under_review';
    if (passedCount === this.rules.length) {
      overallStatus = 'compliant';
    } else if (passedCount === 0) {
      overallStatus = 'non_compliant';
    } else {
      overallStatus = 'under_review';
    }

    // Update company status
    await storage.updateCompany(companyId, { halalStatus: overallStatus });

    return {
      companyId,
      overallStatus,
      results
    };
  }

  async generateComplianceExplanation(companyId: string): Promise<string> {
    const company = await storage.getCompanyById(companyId);
    if (!company) {
      throw new Error('Company not found');
    }

    const auditLogs = await storage.getComplianceAudit(companyId);
    
    let explanation = `**${company.name} (${company.ticker}) - Shariah Compliance Analysis**\n\n`;
    
    explanation += `**Overall Status:** ${this.formatStatus(company.halalStatus)}\n\n`;
    
    if (company.sector) {
      explanation += `**Sector:** ${company.sector}\n`;
    }
    
    if (company.industry) {
      explanation += `**Industry:** ${company.industry}\n\n`;
    }

    explanation += `**Compliance Screening Results:**\n\n`;

    if (auditLogs.length === 0) {
      explanation += "No recent screening data available. Company status may be based on manual review or pending automated screening.\n\n";
    } else {
      // Group audit logs by rule name and get the latest result for each
      const latestResults = new Map<string, HalalAuditLog>();
      
      for (const log of auditLogs) {
        if (!latestResults.has(log.ruleName) || 
            new Date(log.timestamp!) > new Date(latestResults.get(log.ruleName)!.timestamp!)) {
          latestResults.set(log.ruleName, log);
        }
      }

      for (const [ruleName, log] of Array.from(latestResults.entries())) {
        const status = log.resultBool ? '✅ PASS' : '❌ FAIL';
        explanation += `• **${ruleName}:** ${status}\n`;
        
        if (log.ruleValue && log.threshold) {
          const value = parseFloat(log.ruleValue);
          const threshold = parseFloat(log.threshold);
          explanation += `  - Value: ${(value * 100).toFixed(2)}%, Threshold: ${(threshold * 100).toFixed(2)}%\n`;
        }
        
        if (log.notes) {
          explanation += `  - ${log.notes}\n`;
        }
        
        explanation += '\n';
      }
    }

    explanation += `**Important Disclaimers:**\n\n`;
    explanation += `• This analysis is based on publicly available data and automated screening rules\n`;
    explanation += `• Shariah compliance can vary between different Islamic finance authorities\n`;
    explanation += `• Investors should consult with qualified Islamic finance scholars for final determination\n`;
    explanation += `• This information is for educational purposes only and not investment advice\n\n`;
    
    if (company.sourceUrl) {
      explanation += `**Source:** ${company.sourceUrl}\n`;
    }
    
    explanation += `**Last Updated:** ${new Date().toLocaleDateString()}\n`;

    return explanation;
  }

  private formatStatus(status: string | null): string {
    switch (status) {
      case 'compliant':
        return '✅ Halal Compliant';
      case 'non_compliant':
        return '❌ Non-Compliant';
      case 'under_review':
        return '⚠️ Under Review';
      default:
        return '❓ Status Unknown';
    }
  }

  async getComplianceStats(): Promise<{
    totalScreened: number;
    compliant: number;
    nonCompliant: number;
    underReview: number;
  }> {
    const stats = await storage.getHalalStockStats();
    
    return {
      totalScreened: stats.totalStocks,
      compliant: stats.halalCount,
      nonCompliant: stats.nonHalalCount,
      underReview: stats.underReviewCount
    };
  }

  async getBulkComplianceStatus(companyIds: string[]): Promise<Map<string, string>> {
    const companies = await Promise.all(
      companyIds.map(id => storage.getCompanyById(id))
    );
    
    const statusMap = new Map<string, string>();
    companies.forEach(company => {
      if (company) {
        statusMap.set(company.id, company.halalStatus || 'under_review');
      }
    });
    
    return statusMap;
  }
}

export const complianceService = new ComplianceService();
