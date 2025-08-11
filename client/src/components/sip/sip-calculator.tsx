import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

interface SipCalculatorProps {
  onCalculate?: (data: {
    monthlyAmount: number;
    durationYears: number;
    expectedReturnPercent: number;
    fundId?: string;
  }) => void;
  isCalculating?: boolean;
  compact?: boolean;
}

interface SipResult {
  monthlyAmount: number;
  durationYears: number;
  expectedReturnPercent: number;
  totalInvestment: number;
  expectedReturns: number;
  maturityValue: number;
  cagr: number;
}

export default function SipCalculator({ onCalculate, isCalculating, compact = false }: SipCalculatorProps) {
  const [monthlyAmount, setMonthlyAmount] = useState(5000);
  const [durationYears, setDurationYears] = useState(10);
  const [expectedReturn, setExpectedReturn] = useState(12);
  const [result, setResult] = useState<SipResult | null>(null);

  const calculateSIP = () => {
    const totalMonths = durationYears * 12;
    const monthlyRate = expectedReturn / 100 / 12;
    
    // Calculate future value using SIP formula
    // FV = P * [((1 + r)^n - 1) / r] * (1 + r)
    const futureValue = monthlyAmount * 
      (((Math.pow(1 + monthlyRate, totalMonths) - 1) / monthlyRate) * (1 + monthlyRate));
    
    const totalInvestment = monthlyAmount * totalMonths;
    const expectedReturns = futureValue - totalInvestment;
    const cagr = Math.pow(futureValue / totalInvestment, 1 / durationYears) * 100 - 100;

    const calculationResult: SipResult = {
      monthlyAmount,
      durationYears,
      expectedReturnPercent: expectedReturn,
      totalInvestment,
      expectedReturns,
      maturityValue: futureValue,
      cagr
    };

    setResult(calculationResult);

    // Call parent callback if provided
    if (onCalculate) {
      onCalculate({
        monthlyAmount,
        durationYears,
        expectedReturnPercent: expectedReturn
      });
    }
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 10000000) {
      return `₹${(amount / 10000000).toFixed(2)} Cr`;
    } else if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(2)} L`;
    } else {
      return `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'} gap-4`}>
        <div>
          <Label htmlFor="monthlyAmount" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Monthly Investment
          </Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500">₹</span>
            <Input
              id="monthlyAmount"
              type="number"
              value={monthlyAmount}
              onChange={(e) => setMonthlyAmount(Number(e.target.value))}
              className="pl-8 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500"
              placeholder="5000"
              min="500"
              step="500"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="duration" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Duration (Years)
          </Label>
          <Input
            id="duration"
            type="number"
            value={durationYears}
            onChange={(e) => setDurationYears(Number(e.target.value))}
            className="px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500"
            placeholder="10"
            min="1"
            max="50"
          />
        </div>

        <div>
          <Label htmlFor="expectedReturn" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Expected Return (%)
          </Label>
          <Input
            id="expectedReturn"
            type="number"
            value={expectedReturn}
            onChange={(e) => setExpectedReturn(Number(e.target.value))}
            className="px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500"
            placeholder="12"
            min="1"
            max="30"
            step="0.5"
          />
        </div>
      </div>

      {/* Calculate Button */}
      <Button 
        onClick={calculateSIP}
        disabled={isCalculating}
        className={`${compact ? 'w-full' : 'w-full md:w-auto'} px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors`}
      >
        {isCalculating ? (
          <>
            <i className="fas fa-spinner fa-spin mr-2"></i>
            Calculating...
          </>
        ) : (
          <>
            <i className="fas fa-calculator mr-2"></i>
            Calculate Returns
          </>
        )}
      </Button>

      {/* Results Display */}
      {result && (
        <Card className="border-slate-200 dark:border-slate-700">
          <CardContent className="p-4">
            <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-3'} gap-4 text-center`}>
              <div className="p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Total Investment</p>
                <p className="text-xl font-bold text-slate-900 dark:text-white">
                  {formatCurrency(result.totalInvestment)}
                </p>
              </div>

              <div className="p-4 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Expected Returns</p>
                <p className="text-xl font-bold text-teal-600 dark:text-teal-400">
                  {formatCurrency(result.expectedReturns)}
                </p>
              </div>

              <div className="p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Maturity Value</p>
                <p className="text-xl font-bold text-primary-600 dark:text-primary-400">
                  {formatCurrency(result.maturityValue)}
                </p>
              </div>
            </div>

            {!compact && (
              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-600 dark:text-slate-400">
                    Monthly SIP of {formatCurrency(result.monthlyAmount)} for {result.durationYears} years
                  </span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    CAGR: {result.cagr.toFixed(2)}%
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Information */}
      {!compact && (
        <div className="text-sm text-slate-600 dark:text-slate-400 space-y-2">
          <p className="flex items-start space-x-2">
            <i className="fas fa-info-circle text-primary-600 mt-0.5"></i>
            <span>
              SIP calculations are based on assumed returns and compound growth. 
              Actual returns may vary based on market conditions.
            </span>
          </p>
          <p className="flex items-start space-x-2">
            <i className="fas fa-chart-line text-teal-600 mt-0.5"></i>
            <span>
              Rupee cost averaging helps reduce the impact of market volatility 
              over long-term investments.
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
