import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Search, 
  BookOpen, 
  Newspaper, 
  GraduationCap,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
  BarChart3,
  PieChart,
  Info,
  HelpCircle,
  Zap,
  Activity,
  Target,
  ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  Bar,
  ComposedChart,
  Cell,
  ReferenceLine
} from 'recharts';
import { analyzeStock, getMarketNews, getMarketPulse, StockAnalysis, MarketPulse } from './services/gemini';
import { cn } from './lib/utils';
import { Onboarding } from './components/Onboarding';
import { LessonModal } from './components/LessonModal';

// Mock historical data for the chart with OHLC for wicks - increased to 40 points
const generateMockHistory = (basePrice: number) => {
  return Array.from({ length: 40 }, (_, i) => {
    const open = basePrice * (1 + (Math.random() * 0.06 - 0.03));
    const close = open * (1 + (Math.random() * 0.03 - 0.015));
    const high = Math.max(open, close) * (1 + Math.random() * 0.015);
    const low = Math.min(open, close) * (1 - Math.random() * 0.015);
    return {
      time: i,
      open,
      close,
      high,
      low,
      price: close,
      wick: [low, high],
      body: [Math.min(open, close), Math.max(open, close)]
    };
  });
};

const TOP_10_COMPANIES = [
  { symbol: 'DVN', name: 'Devon Energy (OKC)' },
  { symbol: 'OKE', name: 'ONEOK (Tulsa)' },
  { symbol: 'WMB', name: 'Williams Cos. (Tulsa)' },
  { symbol: 'PAYC', name: 'Paycom (OKC)' },
  { symbol: 'CHK', name: 'Chesapeake Energy (OKC)' },
  { symbol: 'HP', name: 'Helmerich & Payne (Tulsa)' },
  { symbol: 'BOKF', name: 'BOK Financial (Tulsa)' },
  { symbol: 'OGE', name: 'OGE Energy (OKC)' },
  { symbol: 'AAL', name: 'American Airlines (Tulsa Base)' },
  { symbol: 'BA', name: 'Boeing (OKC Base)' }
];

