import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      {/* Navigation */}
      <nav className="border-b border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-teal-500 rounded-lg flex items-center justify-center">
                <i className="fas fa-mosque text-white text-lg"></i>
              </div>
              <h1 className="text-xl font-bold text-primary-600 dark:text-primary-400">HalalHelp</h1>
            </div>
            
            <Button 
              onClick={() => window.location.href = '/api/login'}
              className="bg-primary-600 hover:bg-primary-700 text-white"
            >
              <i className="fas fa-sign-in-alt mr-2"></i>
              Sign In
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-8">
            <Badge variant="secondary" className="mb-4">
              Trusted by 10,000+ Muslim Investors
            </Badge>
            <h1 className="text-5xl md:text-6xl font-bold text-slate-900 dark:text-white mb-6">
              Invest <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-teal-500">Halal</span>,
              <br />Grow with <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-500 to-primary-600">Confidence</span>
            </h1>
            <p className="text-xl text-slate-600 dark:text-slate-300 mb-8 max-w-3xl mx-auto">
              Discover 5,058+ Shariah-compliant stocks with AI-powered insights. 
              Build halal portfolios, calculate SIPs, and get personalized investment guidance.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button 
              size="lg" 
              onClick={() => window.location.href = '/api/login'}
              className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-4 text-lg"
            >
              <i className="fas fa-rocket mr-2"></i>
              Start Investing Halal
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="px-8 py-4 text-lg border-primary-200 hover:bg-primary-50 dark:border-primary-800 dark:hover:bg-primary-950"
            >
              <i className="fas fa-play mr-2"></i>
              Watch Demo
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-600 dark:text-primary-400 mb-2">5,058+</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Halal Stocks Screened</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-teal-600 dark:text-teal-400 mb-2">54.1%</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Market Coverage</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-600 dark:text-primary-400 mb-2">₹47L Cr</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Total Market Cap</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-teal-600 dark:text-teal-400 mb-2">10,000+</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Active Investors</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Everything You Need for Halal Investing
            </h2>
            <p className="text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
              From screening to portfolio management, we provide comprehensive tools 
              for Shariah-compliant investment decisions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-search text-teal-600 dark:text-teal-400 text-xl"></i>
                </div>
                <CardTitle>Smart Stock Screening</CardTitle>
                <CardDescription>
                  AI-powered screening of 5,058+ stocks based on authentic Shariah compliance rules
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-calculator text-primary-600 dark:text-primary-400 text-xl"></i>
                </div>
                <CardTitle>SIP Calculator</CardTitle>
                <CardDescription>
                  Plan your systematic investments with detailed projections and halal fund recommendations
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-star text-amber-600 dark:text-amber-400 text-xl"></i>
                </div>
                <CardTitle>Portfolio Tracking</CardTitle>
                <CardDescription>
                  Build and monitor multiple watchlists with real-time price updates and alerts
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-robot text-emerald-600 dark:text-emerald-400 text-xl"></i>
                </div>
                <CardTitle>AI Assistant</CardTitle>
                <CardDescription>
                  Get instant answers about compliance, stock analysis, and investment strategies
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-chart-line text-purple-600 dark:text-purple-400 text-xl"></i>
                </div>
                <CardTitle>Real-time Data</CardTitle>
                <CardDescription>
                  Live market data, price updates, and compliance status changes as they happen
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-red-100 dark:bg-red-900 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-shield-alt text-red-600 dark:text-red-400 text-xl"></i>
                </div>
                <CardTitle>Compliance Reports</CardTitle>
                <CardDescription>
                  Detailed audit trails and explanations for every compliance decision with sources
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
              How HalalHelp Works
            </h2>
            <p className="text-xl text-slate-600 dark:text-slate-300">
              Start your halal investment journey in three simple steps
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-600 to-teal-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-6">
                1
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">
                Explore Halal Stocks
              </h3>
              <p className="text-slate-600 dark:text-slate-300">
                Browse our comprehensive database of 5,058+ Shariah-compliant stocks with detailed screening results
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-primary-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-6">
                2
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">
                Build Your Portfolio
              </h3>
              <p className="text-slate-600 dark:text-slate-300">
                Create watchlists, calculate SIP investments, and get AI-powered recommendations for your goals
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-600 to-teal-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-6">
                3
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">
                Track & Optimize
              </h3>
              <p className="text-slate-600 dark:text-slate-300">
                Monitor your investments with real-time updates and get ongoing guidance to optimize your returns
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-primary-600 to-teal-500">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Start Your Halal Investment Journey?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Join thousands of Muslim investors who trust HalalHelp for their Shariah-compliant investment decisions.
          </p>
          <Button 
            size="lg" 
            onClick={() => window.location.href = '/api/login'}
            className="bg-white text-primary-600 hover:bg-primary-50 px-8 py-4 text-lg font-semibold"
          >
            <i className="fas fa-user-plus mr-2"></i>
            Get Started Free
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-primary-600 to-teal-500 rounded-lg flex items-center justify-center">
                  <i className="fas fa-mosque text-white text-sm"></i>
                </div>
                <span className="text-xl font-bold text-white">HalalHelp</span>
              </div>
              <p className="text-sm">
                Empowering Muslim investors with AI-driven Shariah-compliant investment tools.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4">Platform</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Stock Screening</a></li>
                <li><a href="#" className="hover:text-white transition-colors">SIP Calculator</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Portfolio Tracker</a></li>
                <li><a href="#" className="hover:text-white transition-colors">AI Assistant</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4">Resources</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Islamic Finance Guide</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Compliance Rules</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Research Reports</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API Documentation</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 mt-8 pt-8 text-center text-sm">
            <p>&copy; 2025 HalalHelp. All rights reserved. | This platform provides informational content only and is not financial advice.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
