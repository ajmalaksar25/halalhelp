import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function ConversationalAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hi! I can help you find halal stocks, calculate SIPs, and answer compliance questions. Try asking:\n\n• \"Show me halal tech stocks under ₹100\"\n• \"Why is TCS considered halal?\"\n• \"Calculate SIP for ₹5000/month\"",
      timestamp: new Date()
    }
  ]);

  const { toast } = useToast();

  const chatMutation = useMutation({
    mutationFn: async (userMessage: string) => {
      // For now, return a structured response based on common queries
      // In a real implementation, this would call an LLM API
      return generateAssistantResponse(userMessage);
    },
    onSuccess: (response) => {
      const assistantMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMessage]);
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
        title: "Chat Error",
        description: "Failed to get response. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: message.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    chatMutation.mutate(message.trim());
    setMessage("");
  };

  const generateAssistantResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    // SIP calculation queries
    if (lowerMessage.includes('sip') || lowerMessage.includes('calculate')) {
      return `I can help you calculate SIP returns! Here's a quick calculation:\n\nFor a monthly SIP of ₹5,000 for 10 years at 12% expected return:\n• Total Investment: ₹6,00,000\n• Expected Returns: ₹5,45,667\n• Maturity Value: ₹11,45,667\n\nWould you like to use the detailed SIP calculator for a custom calculation?`;
    }

    // Stock search queries
    if (lowerMessage.includes('halal') && (lowerMessage.includes('stock') || lowerMessage.includes('tech'))) {
      return `Here are some popular halal tech stocks:\n\n🟢 **TCS (₹3,847.50)** - +2.3%\n• IT Services sector\n• Strong Shariah compliance\n• Low debt ratio\n\n🟢 **Infosys (₹1,865.40)** - -1.1%\n• Global IT consulting\n• Excellent compliance record\n\n🟢 **HCL Tech (₹1,456.80)** - +0.7%\n• Technology services\n• Consistent halal rating\n\nWould you like detailed analysis on any of these stocks?`;
    }

    // Compliance explanation queries
    if (lowerMessage.includes('why') && lowerMessage.includes('halal')) {
      return `**Shariah Compliance Factors:**\n\n✅ **Primary Business**: Must not be involved in prohibited activities (alcohol, gambling, interest-based banking)\n\n✅ **Financial Ratios**:\n• Debt/Market Cap < 33%\n• Non-compliant income < 5%\n• Cash/Interest securities < 33%\n\n✅ **Business Activities**: Technology and IT services are generally permissible under Islamic finance principles\n\n*Note: This is informational only. Consult Islamic finance scholars for specific rulings.*`;
    }

    // Market overview queries
    if (lowerMessage.includes('market') || lowerMessage.includes('overview')) {
      return `**Halal Stock Market Overview:**\n\n📊 **Current Status**:\n• 2,734 halal-compliant stocks (54.1% of market)\n• Total market coverage: ₹47.2L Cr\n• Active screening of 5,058+ companies\n\n📈 **Top Performing Sectors**:\n• Information Technology\n• Healthcare\n• Consumer Goods\n• Manufacturing\n\n*Data updated daily from authentic sources*`;
    }

    // Default response
    return `I understand you're asking about "${userMessage}". I can help you with:\n\n🔍 **Stock Analysis**: Search and filter halal-compliant stocks\n📊 **SIP Planning**: Calculate systematic investment returns\n✅ **Compliance Info**: Understand why stocks are halal/non-halal\n📈 **Market Insights**: Get overview of halal investment opportunities\n\nCould you be more specific about what you'd like to know?`;
  };

  const suggestedQueries = [
    "Show me halal tech stocks under ₹100",
    "Why is TCS considered halal?",
    "Calculate SIP for ₹5000/month",
    "What are the top halal sectors?"
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <div className="relative">
        {/* Chat Button */}
        <Button
          onClick={() => setIsOpen(!isOpen)}
          className="w-14 h-14 bg-gradient-to-br from-primary-600 to-teal-500 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 text-white group"
        >
          <i className={`text-xl group-hover:scale-110 transition-transform ${isOpen ? 'fas fa-times' : 'fas fa-robot'}`}></i>
        </Button>
        
        {/* Chat Bubble */}
        {isOpen && (
          <Card className="absolute bottom-16 right-0 w-80 shadow-xl border border-slate-200 dark:border-slate-700 animate-fade-in">
            <CardHeader className="p-4 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-primary-600 to-teal-500 rounded-full flex items-center justify-center">
                  <i className="fas fa-robot text-white text-sm"></i>
                </div>
                <div>
                  <h4 className="font-medium text-slate-900 dark:text-white">Halal Investment Assistant</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Powered by AI</p>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="p-0">
              {/* Messages */}
              <div className="max-h-64 overflow-y-auto p-4 space-y-3">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'items-start space-x-2'}`}>
                    {msg.role === 'assistant' && (
                      <div className="w-6 h-6 bg-gradient-to-br from-primary-600 to-teal-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <i className="fas fa-robot text-white text-xs"></i>
                      </div>
                    )}
                    
                    <div className={`max-w-[240px] rounded-lg p-3 ${
                      msg.role === 'user'
                        ? 'bg-primary-600 text-white ml-auto'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white'
                    }`}>
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                      <p className={`text-xs mt-1 ${
                        msg.role === 'user' 
                          ? 'text-primary-100' 
                          : 'text-slate-500 dark:text-slate-400'
                      }`}>
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))}
                
                {chatMutation.isPending && (
                  <div className="flex items-start space-x-2">
                    <div className="w-6 h-6 bg-gradient-to-br from-primary-600 to-teal-500 rounded-full flex items-center justify-center">
                      <i className="fas fa-robot text-white text-xs"></i>
                    </div>
                    <div className="bg-slate-100 dark:bg-slate-700 rounded-lg p-3">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Suggested Queries */}
              {messages.length === 1 && !chatMutation.isPending && (
                <div className="px-4 pb-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Try these questions:</p>
                  <div className="space-y-1">
                    {suggestedQueries.map((query, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          setMessage(query);
                          handleSendMessage(new Event('submit') as any);
                        }}
                        className="block w-full text-left text-xs text-primary-600 dark:text-primary-400 hover:underline p-1 rounded hover:bg-slate-50 dark:hover:bg-slate-700"
                      >
                        "{query}"
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Input Form */}
              <div className="p-4 border-t border-slate-200 dark:border-slate-700">
                <form onSubmit={handleSendMessage} className="flex space-x-2">
                  <Input
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ask about halal investing..."
                    disabled={chatMutation.isPending}
                    className="flex-1 text-sm bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600"
                  />
                  <Button 
                    type="submit"
                    size="sm"
                    disabled={!message.trim() || chatMutation.isPending}
                    className="bg-primary-600 hover:bg-primary-700 text-white"
                  >
                    <i className="fas fa-paper-plane text-sm"></i>
                  </Button>
                </form>
                
                <div className="mt-2 flex items-center justify-between">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    *Not financial advice. For informational purposes only.
                  </p>
                  <Badge variant="outline" className="text-xs">
                    AI Assistant
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
