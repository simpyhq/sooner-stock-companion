import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  ChevronRight, 
  ChevronLeft, 
  TrendingUp, 
  TrendingDown, 
  Search, 
  BookOpen, 
  GraduationCap,
  Building2,
  CheckCircle2
} from 'lucide-react';
import { cn } from '../lib/utils';

interface OnboardingProps {
  onComplete: () => void;
}

const steps = [
  {
    title: "Welcome, Sooner Investor!",
    description: "Welcome to the SoonerStock Companion. We're here to help you navigate the markets with the same excellence expected at the Price College of Business.",
    icon: <GraduationCap className="w-12 h-12 text-ou-crimson" />,
    color: "bg-ou-crimson/10"
  },
  {
    title: "What are Stocks?",
    description: "A stock represents a piece of ownership in a company. When you buy a stock, you're buying a small part of that business's future success.",
    icon: <Building2 className="w-12 h-12 text-blue-600" />,
    color: "bg-blue-50"
  },
  {
    title: "Bull vs. Bear Markets",
    description: "A 'Bull Market' is when prices are rising and optimism is high. A 'Bear Market' is when prices fall and pessimism takes over. Think of a bull charging up and a bear swiping down.",
    icon: (
      <div className="flex gap-4">
        <TrendingUp className="w-10 h-10 text-emerald-600" />
        <TrendingDown className="w-10 h-10 text-rose-600" />
      </div>
    ),
    color: "bg-slate-50"
  },
  {
    title: "How to Research",
    description: "Use the search bar at the top to analyze any stock. Our AI will provide a deep dive into metrics, sentiment, and educational notes tailored for OU students.",
    icon: <Search className="w-12 h-12 text-purple-600" />,
    color: "bg-purple-50"
  },
  {
    title: "Stay Informed",
    description: "Check the Market Pulse for real-time news and the Price College Educational Notes to master financial concepts while you track your favorite companies.",
    icon: <BookOpen className="w-12 h-12 text-amber-600" />,
    color: "bg-amber-50"
  }
];

export function Onboarding({ onComplete }: OnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const next = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  const prev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden relative"
      >
        <button 
          onClick={onComplete}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 transition-colors z-10"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col items-center text-center space-y-6"
            >
              <div className={cn("w-24 h-24 rounded-2xl flex items-center justify-center mb-2", steps[currentStep].color)}>
                {steps[currentStep].icon}
              </div>
              
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">{steps[currentStep].title}</h2>
                <p className="text-slate-600 leading-relaxed">
                  {steps[currentStep].description}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-12 flex items-center justify-between">
            <div className="flex gap-1.5">
              {steps.map((_, i) => (
                <div 
                  key={i}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    i === currentStep ? "w-8 bg-ou-crimson" : "w-2 bg-slate-200"
                  )}
                />
              ))}
            </div>

            <div className="flex gap-3">
              {currentStep > 0 && (
                <button 
                  onClick={prev}
                  className="p-3 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              )}
              <button 
                onClick={next}
                className="bg-ou-crimson text-white px-6 py-3 rounded-full font-bold flex items-center gap-2 hover:bg-ou-crimson/90 transition-colors shadow-lg shadow-ou-crimson/20"
              >
                {currentStep === steps.length - 1 ? (
                  <>Get Started <CheckCircle2 className="w-5 h-5" /></>
                ) : (
                  <>Next <ChevronRight className="w-5 h-5" /></>
                )}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
