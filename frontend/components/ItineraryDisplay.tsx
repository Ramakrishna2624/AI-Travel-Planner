'use client';

import React, { useState } from 'react';
import { Itinerary } from '../types';
import {
  Calendar,
  Compass,
  DollarSign,
  Hotel as HotelIcon,
  CheckCircle,
  Lightbulb,
  Share2,
  Printer,
  Bookmark,
  Sun,
  Sunset,
  Moon,
  Check,
  MapPin,
  Star
} from 'lucide-react';

interface ItineraryDisplayProps {
  itinerary: Itinerary;
  onSave?: () => void;
  isSaved?: boolean;
  isSaving?: boolean;
  showSaveButton?: boolean;
}

type TabType = 'itinerary' | 'hotels' | 'packing' | 'budget';

export default function ItineraryDisplay({
  itinerary,
  onSave,
  isSaved = false,
  isSaving = false,
  showSaveButton = true,
}: ItineraryDisplayProps) {
  const [activeTab, setActiveTab] = useState<TabType>('itinerary');
  const [selectedDay, setSelectedDay] = useState(1);
  const [checkedItems, setCheckedItems] = useState<{ [key: string]: boolean }>({});

  const toggleCheck = (item: string) => {
    setCheckedItems((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({
        title: `My Trip Itinerary to ${itinerary.destination}`,
        text: itinerary.tripOverview,
        url: window.location.href,
      }).catch(console.error);
    } else {
      alert('Sharing is not supported on this browser. Copy the URL to share.');
    }
  };

  // Find the selected day's activities
  const dayPlan = itinerary.itinerary.find((d) => d.dayNumber === selectedDay) || itinerary.itinerary[0];

  const budgetTierSymbol = itinerary.budgetTier === 'Low' ? '$' : itinerary.budgetTier === 'Medium' ? '$$' : '$$$';

  const totalCost = Object.values(itinerary.estimatedBudget || {}).reduce((sum: number, val: any) => sum + (parseInt(val) || 0), 0);

  return (
    <div className="w-full text-slate-755">
      {/* Header Profile */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-md mb-8 relative overflow-hidden">
        {/* Glow backdrop */}
        <div className="absolute -top-24 -left-24 h-48 w-48 rounded-full bg-blue-500/5 blur-3xl"></div>
        <div className="absolute -bottom-24 -right-24 h-48 w-48 rounded-full bg-purple-500/5 blur-3xl"></div>
 
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="text-left space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center space-x-1 text-xs font-semibold text-blue-600 bg-blue-50 border border-blue-100 px-3 py-1 rounded-full">
                <MapPin className="h-3.5 w-3.5" />
                <span>{itinerary.destination}</span>
              </span>
              <span className="text-xs font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full">
                {itinerary.durationDays} Days
              </span>
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">
                Budget Tier: {itinerary.budgetTier} ({budgetTierSymbol})
              </span>
            </div>
 
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
              Adventure in {itinerary.destination}
            </h1>
            
            <p className="text-slate-500 text-sm leading-relaxed max-w-3xl">
              {itinerary.tripOverview}
            </p>
          </div>
 
          <div className="flex flex-wrap items-center gap-2 md:self-start shrink-0">
            {showSaveButton && onSave && (
              <button
                onClick={onSave}
                disabled={isSaved || isSaving}
                className={`flex items-center space-x-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-all duration-200 border ${
                  isSaved
                    ? 'bg-emerald-50 text-emerald-650 border-emerald-200'
                    : 'bg-blue-600 text-white border-transparent hover:bg-blue-700 shadow-md shadow-blue-500/10 disabled:opacity-50'
                }`}
              >
                <Bookmark className="h-4 w-4" />
                <span>{isSaved ? 'Saved to Trips' : isSaving ? 'Saving...' : 'Save Itinerary'}</span>
              </button>
            )}
            <button
              onClick={handleShare}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-650 hover:bg-slate-50 hover:text-slate-900 transition-all shadow-sm"
              title="Share Trip"
            >
              <Share2 className="h-4 w-4" />
            </button>
            <button
              onClick={handlePrint}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-655 hover:bg-slate-50 hover:text-slate-900 transition-all shadow-sm"
              title="Print/Export"
            >
              <Printer className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
 
      {/* Tabs Menu */}
      <div className="flex overflow-x-auto gap-2 border-b border-slate-200 pb-px mb-8 scrollbar-none">
        {(
          [
            { id: 'itinerary', label: 'Day-by-Day', icon: Compass },
            { id: 'hotels', label: 'Hotel Recommendations', icon: HotelIcon },
            { id: 'packing', label: 'Packing Checklist', icon: CheckCircle },
            { id: 'budget', label: 'Estimated Budget', icon: DollarSign },
          ] as const
        ).map((tab) => {
          const TabIcon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 shrink-0 border-b-2 px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                isActive
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              <TabIcon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
 
      {/* TAB CONTENT: Itinerary */}
      {activeTab === 'itinerary' && (
        <div className="space-y-6">
          {/* Day selection tabs */}
          <div className="flex flex-wrap gap-2">
            {itinerary.itinerary.map((d) => (
              <button
                key={d.dayNumber}
                onClick={() => setSelectedDay(d.dayNumber)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                  selectedDay === d.dayNumber
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800'
                }`}
              >
                Day {d.dayNumber}
              </button>
            ))}
          </div>
 
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-6 border-l-4 border-blue-600 pl-3">
              Explore Day {selectedDay} Schedule
            </h3>
 
            {/* Timeline */}
            <div className="relative border-l border-slate-100 pl-6 space-y-8">
              {dayPlan?.activities.map((activity, index) => {
                const isMorning = activity.timeOfDay === 'Morning';
                const isAfternoon = activity.timeOfDay === 'Afternoon';
                
                return (
                  <div key={index} className="relative">
                    {/* Time icon bullet */}
                    <span className="absolute -left-10 top-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-white border border-slate-200 text-blue-500 shadow-sm">
                      {isMorning ? (
                        <Sun className="h-4 w-4 text-amber-500" />
                      ) : isAfternoon ? (
                        <Sunset className="h-4 w-4 text-orange-500" />
                      ) : (
                        <Moon className="h-4 w-4 text-indigo-500" />
                      )}
                    </span>
 
                    {/* Timeline Item Content Card */}
                    <div className="rounded-xl border border-slate-150 bg-slate-50/50 p-5 hover:bg-white hover:shadow-sm hover:border-slate-200 transition-all">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            {activity.timeOfDay}
                          </span>
                          <span className="text-slate-300">•</span>
                          <span className="text-sm font-semibold text-slate-800">
                            {activity.title}
                          </span>
                        </div>
                        <div className="flex items-center space-x-4 text-xs font-medium text-slate-500">
                          <span className="flex items-center text-emerald-600 font-semibold bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded">
                            Cost: {activity.estimatedCostUSD}
                          </span>
                        </div>
                      </div>
                      <p className="text-slate-650 text-sm leading-relaxed text-left">
                        {activity.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
 
      {/* TAB CONTENT: Hotels */}
      {activeTab === 'hotels' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {itinerary.hotels.map((hotel, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-bold text-slate-900 tracking-tight leading-snug">
                    {hotel.name}
                  </h4>
                  <div className="flex items-center space-x-1 rounded-md bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-600 border border-amber-100">
                    <Star className="h-3.5 w-3.5 fill-current text-amber-500" />
                    <span>{hotel.rating}</span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-1.5 text-xs text-emerald-600 font-semibold bg-emerald-50 w-fit px-2 py-0.5 rounded border border-emerald-100">
                  <DollarSign className="h-3.5 w-3.5 shrink-0" />
                  <span>{hotel.priceRange}</span>
                </div>
                
                <p className="text-slate-600 text-sm leading-relaxed text-left">
                  {hotel.description}
                </p>
              </div>
 
              <div className="flex items-center space-x-2 text-xs text-slate-500 mt-6 pt-4 border-t border-slate-100">
                <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                <span className="line-clamp-1">{hotel.location}</span>
              </div>
            </div>
          ))}
        </div>
      )}
 
      {/* TAB CONTENT: Packing */}
      {activeTab === 'packing' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-blue-500" />
              Packing Checklist
            </h3>
            <p className="text-slate-500 text-sm mt-1">Cross off items as you pack them in your bag.</p>
          </div>
 
          {itinerary.packingList && Object.keys(itinerary.packingList).length > 0 ? (
            <div className="space-y-6">
              {(
                [
                  { id: 'documents', label: 'Essential Documents 📄' },
                  { id: 'clothing', label: 'Weather Clothing 👕' },
                  { id: 'gear', label: 'Gadgets & Gear 🔌' },
                  { id: 'accessories', label: 'Travel Accessories 🕶️' },
                ] as const
              ).map((cat) => {
                const items = itinerary.packingList[cat.id] || [];
                if (items.length === 0) return null;
 
                return (
                  <div key={cat.id} className="space-y-3">
                    <h4 className="text-sm font-bold text-slate-800 border-l-4 border-slate-400 pl-2.5 text-left">
                      {cat.label}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {items.map((pkg, idx) => {
                        const uniqueKey = `${cat.id}-${idx}-${pkg.item}`;
                        const isChecked = !!checkedItems[uniqueKey] || pkg.packed;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => toggleCheck(uniqueKey)}
                            className={`flex items-center space-x-3 rounded-xl border p-3.5 text-left transition-all ${
                              isChecked
                                ? 'border-emerald-200 bg-emerald-50/50 text-slate-450'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-350'
                            }`}
                          >
                            <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                              isChecked
                                ? 'bg-emerald-500 border-emerald-500 text-white'
                                : 'border-slate-350 bg-white'
                            }`}>
                              {isChecked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                            </span>
                            <span className={`text-sm ${isChecked ? 'line-through text-slate-400 font-medium' : ''}`}>
                              {pkg.item}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-slate-500 text-sm text-center py-6">No packing list items generated.</p>
          )}
        </div>
      )}
 
      {/* TAB CONTENT: Budget */}
      {activeTab === 'budget' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div className="text-left">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-emerald-500" />
                Estimated Expenses
              </h3>
              <p className="text-slate-500 text-sm mt-1">Calculated budget suggestions tailored to your duration.</p>
            </div>
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl px-5 py-3 shrink-0">
              <p className="text-xs text-slate-500 font-medium">Total Estimate</p>
              <p className="text-2xl font-black text-emerald-600">${totalCost.toLocaleString()} USD</p>
            </div>
          </div>
 
          {/* Custom Visual Bar Charts */}
          <div className="space-y-6">
            {Object.entries(itinerary.estimatedBudget || {}).map(([category, cost], index) => {
              const colors = [
                { bar: 'bg-blue-500', text: 'text-blue-600' },
                { bar: 'bg-purple-500', text: 'text-purple-600' },
                { bar: 'bg-cyan-500', text: 'text-cyan-600' },
                { bar: 'bg-amber-500', text: 'text-amber-600' },
                { bar: 'bg-rose-500', text: 'text-rose-600' },
              ];
              const scheme = colors[index % colors.length];
              const percentage = totalCost > 0 ? Math.round((cost / totalCost) * 100) : 0;
 
              return (
                <div key={category} className="space-y-2">
                  <div className="flex items-center justify-between text-sm font-semibold">
                    <span className="text-slate-700">{category}</span>
                    <span className="flex items-center space-x-3">
                      <span className="text-slate-400">{percentage}%</span>
                      <span className={`font-bold ${scheme.text}`}>${cost}</span>
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                    <div
                      className={`h-full ${scheme.bar} rounded-full transition-all duration-1000`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
