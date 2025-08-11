import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

interface StockFiltersProps {
  filters: {
    halalStatus: string;
    sector: string;
    search: string;
    marketCap: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
  };
  onFilterChange: (filters: Partial<StockFiltersProps['filters']>) => void;
  totalResults: number;
}

export default function StockFilters({ filters, onFilterChange, totalResults }: StockFiltersProps) {
  const [localSearch, setLocalSearch] = useState(filters.search);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange({ search: localSearch });
  };

  const handleReset = () => {
    setLocalSearch('');
    onFilterChange({
      halalStatus: 'all',
      sector: '',
      search: '',
      marketCap: '',
      sortBy: 'name',
      sortOrder: 'asc'
    });
  };

  const sectors = [
    'Technology',
    'Healthcare',
    'Financial Services',
    'Consumer Goods',
    'Energy',
    'Automotive',
    'Real Estate',
    'Manufacturing',
    'Telecommunications',
    'Construction',
    'Mining',
    'Trading',
    'Others'
  ];

  return (
    <Card className="border-slate-200 dark:border-slate-700">
      <CardContent className="p-6">
        <div className="flex flex-wrap items-center gap-4">
          {/* Search */}
          <div className="flex-1 min-w-64">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Search Stocks
            </label>
            <form onSubmit={handleSearchSubmit} className="relative">
              <Input
                type="text"
                placeholder="Search by company name or symbol..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400"></i>
            </form>
          </div>

          {/* Halal Status Filter */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Halal Status
            </label>
            <Select 
              value={filters.halalStatus} 
              onValueChange={(value) => onFilterChange({ halalStatus: value })}
            >
              <SelectTrigger className="w-[180px] py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stocks</SelectItem>
                <SelectItem value="compliant">Halal Compliant</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="non_compliant">Non-Compliant</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Sector Filter */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Sector
            </label>
            <Select 
              value={filters.sector} 
              onValueChange={(value) => onFilterChange({ sector: value })}
            >
              <SelectTrigger className="w-[180px] py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600">
                <SelectValue placeholder="All Sectors" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Sectors</SelectItem>
                {sectors.map((sector) => (
                  <SelectItem key={sector} value={sector}>
                    {sector}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Market Cap Filter */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Market Cap
            </label>
            <Select 
              value={filters.marketCap} 
              onValueChange={(value) => onFilterChange({ marketCap: value })}
            >
              <SelectTrigger className="w-[200px] py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600">
                <SelectValue placeholder="All Caps" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Caps</SelectItem>
                <SelectItem value="large">Large Cap ({'>'}₹20,000 Cr)</SelectItem>
                <SelectItem value="mid">Mid Cap (₹5,000-20,000 Cr)</SelectItem>
                <SelectItem value="small">Small Cap ({'<'}₹5,000 Cr)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Sort Options */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Sort By
            </label>
            <div className="flex space-x-2">
              <Select 
                value={filters.sortBy} 
                onValueChange={(value) => onFilterChange({ sortBy: value })}
              >
                <SelectTrigger className="w-[140px] py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="ticker">Symbol</SelectItem>
                  <SelectItem value="sector">Sector</SelectItem>
                  <SelectItem value="price">Price</SelectItem>
                  <SelectItem value="marketCap">Market Cap</SelectItem>
                </SelectContent>
              </Select>
              
              <Button
                variant="outline"
                size="icon"
                onClick={() => onFilterChange({ 
                  sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc' 
                })}
                className="py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600"
              >
                <i className={`fas fa-sort-${filters.sortOrder === 'asc' ? 'up' : 'down'}`}></i>
              </Button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-2">
            <Button 
              onClick={handleSearchSubmit}
              className="px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              <i className="fas fa-filter mr-2"></i>
              Apply Filters
            </Button>
            <Button 
              variant="outline"
              onClick={handleReset}
              className="px-4 py-3 bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-500 transition-colors"
            >
              <i className="fas fa-undo mr-2"></i>
              Reset
            </Button>
          </div>
        </div>

        {/* Results Summary */}
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {totalResults.toLocaleString()} stocks found
              {filters.halalStatus === 'compliant' && ' (Halal only)'}
              {filters.sector && ` in ${filters.sector}`}
              {filters.search && ` matching "${filters.search}"`}
            </p>
            
            {(filters.search || filters.sector || filters.halalStatus !== 'all' || filters.marketCap) && (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-slate-500 dark:text-slate-400">Active filters:</span>
                <div className="flex space-x-1">
                  {filters.halalStatus !== 'all' && (
                    <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200">
                      {filters.halalStatus === 'compliant' ? 'Halal' : 
                       filters.halalStatus === 'non_compliant' ? 'Non-Halal' : 'Under Review'}
                    </span>
                  )}
                  {filters.sector && (
                    <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200">
                      {filters.sector}
                    </span>
                  )}
                  {filters.marketCap && (
                    <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                      {filters.marketCap === 'large' ? 'Large Cap' : 
                       filters.marketCap === 'mid' ? 'Mid Cap' : 'Small Cap'}
                    </span>
                  )}
                  {filters.search && (
                    <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-200">
                      "{filters.search}"
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
