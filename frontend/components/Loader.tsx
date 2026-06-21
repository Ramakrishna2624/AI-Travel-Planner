'use client';

import React, { useState, useEffect } from 'react';
import { Compass, Globe, MapPin, Sparkles } from 'lucide-react';

const LOADING_STEPS = [
  'Consulting with local AI guides...',
  'Mapping out the optimal sightseeing route...',
  'Finding top-rated hotels matching your budget...',
  'Curating the best culinary spots and cafes...',
  'Analyzing local transport and transit tips...',
  'Putting together the perfect packing checklist...',
  'Polishing your customized dream itinerary...',
];

export default function Loader({ message }: { message?: string }) {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex((prevIndex) => (prevIndex + 1) % LOADING_STEPS.length);
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] py-12 px-4 text-center">
      <div className="relative mb-8">
        {/* Outer glowing ring */}
        <div className="absolute inset-0 rounded-full bg-indigo-500/20 blur-xl animate-pulse"></div>
        {/* Animated outer circle */}
        <div className="absolute -inset-4 rounded-full border border-dashed border-indigo-400/30 animate-[spin_20s_linear_infinite]"></div>
        
        {/* Main central spinning icon */}
        <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-slate-900 border border-indigo-500/50 shadow-2xl">
          <Compass className="h-12 w-12 text-indigo-400 animate-[spin_4s_ease-in-out_infinite]" />
        </div>
        
        {/* Mini orbiting stars */}
        <div className="absolute top-0 right-0 animate-bounce delay-100">
          <Sparkles className="h-4 w-4 text-pink-400" />
        </div>
        <div className="absolute bottom-2 left-0 animate-bounce delay-300">
          <Globe className="h-4 w-4 text-cyan-400" />
        </div>
      </div>

      <h3 className="text-xl font-semibold text-white mb-2 flex items-center justify-center gap-2">
        <span>Generating Your Itinerary</span>
        <Sparkles className="h-5 w-5 text-indigo-400 animate-pulse" />
      </h3>
      
      <div className="max-w-md mx-auto">
        <p className="text-indigo-300 font-medium min-h-[24px] transition-all duration-300 animate-pulse">
          {message || LOADING_STEPS[stepIndex]}
        </p>
        <p className="text-slate-500 text-xs mt-4">
          This may take up to 10 seconds as our AI curates a production-ready trip experience for you.
        </p>
      </div>

      {/* Loading progress bar simulation */}
      <div className="w-64 h-1 bg-slate-800 rounded-full mt-6 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full animate-[loading-bar_10s_ease-in-out_infinite]"></div>
      </div>
      
      <style jsx global>{`
        @keyframes loading-bar {
          0% { width: 0%; }
          50% { width: 70%; }
          100% { width: 100%; }
        }
      `}</style>
    </div>
  );
}
