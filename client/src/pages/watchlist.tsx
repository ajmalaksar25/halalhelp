import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Navigation from "@/components/layout/navigation";
import HalalBadge from "@/components/stocks/halal-badge";
import ConversationalAssistant from "@/components/chat/conversational-assistant";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Watchlist() {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  
  const [selectedWatchlist, setSelectedWatchlist] = useState<string | null>(null);
  const [newWatchlistName, setNewWatchlistName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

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

  const { data: watchlists, isLoading: watchlistsLoading } = useQuery({
    queryKey: ['/api/watchlists'],
    enabled: isAuthenticated,
  });

  const { data: watchlistDetails } = useQuery({
    queryKey: ['/api/watchlists', selectedWatchlist],
    enabled: isAuthenticated && !!selectedWatchlist,
  });

  const { data: searchResults } = useQuery({
    queryKey: ['/api/search', { q: searchQuery, type: 'companies' }],
    enabled: isAuthenticated && searchQuery.length > 2,
  });

  const createWatchlistMutation = useMutation({
    mutationFn: async (name: string) => {
      const response = await apiRequest('POST', '/api/watchlists', {
        name,
        description: `Created on ${new Date().toLocaleDateString()}`
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Watchlist Created",
        description: "Your new watchlist has been created successfully.",
      });
      setNewWatchlistName('');
      queryClient.invalidateQueries({ queryKey: ['/api/watchlists'] });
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
        title: "Creation Failed",
        description: "Failed to create watchlist. Please try again.",
        variant: "destructive",
      });
    },
  });

  const addToWatchlistMutation = useMutation({
    mutationFn: async ({ watchlistId, companyId }: { watchlistId: string; companyId: string }) => {
      const response = await apiRequest('POST', `/api/watchlists/${watchlistId}/items`, {
        companyId
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Stock Added",
        description: "Stock has been added to your watchlist.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/watchlists', selectedWatchlist] });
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
        title: "Addition Failed",
        description: "Failed to add stock to watchlist. Please try again.",
        variant: "destructive",
      });
    },
  });

  const removeFromWatchlistMutation = useMutation({
    mutationFn: async ({ watchlistId, companyId }: { watchlistId: string; companyId: string }) => {
      await apiRequest('DELETE', `/api/watchlists/${watchlistId}/items/${companyId}`);
    },
    onSuccess: () => {
      toast({
        title: "Stock Removed",
        description: "Stock has been removed from your watchlist.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/watchlists', selectedWatchlist] });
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
        title: "Removal Failed",
        description: "Failed to remove stock from watchlist. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (watchlists && watchlists.length > 0 && !selectedWatchlist) {
      // Select first watchlist by default
      setSelectedWatchlist(watchlists[0].id);
    }
  }, [watchlists, selectedWatchlist]);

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

  const formatPrice = (price: string | null) => {
    if (!price) return 'N/A';
    return `₹${parseFloat(price).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  };

  const formatChangePercent = (change: string | null) => {
    if (!change) return { formatted: '0.00%', isPositive: true };
    const num = parseFloat(change);
    return {
      formatted: `${num > 0 ? '+' : ''}${num.toFixed(2)}%`,
      isPositive: num >= 0
    };
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            My Watchlists
          </h2>
          <p className="text-slate-600 dark:text-slate-300">
            Track your favorite halal stocks and monitor their performance
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Watchlist Sidebar */}
          <div>
            <Card className="border-slate-200 dark:border-slate-700">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Watchlists</CardTitle>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <i className="fas fa-plus mr-1"></i>
                      New
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create New Watchlist</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 pt-4">
                      <Input
                        placeholder="Watchlist name"
                        value={newWatchlistName}
                        onChange={(e) => setNewWatchlistName(e.target.value)}
                      />
                      <Button 
                        onClick={() => createWatchlistMutation.mutate(newWatchlistName)}
                        disabled={!newWatchlistName.trim() || createWatchlistMutation.isPending}
                        className="w-full"
                      >
                        {createWatchlistMutation.isPending ? 'Creating...' : 'Create Watchlist'}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                {watchlistsLoading ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-10 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"></div>
                    ))}
                  </div>
                ) : watchlists && watchlists.length > 0 ? (
                  <div className="space-y-2">
                    {watchlists.map((watchlist) => (
                      <button
                        key={watchlist.id}
                        onClick={() => setSelectedWatchlist(watchlist.id)}
                        className={`w-full text-left p-3 rounded-lg transition-colors ${
                          selectedWatchlist === watchlist.id
                            ? 'bg-primary-100 dark:bg-primary-900 text-primary-900 dark:text-primary-100'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{watchlist.name}</span>
                          {watchlist.isDefault && (
                            <Badge variant="secondary" className="text-xs">Default</Badge>
                          )}
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                          {new Date(watchlist.createdAt!).toLocaleDateString()}
                        </p>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <i className="fas fa-star text-slate-400 text-2xl mb-2"></i>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      No watchlists yet
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Add Stocks */}
            <Card className="border-slate-200 dark:border-slate-700">
              <CardHeader>
                <CardTitle>Add Stocks to Watchlist</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Input
                    placeholder="Search stocks to add..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full"
                  />
                  
                  {searchResults && searchResults.length > 0 && (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {searchResults.map((stock) => (
                        <div key={stock.id} className="flex items-center justify-between p-3 border border-slate-200 dark:border-slate-700 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                              {stock.ticker.substring(0, 3)}
                            </div>
                            <div>
                              <h4 className="font-medium text-slate-900 dark:text-white">{stock.name}</h4>
                              <div className="flex items-center space-x-2">
                                <Badge variant="outline" className="font-mono text-xs">{stock.ticker}</Badge>
                                <HalalBadge status={stock.halalStatus} />
                              </div>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => selectedWatchlist && addToWatchlistMutation.mutate({
                              watchlistId: selectedWatchlist,
                              companyId: stock.id
                            })}
                            disabled={!selectedWatchlist || addToWatchlistMutation.isPending}
                          >
                            <i className="fas fa-plus mr-1"></i>
                            Add
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Watchlist Items */}
            <Card className="border-slate-200 dark:border-slate-700">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>
                  {watchlistDetails ? watchlistDetails.name : 'Select a Watchlist'}
                </CardTitle>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    <i className="fas fa-download mr-1"></i>
                    Export
                  </Button>
                  <Button size="sm" className="bg-teal-500 hover:bg-teal-600 text-white">
                    <i className="fas fa-chart-line mr-1"></i>
                    Analyze
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {!selectedWatchlist ? (
                  <div className="text-center py-8">
                    <i className="fas fa-arrow-left text-slate-400 text-3xl mb-4"></i>
                    <p className="text-slate-600 dark:text-slate-400">
                      Select a watchlist from the sidebar to view stocks
                    </p>
                  </div>
                ) : watchlistDetails && watchlistDetails.items && watchlistDetails.items.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-50 dark:bg-slate-700">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                            Stock
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                            Price
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                            Change
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                        {watchlistDetails.items.map((item) => {
                          const quote = item.quote;
                          const changeInfo = formatChangePercent(quote?.dayChangePercent);
                          
                          return (
                            <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center space-x-3">
                                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                                    {item.company.ticker.substring(0, 3)}
                                  </div>
                                  <div>
                                    <button
                                      onClick={() => setLocation(`/stocks/${item.company.id}`)}
                                      className="text-sm font-medium text-slate-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400"
                                    >
                                      {item.company.name}
                                    </button>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 font-mono">
                                      {item.company.ticker}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-slate-900 dark:text-white">
                                  {formatPrice(quote?.price)}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className={`text-sm font-medium ${changeInfo.isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                                  {changeInfo.formatted} {changeInfo.isPositive ? '↗' : '↘'}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <HalalBadge status={item.company.halalStatus} />
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                <button 
                                  onClick={() => setLocation(`/stocks/${item.company.id}`)}
                                  className="text-primary-600 hover:text-primary-900 dark:hover:text-primary-400" 
                                  title="View Details"
                                >
                                  <i className="fas fa-external-link-alt"></i>
                                </button>
                                <button 
                                  onClick={() => removeFromWatchlistMutation.mutate({
                                    watchlistId: selectedWatchlist!,
                                    companyId: item.company.id
                                  })}
                                  className="text-red-600 hover:text-red-900 dark:hover:text-red-400" 
                                  title="Remove from Watchlist"
                                  disabled={removeFromWatchlistMutation.isPending}
                                >
                                  <i className="fas fa-trash"></i>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <i className="fas fa-star text-slate-400 text-3xl mb-4"></i>
                    <p className="text-slate-600 dark:text-slate-400">
                      No stocks in this watchlist yet
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-500">
                      Search and add stocks using the search box above
                    </p>
                  </div>
                )}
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
                <strong>Disclaimer:</strong> Watchlists are for tracking purposes only. Past performance does not guarantee future results. Please conduct your own research and consult with qualified financial advisors before making investment decisions.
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
