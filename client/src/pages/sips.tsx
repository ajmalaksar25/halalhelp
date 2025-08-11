import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Navigation from "@/components/layout/navigation";
import SipCalculator from "@/components/sip/sip-calculator";
import ConversationalAssistant from "@/components/chat/conversational-assistant";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Sips() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: funds, isLoading: fundsLoading } = useQuery({
    queryKey: ['/api/funds', { halalStatus: 'compliant' }],
    enabled: isAuthenticated,
  });

  const { data: sipHistory } = useQuery({
    queryKey: ['/api/sip/history'],
    enabled: isAuthenticated,
  });

  const calculateSipMutation = useMutation({
    mutationFn: async (data: {
      monthlyAmount: number;
      durationYears: number;
      expectedReturnPercent: number;
      fundId?: string;
    }) => {
      const response = await apiRequest('POST', '/api/sip/calculate', data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "SIP Calculated",
        description: "Your SIP calculation has been saved to history.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/sip/history'] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Calculation Failed",
        description: "Failed to calculate SIP. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-600 to-teal-500 rounded-full flex items-center justify-center mb-4 mx-auto animate-pulse">
            <i className="fas fa-mosque text-white text-2xl"></i>
          </div>
          <p className="text-slate-600 dark:text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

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
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            SIP Calculator & Planning
          </h2>
          <p className="text-slate-600 dark:text-slate-300">
            Plan your systematic investments with halal mutual funds and comprehensive projections
          </p>
        </div>

        <Tabs defaultValue="calculator" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="calculator">SIP Calculator</TabsTrigger>
            <TabsTrigger value="funds">Halal Funds</TabsTrigger>
            <TabsTrigger value="history">My Calculations</TabsTrigger>
          </TabsList>

          <TabsContent value="calculator" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Calculator */}
              <div>
                <Card className="border-slate-200 dark:border-slate-700">
                  <CardHeader>
                    <CardTitle>SIP Calculator</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <SipCalculator 
                      onCalculate={(data) => calculateSipMutation.mutate(data)}
                      isCalculating={calculateSipMutation.isPending}
                    />
                  </CardContent>
                </Card>
              </div>

              {/* Information */}
              <div className="space-y-6">
                <Card className="border-slate-200 dark:border-slate-700">
                  <CardHeader>
                    <CardTitle>Why SIP Investment?</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <i className="fas fa-chart-line text-teal-600 mt-1"></i>
                      <div>
                        <h4 className="font-medium text-slate-900 dark:text-white">Rupee Cost Averaging</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          Reduce impact of market volatility through regular investments
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <i className="fas fa-piggy-bank text-teal-600 mt-1"></i>
                      <div>
                        <h4 className="font-medium text-slate-900 dark:text-white">Disciplined Savings</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          Build wealth systematically with automated investments
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <i className="fas fa-mosque text-teal-600 mt-1"></i>
                      <div>
                        <h4 className="font-medium text-slate-900 dark:text-white">Shariah Compliant</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          All recommended funds follow Islamic investment principles
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <i className="fas fa-clock text-teal-600 mt-1"></i>
                      <div>
                        <h4 className="font-medium text-slate-900 dark:text-white">Power of Compounding</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          Let time and consistent investing work in your favor
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-slate-200 dark:border-slate-700">
                  <CardHeader>
                    <CardTitle>SIP Tips</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="p-3 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                      <p className="text-sm text-teal-800 dark:text-teal-200">
                        <strong>Start Early:</strong> The earlier you start, the more you benefit from compounding
                      </p>
                    </div>
                    
                    <div className="p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                      <p className="text-sm text-primary-800 dark:text-primary-200">
                        <strong>Stay Consistent:</strong> Continue your SIP even during market downturns
                      </p>
                    </div>
                    
                    <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                      <p className="text-sm text-amber-800 dark:text-amber-200">
                        <strong>Review Regularly:</strong> Assess your portfolio performance annually
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="funds" className="space-y-6">
            <Card className="border-slate-200 dark:border-slate-700">
              <CardHeader>
                <CardTitle>Recommended Halal Mutual Funds</CardTitle>
              </CardHeader>
              <CardContent>
                {fundsLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-20 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
                      </div>
                    ))}
                  </div>
                ) : funds && funds.length > 0 ? (
                  <div className="space-y-4">
                    {funds.map((fund) => (
                      <div key={fund.id} className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h4 className="font-medium text-slate-900 dark:text-white mb-1">
                              {fund.name}
                            </h4>
                            <div className="flex items-center space-x-4 text-sm text-slate-600 dark:text-slate-400">
                              <span>{fund.fundHouse}</span>
                              <Badge variant="outline">{fund.category}</Badge>
                              <Badge className="bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200">
                                Halal
                              </Badge>
                            </div>
                            <div className="flex items-center space-x-6 mt-2 text-sm">
                              <div>
                                <span className="text-slate-600 dark:text-slate-400">Expense Ratio: </span>
                                <span className="font-medium text-slate-900 dark:text-white">
                                  {fund.expenseRatio ? `${parseFloat(fund.expenseRatio).toFixed(2)}%` : 'N/A'}
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-600 dark:text-slate-400">AUM: </span>
                                <span className="font-medium text-slate-900 dark:text-white">
                                  {fund.aum ? formatCurrency(parseFloat(fund.aum)) : 'N/A'}
                                </span>
                              </div>
                            </div>
                          </div>
                          <Button size="sm" variant="outline">
                            Select Fund
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <i className="fas fa-search text-slate-400 text-3xl mb-4"></i>
                    <p className="text-slate-600 dark:text-slate-400">
                      No halal mutual funds found
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-500">
                      Fund data is being updated regularly
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <Card className="border-slate-200 dark:border-slate-700">
              <CardHeader>
                <CardTitle>Your SIP Calculations</CardTitle>
              </CardHeader>
              <CardContent>
                {sipHistory && sipHistory.length > 0 ? (
                  <div className="space-y-4">
                    {sipHistory.map((calculation) => (
                      <div key={calculation.id} className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-medium text-slate-900 dark:text-white">
                              ₹{parseFloat(calculation.monthlyAmount).toLocaleString()} monthly for {calculation.durationYears} years
                            </h4>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              Expected Return: {parseFloat(calculation.expectedReturnPercent).toFixed(1)}%
                            </p>
                          </div>
                          <Badge variant="outline">
                            {new Date(calculation.createdAt!).toLocaleDateString()}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4 text-center">
                          <div className="p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                            <p className="text-sm text-slate-600 dark:text-slate-400">Total Investment</p>
                            <p className="font-bold text-slate-900 dark:text-white">
                              {formatCurrency(parseFloat(calculation.totalInvestment!))}
                            </p>
                          </div>
                          <div className="p-3 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                            <p className="text-sm text-slate-600 dark:text-slate-400">Expected Returns</p>
                            <p className="font-bold text-teal-600 dark:text-teal-400">
                              {formatCurrency(parseFloat(calculation.expectedReturns!))}
                            </p>
                          </div>
                          <div className="p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                            <p className="text-sm text-slate-600 dark:text-slate-400">Maturity Value</p>
                            <p className="font-bold text-primary-600 dark:text-primary-400">
                              {formatCurrency(parseFloat(calculation.maturityValue!))}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <i className="fas fa-calculator text-slate-400 text-3xl mb-4"></i>
                    <p className="text-slate-600 dark:text-slate-400">
                      No SIP calculations yet
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-500">
                      Use the calculator to create your first SIP plan
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Disclaimer */}
        <div className="mt-8 bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-400 p-4 rounded-lg">
          <div className="flex">
            <div className="flex-shrink-0">
              <i className="fas fa-exclamation-triangle text-amber-400"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm text-amber-700 dark:text-amber-300">
                <strong>Disclaimer:</strong> SIP calculations are based on assumed returns and are for illustration purposes only. Actual returns may vary. Past performance does not guarantee future results. Please consult with qualified financial advisors before making investment decisions.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Conversational Assistant */}
      <ConversationalAssistant />
    </div>
  );
}