export default function App() {
  const [searchSymbol, setSearchSymbol] = useState('');
  const [analysis, setAnalysis] = useState<StockAnalysis | null>(null);
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [newsLoading, setNewsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newsError, setNewsError] = useState<boolean>(false);
  const [marketPulse, setMarketPulse] = useState<MarketPulse[]>([]);
  const [pulseLoading, setPulseLoading] = useState<boolean>(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showWicks, setShowWicks] = useState(false);
  const [lessonOpen, setLessonOpen] = useState(false);
  const [currentLesson, setCurrentLesson] = useState<'portfolio' | 'risk' | null>(null);

  // Calculator State
  const [investAmount, setInvestAmount] = useState<number>(1000);
  const [timePeriod, setTimePeriod] = useState<'oneYear' | 'fiveYear' | 'tenYear'>('oneYear');

  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem('soonerstock_onboarding_seen');
    if (!hasSeenOnboarding) {
      setShowOnboarding(true);
    }
    fetchInitialData();
  }, []);

  const completeOnboarding = () => {
    localStorage.setItem('soonerstock_onboarding_seen', 'true');
    setShowOnboarding(false);
  };

  const fetchInitialData = async () => {
    fetchNews();
    fetchMarketPulse();
    handleSearch('DVN');
  };

  const fetchMarketPulse = async () => {
    setPulseLoading(true);
    try {
      const stats = await getMarketPulse();
      setMarketPulse(stats);
    } catch (error) {
      console.error("Error fetching market pulse:", error);
    } finally {
      setPulseLoading(false);
    }
  };

  const fetchNews = async () => {
    setNewsLoading(true);
    setNewsError(false);
    
    // Add a timeout to prevent indefinite loading
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error("News fetch timed out")), 15000)
    );

    try {
      const newsData = await Promise.race([getMarketNews(), timeoutPromise]);
      setNews(newsData as any[]);
    } catch (err) {
      console.error("News fetch error:", err);
      setNewsError(true);
    } finally {
      setNewsLoading(false);
    }
  };

  const handleSearch = async (symbol: string = searchSymbol) => {
    if (!symbol) return;
    setLoading(true);
    setError(null);
    try {
      const result = await analyzeStock(symbol.toUpperCase(), investAmount);
      setAnalysis(result);
    } catch (err) {
      setError("Failed to analyze stock. Please check the symbol and try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const calculateReturn = () => {
    if (!analysis) return { total: 0, profit: 0, percent: 0 };
    const returnPercent = analysis.historicalReturns[timePeriod];
    const total = investAmount * (1 + returnPercent / 100);
    const profit = total - investAmount;
    return { total, profit, percent: returnPercent };
  };

  const openLesson = (type: 'portfolio' | 'risk') => {
    setCurrentLesson(type);
    setLessonOpen(true);
  };

  const returnData = calculateReturn();

  const getSignalColor = (signal: string) => {
    if (signal.includes('Strong Buy')) return 'bg-emerald-600 text-white';
    if (signal.includes('Buy')) return 'bg-emerald-100 text-emerald-700';
    if (signal.includes('Strong Sell')) return 'bg-rose-600 text-white';
    if (signal.includes('Sell')) return 'bg-rose-100 text-rose-700';
    return 'bg-slate-100 text-slate-700';
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <AnimatePresence>
        {showOnboarding && <Onboarding onComplete={completeOnboarding} />}
        <LessonModal 
          isOpen={lessonOpen} 
          onClose={() => setLessonOpen(false)} 
          lessonType={currentLesson} 
        />
      </AnimatePresence>

      {/* Header */}
      <header className="bg-ou-crimson text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white p-2 rounded-lg">
              <GraduationCap className="text-ou-crimson w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">SoonerStock Companion</h1>
              <p className="text-ou-cream/80 text-sm font-medium">Price College of Business | OU</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative w-full md:w-80">
              <input
                type="text"
                placeholder="Search Symbol (e.g. AAPL, TSLA)"
                className="w-full bg-white/10 border border-white/20 rounded-full py-2 pl-10 pr-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-ou-cream/50 transition-all"
                value={searchSymbol}
                onChange={(e) => setSearchSymbol(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
              <Search className="absolute left-3 top-2.5 text-white/50 w-5 h-5" />
              <button 
                onClick={() => handleSearch()}
                disabled={loading}
                className="absolute right-2 top-1.5 bg-ou-cream text-ou-crimson px-4 py-1 rounded-full text-sm font-bold hover:bg-white transition-colors disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Analyze'}
              </button>
            </div>
            <button 
              onClick={() => setShowOnboarding(true)}
              className="p-2 text-ou-cream hover:bg-white/10 rounded-full transition-colors"
              title="Help & Onboarding"
            >
              <HelpCircle className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center gap-3">
            <Info className="w-5 h-5" />
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Analysis Area */}
          <div className="lg:col-span-2 space-y-8">
            {analysis && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden"
              >
                <div className="p-6 border-b border-slate-100 flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold text-ou-crimson bg-ou-crimson/10 px-2 py-0.5 rounded">
                        {analysis.symbol}
                      </span>
                      <h2 className="text-2xl font-bold text-slate-900">{analysis.name}</h2>
                    </div>
                    <div className="flex items-baseline gap-3">
                      <span className="text-4xl font-bold text-slate-900">${analysis.currentPrice.toFixed(2)}</span>
                      <div className={cn(
                        "flex items-center font-semibold",
                        analysis.change >= 0 ? "text-emerald-600" : "text-rose-600"
                      )}>
                        {analysis.change >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                        {analysis.change >= 0 ? '+' : ''}{analysis.change.toFixed(2)} ({analysis.changePercent.toFixed(2)}%)
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <button 
                      onClick={() => setShowWicks(!showWicks)}
                      className={cn(
                        "flex items-center gap-2 px-3 py-1 rounded-lg text-xs font-bold transition-all border",
                        showWicks 
                          ? "bg-ou-crimson text-white border-ou-crimson shadow-sm" 
                          : "bg-white text-slate-600 border-slate-200 hover:border-ou-crimson hover:text-ou-crimson"
                      )}
                    >
                      <Zap className={cn("w-3 h-3", showWicks ? "fill-current" : "")} />
                      {showWicks ? "Wicks On" : "Wicks Off"}
                    </button>
                  </div>
                </div>

                <div className="p-6">
                  {/* Chart Section */}
                  <div className="h-64 w-full mb-8">
                    <ResponsiveContainer width="100%" height="100%">
                      {showWicks ? (
                        <ComposedChart data={generateMockHistory(analysis.currentPrice)}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="time" hide />
                          <YAxis domain={['auto', 'auto']} hide />
                          <Tooltip 
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            content={({ active, payload }) => {
                              if (active && payload && payload.length) {
                                const data = payload[0].payload;
                                return (
                                  <div className="bg-white p-3 rounded-xl shadow-xl border border-slate-100 text-xs space-y-1">
                                    <div className="font-bold text-slate-900 border-b pb-1 mb-1">Period {data.time}</div>
                                    <div className="flex justify-between gap-4"><span>Open:</span> <span className="font-mono">${data.open.toFixed(2)}</span></div>
                                    <div className="flex justify-between gap-4"><span>High:</span> <span className="font-mono">${data.high.toFixed(2)}</span></div>
                                    <div className="flex justify-between gap-4"><span>Low:</span> <span className="font-mono">${data.low.toFixed(2)}</span></div>
                                    <div className="flex justify-between gap-4"><span>Close:</span> <span className="font-mono">${data.close.toFixed(2)}</span></div>
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                          <ReferenceLine y={analysis.dayTradingInsights.resistance} stroke="#f43f5e" strokeDasharray="3 3" label={{ position: 'right', value: 'Resist', fill: '#f43f5e', fontSize: 10 }} />
                          <ReferenceLine y={analysis.dayTradingInsights.support} stroke="#10b981" strokeDasharray="3 3" label={{ position: 'right', value: 'Support', fill: '#10b981', fontSize: 10 }} />
                          <Bar dataKey="wick" fill="#cbd5e1" barSize={1} />
                          <Bar dataKey="body" barSize={8}>
                            {generateMockHistory(analysis.currentPrice).map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.close >= entry.open ? '#10b981' : '#f43f5e'} />
                            ))}
                          </Bar>
                        </ComposedChart>
                      ) : (
                        <AreaChart data={generateMockHistory(analysis.currentPrice)}>
                          <defs>
                            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#841617" stopOpacity={0.1}/>
                              <stop offset="95%" stopColor="#841617" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="time" hide />
                          <YAxis domain={['auto', 'auto']} hide />
                          <Tooltip 
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            formatter={(value: number) => [`$${value.toFixed(2)}`, 'Price']}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="price" 
                            stroke="#841617" 
                            strokeWidth={2}
                            fillOpacity={1} 
                            fill="url(#colorPrice)" 
                          />
                        </AreaChart>
                      )}
                    </ResponsiveContainer>
                  </div>

                  {/* Day Trading Insights Section */}
                  <AnimatePresence>
                    {showWicks && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-8 p-6 bg-slate-900 rounded-2xl text-white overflow-hidden"
                      >
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                          <div className="flex items-center gap-3">
                            <div className="bg-ou-crimson p-2 rounded-lg">
                              <Target className="w-6 h-6" />
                            </div>
                            <div>
                              <h3 className="font-bold text-lg italic">Day Trading Strategy</h3>
                              <p className="text-slate-400 text-xs">AI Pattern Recognition Active</p>
                            </div>
                          </div>
                          <div className={cn(
                            "px-4 py-2 rounded-xl font-bold text-sm shadow-lg",
                            getSignalColor(analysis.dayTradingInsights.signal)
                          )}>
                            SIGNAL: {analysis.dayTradingInsights.signal}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-4">
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                              <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Detected Pattern</div>
                              <div className="text-ou-cream font-bold">{analysis.dayTradingInsights.pattern}</div>
                            </div>
                          </div>
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="bg-emerald-500/10 p-4 rounded-xl border border-emerald-500/20">
                                <div className="text-emerald-400 text-[10px] font-bold uppercase tracking-widest mb-1">Support</div>
                                <div className="text-xl font-mono font-bold text-emerald-400">${analysis.dayTradingInsights.support.toFixed(2)}</div>
                              </div>
                              <div className="bg-rose-500/10 p-4 rounded-xl border border-rose-500/20">
                                <div className="text-rose-400 text-[10px] font-bold uppercase tracking-widest mb-1">Resistance</div>
                                <div className="text-xl font-mono font-bold text-rose-400">${analysis.dayTradingInsights.resistance.toFixed(2)}</div>
                              </div>
                            </div>
                            <div className="bg-amber-500/10 p-4 rounded-xl border border-amber-500/20 flex items-start gap-3">
                              <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                              <div className="text-xs text-amber-200/80 leading-relaxed">
                                <span className="font-bold text-amber-400 block mb-1 uppercase">Risk Warning</span>
                                Day trading involves high risk. Ensure you have a stop-loss set near the support level.
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Simplified Stats */}
                  <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="bg-slate-50 p-4 rounded-xl">
                      <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Open</div>
                      <div className="text-lg font-bold text-slate-900">${analysis.dayStats.open.toFixed(2)}</div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl">
                      <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">High</div>
                      <div className="text-lg font-bold text-emerald-600">${analysis.dayStats.high.toFixed(2)}</div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl">
                      <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Low</div>
                      <div className="text-lg font-bold text-rose-600">${analysis.dayStats.low.toFixed(2)}</div>
                    </div>
                  </div>

                  {/* Rate of Return Calculator */}
                  <div className="bg-slate-900 rounded-2xl p-6 text-white mb-8">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="bg-ou-crimson p-2 rounded-lg">
                          <Activity className="w-6 h-6" />
                        </div>
                        <h3 className="font-bold text-lg italic">Rate of Return Calculator</h3>
                      </div>
                      <div className="bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-lg">
                        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">1% Risk Rule Active</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      <div className="space-y-6">
                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Investment Amount ($)</label>
                          <input 
                            type="number" 
                            value={investAmount === 0 ? '' : investAmount}
                            onChange={(e) => setInvestAmount(e.target.value === '' ? 0 : Number(e.target.value))}
                            placeholder="0"
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-xl font-bold focus:outline-none focus:ring-2 focus:ring-ou-crimson transition-all"
                          />
                        </div>
                        <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                          <div className="flex items-center gap-2 mb-2">
                            <ShieldAlert className="w-4 h-4 text-ou-cream" />
                            <span className="text-xs font-bold text-ou-cream uppercase tracking-widest">Safe Buy Recommendation</span>
                          </div>
                          <p className="text-sm text-slate-300 leading-relaxed italic">
                            "{analysis.onePercentRule}"
                          </p>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Time Period</label>
                          <div className="grid grid-cols-3 gap-2">
                            {[
                              { id: 'oneYear', label: '1 Year' },
                              { id: 'fiveYear', label: '5 Years' },
                              { id: 'tenYear', label: '10 Years' }
                            ].map((p) => (
                              <button
                                key={p.id}
                                onClick={() => setTimePeriod(p.id as any)}
                                className={cn(
                                  "py-2 rounded-lg text-xs font-bold transition-all border",
                                  timePeriod === p.id 
                                    ? "bg-ou-crimson border-ou-crimson text-white" 
                                    : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10"
                                )}
                              >
                                {p.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                          <div className="text-center space-y-4">
                            <div>
                              <div className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-1">Estimated Total Value</div>
                              <div className="text-4xl font-bold text-ou-cream">${returnData.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                            </div>
                            <div className="flex justify-center gap-8 pt-4 border-t border-white/10">
                              <div>
                                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Profit</div>
                                <div className={cn("text-lg font-bold", returnData.profit >= 0 ? "text-emerald-400" : "text-rose-400")}>
                                  ${returnData.profit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </div>
                              </div>
                              <div>
                                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Return</div>
                                <div className={cn("text-lg font-bold", returnData.percent >= 0 ? "text-emerald-400" : "text-rose-400")}>
                                  {returnData.percent >= 0 ? '+' : ''}{returnData.percent.toFixed(1)}%
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-6 text-center italic">
                      *Based on approximate historical performance for {analysis.symbol}. Past performance does not guarantee future results.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                      <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
                        <Zap className="w-5 h-5 text-ou-crimson" />
                        Sooner TL;DR
                      </h3>
                      <ul className="space-y-4">
                        <li className="flex gap-3">
                          <div className="w-1.5 h-1.5 rounded-full bg-ou-crimson mt-1.5 shrink-0" />
                          <div>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">The 'Why'</span>
                            <p className="text-sm text-slate-700">{analysis.soonerTLDR.why}</p>
                          </div>
                        </li>
                        <li className="flex gap-3">
                          <div className="w-1.5 h-1.5 rounded-full bg-ou-crimson mt-1.5 shrink-0" />
                          <div>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">The 'Move'</span>
                            <p className="text-sm font-bold text-slate-900">{analysis.soonerTLDR.move}</p>
                          </div>
                        </li>
                      </ul>
                    </div>

                    <div className="bg-ou-crimson/5 p-6 rounded-2xl border border-ou-crimson/10">
                      <h3 className="font-bold text-ou-crimson flex items-center gap-2 mb-4">
                        <GraduationCap className="w-5 h-5" />
                        OU Career Connection
                      </h3>
                      <p className="text-sm text-slate-700 leading-relaxed italic">
                        "{analysis.ouCareerConnection}"
                      </p>
                      <div className="mt-4 text-[10px] font-bold text-ou-crimson uppercase tracking-widest">
                        — Price College Senior Advice
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-bold text-slate-900 flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-ou-crimson" />
                      Quick Analysis
                    </h3>
                    <p className="text-slate-600 leading-relaxed">
                      {analysis.summary}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Educational Resources */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <div className="bg-blue-100 w-10 h-10 rounded-lg flex items-center justify-center mb-4">
                  <PieChart className="text-blue-600 w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">Portfolio Basics</h3>
                <p className="text-sm text-slate-600 mb-4">Learn how to diversify your investments as a student with limited capital.</p>
                <button 
                  onClick={() => openLesson('portfolio')}
                  className="text-blue-600 text-sm font-bold hover:underline flex items-center gap-1"
                >
                  Start Lesson <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <div className="bg-purple-100 w-10 h-10 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="text-purple-600 w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">Risk Management</h3>
                <p className="text-sm text-slate-600 mb-4">Understanding Beta and volatility to protect your long-term savings.</p>
                <button 
                  onClick={() => openLesson('risk')}
                  className="text-purple-600 text-sm font-bold hover:underline flex items-center gap-1"
                >
                  Start Lesson <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Market Pulse Stats */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-ou-crimson" />
                  <h3 className="font-bold text-slate-900 italic">Market Pulse</h3>
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">WSJ Live Feed</span>
              </div>
              <div className="space-y-4">
                {pulseLoading ? (
                  Array(3).fill(0).map((_, i) => (
                    <div key={i} className="animate-pulse flex items-center justify-between">
                      <div className="h-4 w-20 bg-slate-100 rounded" />
                      <div className="h-4 w-16 bg-slate-100 rounded" />
                    </div>
                  ))
                ) : marketPulse.length > 0 ? (
                  marketPulse.map((stat, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 font-medium">{stat.label}</span>
                      <div className="text-right">
                        <div className="text-sm font-bold text-slate-900">{stat.value}</div>
                        <div className={cn("text-[10px] font-bold", stat.isPositive ? "text-emerald-600" : "text-rose-600")}>
                          {stat.change}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-slate-400 text-center py-4 italic">No pulse data available</div>
                )}
              </div>
            </div>

            {/* Market News */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-ou-crimson" />
                <h3 className="font-bold text-slate-900">Market News</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {newsLoading ? (
                  <div className="p-8 text-center text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Loading news...
                  </div>
                ) : newsError ? (
                  <div className="p-8 text-center">
                    <p className="text-sm text-slate-500 mb-4">Failed to load news.</p>
                    <button 
                      onClick={fetchNews}
                      className="text-xs font-bold text-ou-crimson hover:underline"
                    >
                      Try Again
                    </button>
                  </div>
                ) : news.length > 0 ? (
                  news.map((item, i) => (
                    <div key={i} className="p-4 hover:bg-slate-50 transition-colors cursor-pointer group">
                      <h4 className="font-bold text-slate-900 text-sm mb-1 group-hover:text-ou-crimson transition-colors">
                        {item.headline}
                      </h4>
                      <p className="text-xs text-slate-500 line-clamp-2 mb-2">
                        {item.summary}
                      </p>
                      <div className="text-[10px] font-bold text-ou-crimson uppercase tracking-widest bg-ou-crimson/5 px-2 py-0.5 rounded inline-block">
                        Impact: {item.impact}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-slate-400">
                    No news available.
                  </div>
                )}
              </div>
            </div>

            {/* Quick Tips */}
            <div className="bg-ou-crimson text-white p-6 rounded-2xl shadow-lg relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="font-bold text-lg mb-2">Pro Tip for Sooners</h3>
                <p className="text-ou-cream/80 text-sm leading-relaxed mb-4">
                  "Don't invest money you'll need for tuition next semester. The stock market is for long-term wealth building."
                </p>
                <div className="text-xs font-bold text-ou-cream">
                  — Price College Faculty Advice
                </div>
              </div>
              <GraduationCap className="absolute -bottom-4 -right-4 w-24 h-24 text-white/10" />
            </div>

            {/* Oklahoma Market Leaders */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900 italic">Oklahoma Market Leaders</h3>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">HQs & Major Hubs</span>
              </div>
              <div className="space-y-2">
                {TOP_10_COMPANIES.map((company) => (
                  <div 
                    key={company.symbol} 
                    onClick={() => handleSearch(company.symbol)}
                    className={cn(
                      "flex justify-between items-center p-2.5 rounded-xl cursor-pointer transition-all border border-transparent",
                      analysis?.symbol === company.symbol 
                        ? "bg-ou-crimson/5 border-ou-crimson/20" 
                        : "hover:bg-slate-50 hover:border-slate-100"
                    )}
                  >
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900 text-sm">{company.symbol}</span>
                      <span className="text-[10px] text-slate-500 truncate w-32">{company.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {analysis?.symbol === company.symbol && (
                        <div className="w-1.5 h-1.5 rounded-full bg-ou-crimson animate-pulse" />
                      )}
                      <ArrowUpRight className="w-4 h-4 text-slate-300" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-500 text-sm">
            © 2026 SoonerStock Companion. For educational purposes only. Not financial advice.
          </p>
          <p className="text-slate-400 text-xs mt-2">
            Powered by Gemini AI | Designed for Price College of Business Students
          </p>
        </div>
      </footer>
    </div>
  );
}
