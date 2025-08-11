import { sipCalculations, funds, type SipCalculation, type InsertSipCalculation } from "@shared/schema";
import { db } from "../db";
import { eq } from "drizzle-orm";

export class SipService {
  // Calculate SIP returns
  calculateSIP(principal: number, rate: number, years: number): {
    totalAmount: number;
    totalInvested: number;
    totalReturns: number;
    monthlyAmount: number;
  } {
    const months = years * 12;
    const monthlyRate = rate / (12 * 100);
    
    // Future Value of SIP formula: PMT * (((1 + r)^n - 1) / r) * (1 + r)
    const futureValue = principal * (((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate));
    
    const totalInvested = principal * months;
    const totalReturns = futureValue - totalInvested;

    return {
      totalAmount: Math.round(futureValue),
      totalInvested: Math.round(totalInvested),
      totalReturns: Math.round(totalReturns),
      monthlyAmount: principal
    };
  }

  // Save SIP calculation
  async saveSipCalculation(data: InsertSipCalculation): Promise<SipCalculation> {
    const [calculation] = await db.insert(sipCalculations).values(data).returning();
    return calculation;
  }

  // Get user's SIP calculations
  async getUserSipCalculations(userId: string): Promise<SipCalculation[]> {
    return await db.select().from(sipCalculations).where(eq(sipCalculations.userId, userId));
  }

  // Get halal funds
  async getHalalFunds() {
    return await db.select().from(funds);
  }
}

export const sipService = new SipService();