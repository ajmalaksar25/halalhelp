import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import Navigation from "@/components/layout/navigation";
import HalalBadge from "@/components/stocks/halal-badge";
import ConversationalAssistant from "@/components/chat/conversational-assistant";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

export default function StockDetail() {
  const { id } = useParams();
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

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

  const { data: stock, isLoading: stockLoading, error } = useQuery({
    queryKey: ['/api/stocks', id],
    enabled: isAuthenticated && !!id,
  });

  const { data: history } = useQuery({
    queryKey: ['/api/stocks', id, 'history', { days: 30 }],
    enabled: isAuthenticated && !!id,
  });

  const { data: explanation } = useQuery({
    queryKey: ['/api/compliance/explain', id],
    enabled: isAuthenticated && !!id,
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

  if (stockLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
            <div className="h-32 bg-slate-200 dark:bg-slate-700 rounded"></div>
            <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !stock) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-16">
            <i className="fas fa-exclamation-triangle text-amber-500 text-4xl mb-4"></i>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
              Stock Not Found
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mb-8">
              The requested stock could not be found or you don't have permission to view it.
            </p>
            <Button onClick={() => setLocation('/stocks')}>
              <i className="fas fa-arrow-left mr-2"></i>
              Back to Stocks
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const formatPrice = (price: string | null) => {
    if (!price) return 'N/A';
    return `₹${parseFloat(price).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  };

  const formatMarketCap = (marketCap: string | null) => {
    if (!marketCap) return 'N/A';
    const num = parseFloat(marketCap);
    if (num >= 10000000) {
      return `₹${(num / 10000000).toFixed(0)} Cr`;
    } else if (num >= 100000) {
      return `₹${(num / 100000).toFixed(0)} L`;
    }
    return `₹${num.toFixed(0)}`;
  };

  const formatChangePercent = (change: string | null) => {
    if (!change) return { formatted: '0.00%', isPositive: true };
    const num = parseFloat(change);
    return {
      formatted: `${num > 0 ? '+' : ''}${num.toFixed(2)}%`,
      isPositive: num >= 0
    };
  };

  const quote = stock.quote;
  const changeInfo = formatChangePercent(quote?.dayChangePercent);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => setLocation('/stocks')}
            className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            <i className="fas fa-arrow-left mr-2"></i>
            Back to Stocks
          </Button>
        </nav>

        {/* Header */}
        <Card className="border-slate-200 dark:border-slate-700 mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between">
              <div className="flex items-center space-x-4 mb-4 md:mb-0">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                  {stock.ticker.substring(0, 3)}
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
                    {stock.name}
                  </h1>
                  <div className="flex items-center space-x-3">
                    <Badge variant="outline" className="font-mono">
                      {stock.ticker}
                    </Badge>
                    <HalalBadge status={stock.halalStatus} />
                    {stock.sector && (
                      <Badge variant="secondary">
                        {stock.sector}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                  {formatPrice(quote?.price)}
                </div>
                <div className={`text-lg ${changeInfo.isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                  {changeInfo.formatted} {changeInfo.isPositive ? '↗' : '↘'}
                </div>
              </div>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Market Cap</p>
                <p className="text-lg font-semibold text-slate-900 dark:text-white">
                  {formatMarketCap(quote?.marketCap)}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">P/E Ratio</p>
                <p className="text-lg font-semibold text-slate-900 dark:text-white">
                  {quote?.peRatio ? parseFloat(quote.peRatio).toFixed(2) : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Dividend Yield</p>
                <p className="text-lg font-semibold text-slate-900 dark:text-white">
                  {quote?.dividendYield ? `${parseFloat(quote.dividendYield).toFixed(2)}%` : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Exchange</p>
                <p className="text-lg font-semibold text-slate-900 dark:text-white">
                  {stock.exchange || 'N/A'}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-3 mt-6">
              <Button className="bg-teal-500 hover:bg-teal-600 text-white">
                <i className="fas fa-star mr-2"></i>
                Add to Watchlist
              </Button>
              <Button variant="outline">
                <i className="fas fa-calculator mr-2"></i>
                SIP Calculator
              </Button>
              <Button variant="outline">
                <i className="fas fa-download mr-2"></i>
                Export Data
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="compliance">Halal Compliance</TabsTrigger>
            <TabsTrigger value="financials">Financials</TabsTrigger>
            <TabsTrigger value="similar">Similar Stocks</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Company Info */}
              <div className="lg:col-span-2">
                <Card className="border-slate-200 dark:border-slate-700">
                  <CardHeader>
                    <CardTitle>Company Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {stock.description && (
                      <div>
                        <h4 className="font-medium text-slate-900 dark:text-white mb-2">Description</h4>
                        <p className="text-slate-600 dark:text-slate-400">{stock.description}</p>
                      </div>
                    )}
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium text-slate-900 dark:text-white mb-2">Industry</h4>
                        <p className="text-slate-600 dark:text-slate-400">{stock.industry || 'N/A'}</p>
                      </div>
                      <div>
                        <h4 className="font-medium text-slate-900 dark:text-white mb-2">ISIN</h4>
                        <p className="text-slate-600 dark:text-slate-400 font-mono">{stock.isin || 'N/A'}</p>
                      </div>
                    </div>

                    {stock.sourceUrl && (
                      <div>
                        <h4 className="font-medium text-slate-900 dark:text-white mb-2">Data Source</h4>
                        <a 
                          href={stock.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
                        >
                          {stock.sourceUrl}
                          <i className="fas fa-external-link-alt ml-1 text-xs"></i>
                        </a>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Quick Stats */}
              <div>
                <Card className="border-slate-200 dark:border-slate-700">
                  <CardHeader>
                    <CardTitle>Quick Stats</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-400">Volume</span>
                        <span className="font-medium text-slate-900 dark:text-white">
                          {quote?.volume?.toLocaleString() || 'N/A'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-400">EPS</span>
                        <span className="font-medium text-slate-900 dark:text-white">
                          {quote?.eps ? `₹${parseFloat(quote.eps).toFixed(2)}` : 'N/A'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-400">Last Updated</span>
                        <span className="font-medium text-slate-900 dark:text-white text-sm">
                          {stock.lastSeen ? new Date(stock.lastSeen).toLocaleDateString() : 'N/A'}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="compliance" className="space-y-6">
            <Card className="border-slate-200 dark:border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <HalalBadge status={stock.halalStatus} />
                  <span>Shariah Compliance Analysis</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {explanation?.explanation ? (
                  <div className="prose prose-slate dark:prose-invert max-w-none">
                    <pre className="whitespace-pre-wrap font-sans text-sm">
                      {explanation.explanation}
                    </pre>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <i className="fas fa-search text-slate-400 text-3xl mb-4"></i>
                    <p className="text-slate-600 dark:text-slate-400">
                      Compliance analysis is being generated...
                    </p>
                  </div>
                )}

                {stock.auditLogs && stock.auditLogs.length > 0 && (
                  <div className="mt-8">
                    <h4 className="font-medium text-slate-900 dark:text-white mb-4">Audit History</h4>
                    <div className="space-y-3">
                      {stock.auditLogs.slice(0, 5).map((log) => (
                        <div key={log.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                          <div>
                            <p className="font-medium text-slate-900 dark:text-white">{log.ruleName}</p>
                            {log.notes && (
                              <p className="text-sm text-slate-600 dark:text-slate-400">{log.notes}</p>
                            )}
                          </div>
                          <div className="text-right">
                            <Badge variant={log.resultBool ? "default" : "destructive"}>
                              {log.resultBool ? 'PASS' : 'FAIL'}
                            </Badge>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                              {new Date(log.timestamp!).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="financials" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-slate-200 dark:border-slate-700">
                <CardHeader>
                  <CardTitle>Financial Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                        <p className="text-sm text-slate-600 dark:text-slate-400">Market Cap</p>
                        <p className="text-xl font-bold text-slate-900 dark:text-white">
                          {formatMarketCap(quote?.marketCap)}
                        </p>
                      </div>
                      <div className="text-center p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                        <p className="text-sm text-slate-600 dark:text-slate-400">P/E Ratio</p>
                        <p className="text-xl font-bold text-slate-900 dark:text-white">
                          {quote?.peRatio ? parseFloat(quote.peRatio).toFixed(2) : 'N/A'}
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-center p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                      <p className="text-sm text-slate-600 dark:text-slate-400">Dividend Yield</p>
                      <p className="text-xl font-bold text-slate-900 dark:text-white">
                        {quote?.dividendYield ? `${parseFloat(quote.dividendYield).toFixed(2)}%` : 'N/A'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-slate-200 dark:border-slate-700">
                <CardHeader>
                  <CardTitle>Price History (30 Days)</CardTitle>
                </CardHeader>
                <CardContent>
                  {history && history.length > 0 ? (
                    <div className="text-center py-8">
                      <i className="fas fa-chart-line text-primary-600 text-3xl mb-4"></i>
                      <p className="text-slate-600 dark:text-slate-400">
                        {history.length} price points available
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-500">
                        Chart visualization coming soon
                      </p>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <i className="fas fa-chart-line text-slate-400 text-3xl mb-4"></i>
                      <p className="text-slate-600 dark:text-slate-400">
                        No price history available
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="similar" className="space-y-6">
            <Card className="border-slate-200 dark:border-slate-700">
              <CardHeader>
                <CardTitle>Similar Halal Stocks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <i className="fas fa-search text-slate-400 text-3xl mb-4"></i>
                  <p className="text-slate-600 dark:text-slate-400">
                    Similar stock recommendations coming soon
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-500">
                    Based on sector, market cap, and compliance status
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Conversational Assistant */}
      <ConversationalAssistant />
    </div>
  );
}
