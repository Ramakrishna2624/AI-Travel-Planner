'use client';

import React from 'react';
import Link from 'next/link';
import { Trip } from '../types';
import { Calendar, Trash2, MapPin, DollarSign, Briefcase, ChevronRight } from 'lucide-react';

interface TripCardProps {
  trip: Trip;
  onDelete: (id: string) => void;
}

export default function TripCard({ trip, onDelete }: TripCardProps) {
  const budgetLabel = trip.budgetTier === 'Low' ? '$' : trip.budgetTier === 'Medium' ? '$$' : '$$$';

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:border-blue-500/30 hover:shadow-lg hover:-translate-y-1">
      {/* Top visual gradient background */}
      <div className="h-28 bg-gradient-to-br from-blue-50 via-indigo-50/50 to-white flex flex-col justify-end p-4 border-b border-slate-100 relative">
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (confirm(`Are you sure you want to delete your trip to ${trip.destination}?`)) {
                onDelete(trip._id);
              }
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-500 border border-red-100 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all duration-200"
            title="Delete Trip"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        <div className="flex items-center space-x-1.5 text-xs font-semibold text-blue-600 mb-1 bg-blue-50 w-fit px-2 py-0.5 rounded-full border border-blue-100">
          <MapPin className="h-3.5 w-3.5" />
          <span>{trip.destination}</span>
        </div>
        <h3 className="text-lg font-bold text-slate-800 tracking-tight line-clamp-1">{trip.destination}</h3>
      </div>

      <div className="p-5 space-y-4">
        {/* Date and duration */}
        <div className="flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center space-x-1.5">
            <Calendar className="h-4 w-4 text-slate-400" />
            <span>Planned Trip</span>
          </div>
          <span className="font-semibold text-blue-600">{trip.durationDays} Days</span>
        </div>

        {/* Preferences Grid */}
        <div className="grid grid-cols-1 gap-2.5">
          <div className="flex items-center space-x-1.5 rounded-lg bg-slate-50 p-2 border border-slate-100">
            <DollarSign className="h-4 w-4 text-emerald-500" />
            <div className="text-left">
              <p className="text-[10px] text-slate-400 font-medium">Budget Level</p>
              <p className="text-xs font-semibold text-slate-700">{trip.budgetTier} ({budgetLabel})</p>
            </div>
          </div>
        </div>

        {/* Interests preview */}
        {trip.interests && trip.interests.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {trip.interests.slice(0, 3).map((interest) => (
              <span
                key={interest}
                className="text-[10px] bg-slate-100 text-slate-650 px-2 py-0.5 rounded border border-slate-200"
              >
                {interest}
              </span>
            ))}
            {trip.interests.length > 3 && (
              <span className="text-[10px] text-slate-450 font-medium px-1 align-middle">
                +{trip.interests.length - 3} more
              </span>
            )}
          </div>
        )}

        <hr className="border-slate-100" />

        {/* Action Link */}
        <Link
          href={`/trip/${trip._id}`}
          className="flex items-center justify-between w-full rounded-xl bg-slate-50 border border-slate-250 group-hover:border-blue-500/20 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-blue-605 hover:text-white hover:border-blue-600 transition-all duration-200"
        >
          <span className="flex items-center space-x-2">
            <Briefcase className="h-4 w-4 text-blue-500 group-hover:text-white transition-colors" />
            <span>View Itinerary</span>
          </span>
          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}
