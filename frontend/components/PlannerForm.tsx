'use client';

import React, { useState } from 'react';
import { TripInput } from '../types';
import { 
  MapPin, 
  Sparkles, 
  Plane,
  ShieldAlert,
  Clock,
  Sun,
  CloudRain,
  Snowflake,
  Leaf
} from 'lucide-react';

interface PlannerFormProps {
  onSubmit: (data: TripInput) => void;
  loading: boolean;
}

const INTERESTS_OPTIONS = [
  { id: 'Food', label: 'Food 🍜' },
  { id: 'Adventure', label: 'Adventure 🧗‍♂️' },
  { id: 'Culture', label: 'Culture 🏛️' },
  { id: 'Shopping', label: 'Shopping 🛍️' },
  { id: 'Nature', label: 'Nature 🌲' },
];

const BUDGETS = [
  { id: 'Low', label: 'Low', description: 'Backpacker-friendly & local spots', priceLabel: '$', color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
  { id: 'Medium', label: 'Medium', description: 'Balanced comfort & experience', priceLabel: '$$', color: 'text-blue-600 bg-blue-50 border-blue-100' },
  { id: 'High', label: 'High', description: 'High-end dining & top resorts', priceLabel: '$$$', color: 'text-purple-600 bg-purple-50 border-purple-100' },
];

const SEASONS = [
  { id: 'Spring', label: 'Spring 🌸' },
  { id: 'Summer', label: 'Summer ☀️' },
  { id: 'Autumn', label: 'Autumn 🍁' },
  { id: 'Winter', label: 'Winter ❄️' },
];

export default function PlannerForm({ onSubmit, loading }: PlannerFormProps) {
  const [formData, setFormData] = useState<TripInput>({
    destination: '',
    durationDays: 3,
    budgetTier: 'Medium',
    interests: [],
    season: 'Summer',
  });
  const [formError, setFormError] = useState<string | null>(null);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.name === 'durationDays' ? parseInt(e.target.value) || 0 : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
    setFormError(null);
  };

  const handleSelectOption = (name: keyof TripInput, value: string) => {
    setFormData({ ...formData, [name]: value });
  };

  const toggleInterest = (interest: string) => {
    const isSelected = formData.interests.includes(interest);
    let updated: string[];

    if (isSelected) {
      updated = formData.interests.filter((i) => i !== interest);
    } else {
      updated = [...formData.interests, interest];
    }

    setFormData({ ...formData, interests: updated });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Inputs Validation
    if (!formData.destination.trim()) {
      setFormError('Please enter a destination.');
      return;
    }
    
    if (!formData.durationDays || formData.durationDays < 1) {
      setFormError('Number of days must be at least 1.');
      return;
    }
    
    if (formData.durationDays > 30) {
      setFormError('We currently limit AI itineraries to 30 days.');
      return;
    }

    if (formData.interests.length === 0) {
      setFormError('Please select at least one interest to help curate your activities.');
      return;
    }

    setFormError(null);
    onSubmit(formData);
  };

  return (
    <div className="mx-auto max-w-2xl w-full">
      <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-md space-y-6 text-left text-slate-700">
        {formError && (
          <div className="flex items-start space-x-2 rounded-xl bg-red-50 p-4 border border-red-200 text-red-650 text-sm font-semibold">
            <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5 text-red-500" />
            <span>{formError}</span>
          </div>
        )}

        {/* Destination Section */}
        <div>
          <label htmlFor="destination" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Where to? (Destination)
          </label>
          <div className="relative">
            <MapPin className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
            <input
              type="text"
              id="destination"
              name="destination"
              required
              value={formData.destination}
              onChange={handleTextChange}
              placeholder="e.g., Tokyo, Japan or Paris, France"
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm transition-colors"
            />
          </div>
        </div>

        {/* Duration Section */}
        <div>
          <label htmlFor="durationDays" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Number of Days
          </label>
          <div className="relative">
            <Clock className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
            <input
              type="number"
              id="durationDays"
              name="durationDays"
              required
              min="1"
              max="30"
              value={formData.durationDays || ''}
              onChange={handleTextChange}
              placeholder="e.g., 5"
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm transition-colors"
            />
          </div>
        </div>

        {/* Season Selection */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Estimated Season
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {SEASONS.map((season) => {
              const isSelected = formData.season === season.id;
              return (
                <button
                  key={season.id}
                  type="button"
                  onClick={() => handleSelectOption('season', season.id)}
                  className={`flex flex-col items-center justify-center rounded-xl border py-3 text-center transition-all duration-200 ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50/70 text-blue-700 shadow-sm shadow-blue-500/5'
                      : 'border-slate-200 bg-slate-50/50 text-slate-600 hover:border-slate-300 hover:bg-slate-100/60'
                  }`}
                >
                  <span className={`text-xs font-bold ${isSelected ? 'text-blue-700' : 'text-slate-700'}`}>{season.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Budget Selection */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Budget Type
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {BUDGETS.map((budget) => {
              const isSelected = formData.budgetTier === budget.id;
              return (
                <button
                  key={budget.id}
                  type="button"
                  onClick={() => handleSelectOption('budgetTier', budget.id)}
                  className={`flex flex-col rounded-xl border p-4 text-left transition-all duration-200 ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50/70 shadow-sm shadow-blue-500/5'
                      : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-slate-100/60'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className={`text-sm font-bold ${isSelected ? 'text-blue-750' : 'text-slate-800'}`}>{budget.label}</span>
                    <span className={`text-[10px] font-bold border px-2 py-0.5 rounded-md ${budget.color}`}>
                      {budget.priceLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-550 mt-1">{budget.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interests Selection */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Interests
          </label>
          <div className="flex flex-wrap gap-2.5">
            {INTERESTS_OPTIONS.map((interest) => {
              const isSelected = formData.interests.includes(interest.id);
              return (
                <button
                  key={interest.id}
                  type="button"
                  onClick={() => toggleInterest(interest.id)}
                  className={`rounded-xl border px-4 py-2.5 text-xs font-bold transition-all duration-200 ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50/70 text-blue-700 shadow-sm'
                      : 'border-slate-200 bg-slate-50/50 text-slate-600 hover:border-slate-300 hover:bg-slate-100/60'
                  }`}
                >
                  {interest.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit button */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center space-x-2 w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-650 px-6 py-3.5 text-sm font-bold text-white shadow-md hover:opacity-95 shadow-blue-500/10 transition-all duration-200 disabled:opacity-50"
          >
            <Plane className="h-4.5 w-4.5 rotate-45" />
            <span>{loading ? 'Designing Itinerary...' : 'Create Trip Plan'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
