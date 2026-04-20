import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface StockAnalysis {
  symbol: string;
  name: string;
  currentPrice: number;
  change: number;
  changePercent: number;
  summary: string;
  recommendation: 'Buy' | 'Sell' | 'Hold';
  dayStats: {
    open: number;
    high: number;
    low: number;
  };
  historicalReturns: {
    oneYear: number;
    fiveYear: number;
    tenYear: number;
  };
  dayTradingInsights: {
    pattern: string;
    support: number;
    resistance: number;
    signal: string;
  };
  onePercentRule: string;
  soonerTLDR: {
    why: string;
    move: string;
  };
  ouCareerConnection: string;
}

export interface MarketPulse {
  label: string;
  value: string;
  change: string;
  isPositive: boolean;
}

export async function analyzeStock(symbol: string, userBalance: number = 10000): Promise<StockAnalysis> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Provide a basic analysis for the stock symbol: ${symbol}. 
    
    Context:
    - User has $${userBalance} balance.
    
    Include:
    1. Current price, change, and a 1-sentence summary.
    2. Basic day stats (Open, High, Low).
    3. Estimated historical annual returns (approximate % for 1yr, 5yr, and 10yr).
    4. A quick day trading pattern and signal.
    5. Support and Resistance levels.
    6. "1% Rule" Recommendation: Calculate max shares to buy using 1% risk rule (1% of balance allowed to lose) assuming a 5% stop-loss. Keep under 3 sentences.
    7. "Sooner TL;DR": 
       - The 'Why': One sentence on why the price moved today.
       - The 'Move': Should a beginner 'Watch', 'Hold', or 'Avoid' based on today's volatility?
    8. "OU Career Connection": Briefly explain how ${symbol} relates to an Oklahoma student's future (e.g. jobs in OKC/Tulsa, local ecosystem). Limit to 40 words. Make it feel like advice from a Price College senior.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          symbol: { type: Type.STRING },
          name: { type: Type.STRING },
          currentPrice: { type: Type.NUMBER },
          change: { type: Type.NUMBER },
          changePercent: { type: Type.NUMBER },
          summary: { type: Type.STRING },
          recommendation: { type: Type.STRING, enum: ['Buy', 'Sell', 'Hold'] },
          dayStats: {
            type: Type.OBJECT,
            properties: {
              open: { type: Type.NUMBER },
              high: { type: Type.NUMBER },
              low: { type: Type.NUMBER },
            },
            required: ['open', 'high', 'low']
          },
          historicalReturns: {
            type: Type.OBJECT,
            properties: {
              oneYear: { type: Type.NUMBER },
              fiveYear: { type: Type.NUMBER },
              tenYear: { type: Type.NUMBER },
            },
            required: ['oneYear', 'fiveYear', 'tenYear']
          },
          dayTradingInsights: {
            type: Type.OBJECT,
            properties: {
              pattern: { type: Type.STRING },
              support: { type: Type.NUMBER },
              resistance: { type: Type.NUMBER },
              signal: { type: Type.STRING },
            },
            required: ['pattern', 'support', 'resistance', 'signal']
          },
          onePercentRule: { type: Type.STRING },
          soonerTLDR: {
            type: Type.OBJECT,
            properties: {
              why: { type: Type.STRING },
              move: { type: Type.STRING }
            },
            required: ['why', 'move']
          },
          ouCareerConnection: { type: Type.STRING }
        },
        required: ['symbol', 'name', 'currentPrice', 'change', 'changePercent', 'summary', 'recommendation', 'dayStats', 'historicalReturns', 'dayTradingInsights', 'onePercentRule', 'soonerTLDR', 'ouCareerConnection']
      }
    }
  });

  return JSON.parse(response.text || "{}");
}

export async function getMarketNews() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Provide 3 current major stock market news headlines with brief summaries and their potential impact on student investors. Focus on news from the last 24 hours.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            news: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  headline: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  impact: { type: Type.STRING }
                },
                required: ['headline', 'summary', 'impact']
              }
            }
          },
          required: ['news']
        }
      }
    });

    const data = JSON.parse(response.text || '{"news": []}');
    return data.news || [];
  } catch (error) {
    console.error("Error in getMarketNews:", error);
    throw error;
  }
}

export async function getMarketPulse(): Promise<MarketPulse[]> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Get the top 3 most important daily market pulse stats (e.g., S&P 500, Dow Jones, Nasdaq, or 10-Year Treasury) from the Wall Street Journal for today. Focus on the latest available data.",
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            stats: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING, description: "Name of the index or rate (e.g. S&P 500)" },
                  value: { type: Type.STRING, description: "Current value (e.g. 5,123.45)" },
                  change: { type: Type.STRING, description: "Daily change (e.g. +1.2% or -0.5%)" },
                  isPositive: { type: Type.BOOLEAN, description: "True if the change is positive" }
                },
                required: ['label', 'value', 'change', 'isPositive']
              }
            }
          },
          required: ['stats']
        }
      }
    });

    const data = JSON.parse(response.text || '{"stats": []}');
    return data.stats || [];
  } catch (error) {
    console.error("Error in getMarketPulse:", error);
    return [
      { label: 'S&P 500', value: '5,204.34', change: '+1.1%', isPositive: true },
      { label: 'Nasdaq', value: '16,332.24', change: '+1.2%', isPositive: true },
      { label: '10Y Treasury', value: '4.32%', change: '-0.02', isPositive: false }
    ];
  }
}
