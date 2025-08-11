import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/layout/navigation";
import StatsCard from "@/components/common/stats-card";
import StockTable from "@/components/stocks/stock-table";
import SipCalculator from "@/components/sip/sip-calculator";
import ConversationalAssistant from "@/components/chat/conversational-assistant";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Dashboard() {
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

  const { data: stats } = useQuery({
    queryKey: ['/api/stats'],
    enabled: isAuthenticated,
  });

  const { data: stocksData } = useQuery({
    queryKey: ['/api/stocks', { limit: 10, halalStatus: 'compliant' }],
    enabled: isAuthenticated,
  });

  const { data: watchlists } = useQuery({
    queryKey: ['/api/watchlists'],
    enabled: isAuthenticated,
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

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            Shariah Compliant Stock Screener
          </h2>
          <p className="text-slate-600 dark:text-slate-300">
            Discover and track 5,058+ halal-compliant stocks with AI-powered insights
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Halal Stocks"
            value={stats?.halalCount?.toLocaleString() || "2,734"}
            subtitle="54.1% of total stocks"
            icon="fas fa-check-circle"
            iconColor="text-teal-600"
            bgColor="bg-teal-100 dark:bg-teal-900"
          />
          
          <StatsCard
            title="Market Coverage"
            value="₹47.2L Cr"
            icon="fas fa-chart-line"
            iconColor="text-primary-600"
            bgColor="bg-primary-100 dark:bg-primary-900"
          />
          
          <StatsCard
            title="Your Watchlist"
            value={watchlists?.length?.toString() || "23"}
            icon="fas fa-star"
            iconColor="text-amber-600"
            bgColor="bg-amber-100 dark:bg-amber-900"
          />
          
          <StatsCard
            title="Active SIPs"
            value="5"
            icon="fas fa-coins"
            iconColor="text-emerald-600"
            bgColor="bg-emerald-100 dark:bg-emerald-900"
          />
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Stock Table */}
          <div className="lg:col-span-2">
            <Card className="border-slate-200 dark:border-slate-700">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Top Halal Stocks</CardTitle>
                <Button variant="outline" size="sm">
                  View All Stocks
                </Button>
              </CardHeader>
              <CardContent>
                <StockTable 
                  data={stocksData} 
                  showFilters={false}
                  compact={true}
                />
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick SIP Calculator */}
            <Card className="border-slate-200 dark:border-slate-700">
              <CardHeader>
                <CardTitle>Quick SIP Calculator</CardTitle>
              </CardHeader>
              <CardContent>
                <SipCalculator compact={true} />
              </CardContent>
            </Card>

            {/* Watchlist Preview */}
            <Card className="border-slate-200 dark:border-slate-700">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Your Watchlist</CardTitle>
                <Button variant="link" size="sm" className="text-primary-600">
                  View All
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { symbol: "TCS", name: "TCS", price: "₹3,847.50", change: "+2.3%", positive: true },
                    { symbol: "INF", name: "Infosys", price: "₹1,865.40", change: "-1.1%", positive: false },
                    { symbol: "HCL", name: "HCL Tech", price: "₹1,456.80", change: "+0.7%", positive: true },
                  ].map((stock, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded text-white text-xs font-bold flex items-center justify-center ${
                          index === 0 ? 'bg-gradient-to-br from-blue-500 to-purple-600' :
                          index === 1 ? 'bg-gradient-to-br from-green-500 to-teal-600' :
                          'bg-gradient-to-br from-purple-500 to-pink-600'
                        }`}>
                          {stock.symbol.substring(0, 3)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900 dark:text-white">{stock.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{stock.price}</p>
                        </div>
                      </div>
                      <span className={`text-xs font-medium ${stock.positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                        {stock.change}
                      </span>
                    </div>
                  ))}
                </div>
                
                <Button className="w-full mt-4 bg-teal-500 hover:bg-teal-600 text-white">
                  <i className="fas fa-plus mr-2"></i>
                  Add More Stocks
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-400 p-4 rounded-lg">
          <div className="flex">
            <div className="flex-shrink-0">
              <i className="fas fa-exclamation-triangle text-amber-400"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm text-amber-700 dark:text-amber-300">
                <strong>Disclaimer:</strong> This platform provides informational content only. All stock screening is based on publicly available data and Islamic finance principles. This is not financial advice. Please consult with qualified financial advisors before making investment decisions.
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
