import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, BookOpen, GraduationCap, Target, ShieldAlert, PieChart, TrendingUp, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';

interface LessonModalProps {
  isOpen: boolean;
  onClose: () => void;
  lessonType: 'portfolio' | 'risk' | null;
}

const LESSON_CONTENT = {
  portfolio: {
    title: "Portfolio Basics for Students",
    icon: <PieChart className="w-6 h-6 text-blue-600" />,
    bgColor: "bg-blue-50",
    sections: [
      {
        title: "What is a Portfolio?",
        content: "Think of a portfolio as your 'investment backpack.' It's a collection of different assets (stocks, bonds, cash) that you own. For a student, the goal is usually long-term growth.",
        icon: <BookOpen className="w-4 h-4 text-blue-500" />
      },
      {
        title: "The Power of Diversification",
        content: "Don't put all your eggs in one basket! If you only own Devon Energy and oil prices drop, your whole portfolio suffers. Diversification means owning different sectors like Tech (Apple), Retail (Amazon), and Energy.",
        icon: <Target className="w-4 h-4 text-blue-500" />
      },
      {
        title: "Asset Allocation",
        content: "This is how you divide your money. A common student strategy is 80% Stocks (for growth) and 20% Cash/Bonds (for safety). As a young Sooner, you have time on your side to weather market ups and downs.",
        icon: <PieChart className="w-4 h-4 text-blue-500" />
      }
    ],
    proTip: "Start small. Even $50 a month in an index fund (like the S&P 500) can grow significantly by the time you graduate Price College."
  },
  risk: {
    title: "Risk Management 101",
    icon: <TrendingUp className="w-6 h-6 text-purple-600" />,
    bgColor: "bg-purple-50",
    sections: [
      {
        title: "Understanding Volatility",
        content: "Volatility is how much a stock's price swings. High volatility (like Tesla) means higher risk but potential for higher reward. Low volatility (like OGE Energy) is generally safer for beginners.",
        icon: <TrendingUp className="w-4 h-4 text-purple-500" />
      },
      {
        title: "The 1% Rule",
        content: "Never risk more than 1% of your total account on a single trade. If you have $1,000, you should only be willing to lose $10 if the trade goes wrong. This keeps you in the game.",
        icon: <ShieldAlert className="w-4 h-4 text-purple-500" />
      },
      {
        title: "Stop-Loss Orders",
        content: "A stop-loss is an automatic 'get out' button. If you buy a stock at $100 and set a stop-loss at $95, the system automatically sells it if it hits $95, protecting you from a total crash.",
        icon: <Target className="w-4 h-4 text-purple-500" />
      }
    ],
    proTip: "Risk is not just about losing money; it's about the 'Sleep Test.' If you can't sleep because you're worried about your stocks, you're taking too much risk."
  }
};

export function LessonModal({ isOpen, onClose, lessonType }: LessonModalProps) {
  if (!lessonType) return null;
  const content = LESSON_CONTENT[lessonType];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className={cn("p-6 flex items-center justify-between border-b border-slate-100", content.bgColor)}>
              <div className="flex items-center gap-4">
                <div className="bg-white p-2 rounded-xl shadow-sm">
                  {content.icon}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{content.title}</h2>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Price College Student Guide</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-black/5 rounded-full transition-colors"
              >
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>

            {/* Content */}
            <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto">
              {content.sections.map((section, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className="mt-1 bg-slate-50 p-2 rounded-lg h-fit">
                    {section.icon}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 mb-2">{section.title}</h3>
                    <p className="text-slate-600 text-sm leading-relaxed">
                      {section.content}
                    </p>
                  </div>
                </div>
              ))}

              {/* Pro Tip */}
              <div className="bg-ou-crimson/5 border border-ou-crimson/10 rounded-2xl p-6 flex gap-4 items-start">
                <GraduationCap className="w-6 h-6 text-ou-crimson shrink-0" />
                <div>
                  <span className="text-[10px] font-bold text-ou-crimson uppercase tracking-widest block mb-1">Senior Advice</span>
                  <p className="text-sm text-slate-700 italic leading-relaxed">
                    "{content.proTip}"
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button 
                onClick={onClose}
                className="bg-ou-crimson text-white px-6 py-2 rounded-xl font-bold hover:bg-ou-crimson/90 transition-colors flex items-center gap-2"
              >
                Got it, thanks! <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
