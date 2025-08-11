import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Navigation from "@/components/layout/navigation";
import StockTable from "@/components/stocks/stock-table";
import StockFilters from "@/components/stocks/stock-filters";
import ConversationalAssistant from "@/components/chat/conversational-assistant";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

interface StockFilters {
  halalStatus: string;
  sector: string;
  search: string;
  marketCap: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

export default function Stocks() {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(25);
  const [filters, setFilters] = useState<StockFilters>({
    halalStatus: 'all',
    sector: '',
    search: '',
    marketCap: '',
    sortBy: 'name',
    sortOrder: 'asc'
  });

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

  const { data: stocksData, isLoading: stocksLoading, error } = useQuery({
    queryKey: ['/api/stocks', {
      ...filters,
      page: currentPage,
      limit: pageSize
    }],
    enabled: isAuthenticated,
  });

  const { data: stats } = useQuery({
    queryKey: ['/api/stats'],
    enabled: isAuthenticated,
  });

  const handleFilterChange = (newFilters: Partial<StockFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setCurrentPage(1); // Reset to first page when filters change
  };

  const handleStockClick = (stockId: string) => {
    setLocation(`/stocks/${stockId}`);
  };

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
            Stock Listings
          </h2>
          <p className="text-slate-600 dark:text-slate-300">
            Browse {stats?.totalStocks?.toLocaleString() || '5,058'} stocks with {stats?.halalCount?.toLocaleString() || '2,734'} Shariah-compliant options
          </p>
        </div>

        {/* Filters */}
        <StockFilters 
          filters={filters}
          onFilterChange={handleFilterChange}
          totalResults={stocksData?.total || 0}
        />

        {/* Stock Table */}
        <Card className="border-slate-200 dark:border-slate-700 mt-8">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>
              {filters.halalStatus === 'compliant' ? 'Halal Stocks' : 
               filters.halalStatus === 'non_compliant' ? 'Non-Halal Stocks' :
               filters.halalStatus === 'under_review' ? 'Under Review' : 'All Stocks'}
            </CardTitle>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm">
                <i className="fas fa-download mr-1"></i>
                Export CSV
              </Button>
              <Button size="sm" className="bg-teal-500 hover:bg-teal-600 text-white">
                <i className="fas fa-plus mr-1"></i>
                Add to Watchlist
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {error ? (
              <div className="text-center py-8">
                <i className="fas fa-exclamation-triangle text-amber-500 text-3xl mb-4"></i>
                <p className="text-slate-600 dark:text-slate-400 mb-4">
                  Failed to load stocks. Please try again.
                </p>
                <Button onClick={() => window.location.reload()}>
                  Retry
                </Button>
              </div>
            ) : (
              <StockTable 
                data={stocksData} 
                isLoading={stocksLoading}
                onStockClick={handleStockClick}
                currentPage={currentPage}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
                showFilters={false}
              />
            )}
          </CardContent>
        </Card>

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
