import { useState } from "react";
import { useLocation } from "wouter";
import HalalBadge from "./halal-badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";

interface Quote {
  price: string | null;
  dayChangePercent: string | null;
  marketCap: string | null;
  peRatio: string | null;
  dividendYield: string | null;
}

interface Company {
  id: string;
  name: string;
  ticker: string;
  sector: string | null;
  halalStatus: string;
  quote?: Quote | null;
}

interface StockTableProps {
  data?: {
    companies: Company[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  isLoading?: boolean;
  onStockClick?: (stockId: string) => void;
  currentPage?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  showFilters?: boolean;
  compact?: boolean;
}

export default function StockTable({
  data,
  isLoading,
  onStockClick,
  currentPage = 1,
  pageSize = 25,
  onPageChange,
  showFilters = true,
  compact = false
}: StockTableProps) {
  const [location, setLocation] = useLocation();
  const [selectedStocks, setSelectedStocks] = useState<Set<string>>(new Set());

  const handleStockClick = (stockId: string) => {
    if (onStockClick) {
      onStockClick(stockId);
    } else {
      setLocation(`/stocks/${stockId}`);
    }
  };

  const handleSelectStock = (stockId: string, checked: boolean) => {
    const newSelected = new Set(selectedStocks);
    if (checked) {
      newSelected.add(stockId);
    } else {
      newSelected.delete(stockId);
    }
    setSelectedStocks(newSelected);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked && data?.companies) {
      setSelectedStocks(new Set(data.companies.map(c => c.id)));
    } else {
      setSelectedStocks(new Set());
    }
  };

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

  const getCompanyLogo = (ticker: string, index: number) => {
    const colors = [
      'from-blue-500 to-purple-600',
      'from-green-500 to-teal-600', 
      'from-purple-500 to-pink-600',
      'from-orange-500 to-red-600',
      'from-indigo-500 to-blue-600',
      'from-teal-500 to-green-600'
    ];
    const colorClass = colors[index % colors.length];
    
    return (
      <div className={`company-logo bg-gradient-to-br ${colorClass}`}>
        {ticker.substring(0, 3)}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="h-16 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!data || !data.companies || data.companies.length === 0) {
    return (
      <div className="text-center py-12">
        <i className="fas fa-search text-slate-400 text-4xl mb-4"></i>
        <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
          No Stocks Found
        </h3>
        <p className="text-slate-600 dark:text-slate-400">
          Try adjusting your filters or search criteria
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 dark:bg-slate-700">
            <tr>
              {!compact && (
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  <Checkbox
                    checked={selectedStocks.size === data.companies.length && data.companies.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                </th>
              )}
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-700 dark:hover:text-slate-200">
                Company <i className="fas fa-sort ml-1"></i>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Symbol
              </th>
              {!compact && (
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Sector
                </th>
              )}
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-700 dark:hover:text-slate-200">
                Price <i className="fas fa-sort ml-1"></i>
              </th>
              {!compact && (
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-700 dark:hover:text-slate-200">
                  Market Cap <i className="fas fa-sort ml-1"></i>
                </th>
              )}
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
            {data.companies.map((company, index) => {
              const quote = company.quote;
              const changeInfo = formatChangePercent(quote?.dayChangePercent);
              
              return (
                <tr key={company.id} className="hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                  {!compact && (
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Checkbox
                        checked={selectedStocks.has(company.id)}
                        onCheckedChange={(checked) => handleSelectStock(company.id, checked as boolean)}
                      />
                    </td>
                  )}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <HalalBadge status={company.halalStatus} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getCompanyLogo(company.ticker, index)}
                      <div className="ml-3">
                        <button
                          onClick={() => handleStockClick(company.id)}
                          className="text-sm font-medium text-slate-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 text-left"
                        >
                          {company.name}
                        </button>
                        <div className="text-sm text-slate-500 dark:text-slate-400">
                          {company.sector || 'N/A'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant="outline" className="font-mono">
                      {company.ticker}
                    </Badge>
                  </td>
                  {!compact && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                      {company.sector || 'N/A'}
                    </td>
                  )}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-slate-900 dark:text-white">
                      {formatPrice(quote?.price)}
                    </div>
                    <div className={`text-sm ${changeInfo.isPositive ? 'price-positive' : 'price-negative'}`}>
                      {changeInfo.formatted} {changeInfo.isPositive ? '↗' : '↘'}
                    </div>
                  </td>
                  {!compact && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 dark:text-white">
                      {formatMarketCap(quote?.marketCap)}
                    </td>
                  )}
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button 
                      className={`${company.halalStatus === 'compliant' ? 'text-teal-600 hover:text-teal-900 dark:hover:text-teal-400' : 'text-slate-400 cursor-not-allowed'}`}
                      title={company.halalStatus === 'compliant' ? "Add to Watchlist" : "Not Available for Non-Halal"}
                      disabled={company.halalStatus !== 'compliant'}
                    >
                      <i className="fas fa-star"></i>
                    </button>
                    <button 
                      onClick={() => handleStockClick(company.id)}
                      className="text-primary-600 hover:text-primary-900 dark:hover:text-primary-400" 
                      title="View Details"
                    >
                      <i className="fas fa-external-link-alt"></i>
                    </button>
                    <button 
                      className={`${company.halalStatus === 'compliant' ? 'text-slate-600 hover:text-slate-900 dark:hover:text-slate-400' : 'text-slate-400 cursor-not-allowed'}`}
                      title={company.halalStatus === 'compliant' ? "SIP Calculator" : "Not Available for Non-Halal"}
                      disabled={company.halalStatus !== 'compliant'}
                    >
                      <i className="fas fa-calculator"></i>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!compact && data.totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 dark:border-slate-700">
          <div className="text-sm text-slate-500 dark:text-slate-400">
            Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, data.total)} of {data.total} entries
          </div>
          <div className="flex space-x-1">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => onPageChange && onPageChange(currentPage - 1)}
              disabled={currentPage <= 1}
            >
              Previous
            </Button>
            
            {[...Array(Math.min(5, data.totalPages))].map((_, i) => {
              const pageNum = Math.max(1, currentPage - 2) + i;
              if (pageNum > data.totalPages) return null;
              
              return (
                <Button
                  key={pageNum}
                  variant={pageNum === currentPage ? "default" : "outline"}
                  size="sm"
                  onClick={() => onPageChange && onPageChange(pageNum)}
                >
                  {pageNum}
                </Button>
              );
            })}
            
            {data.totalPages > 5 && currentPage < data.totalPages - 2 && (
              <>
                <span className="px-3 py-2 text-sm text-slate-500 dark:text-slate-400">...</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPageChange && onPageChange(data.totalPages)}
                >
                  {data.totalPages}
                </Button>
              </>
            )}
            
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => onPageChange && onPageChange(currentPage + 1)}
              disabled={currentPage >= data.totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
