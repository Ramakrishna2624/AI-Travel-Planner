'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../hooks/useAuth';
import { TripInput, Itinerary } from '../../types';
import { api } from '../../lib/api';
import PlannerForm from '../../components/PlannerForm';
import Loader from '../../components/Loader';
import ItineraryDisplay from '../../components/ItineraryDisplay';
import { LogIn, Sparkles, UserPlus, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function PlannerPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [tripInput, setTripInput] = useState<TripInput | null>(null);
  
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handleGenerateItinerary = async (data: TripInput) => {
    setLoading(true);
    setItinerary(null);
    setTripInput(data);
    setIsSaved(false);
    
    try {
      // Generate trip
      // We pass the token automatically if logged in, otherwise the mock fallback or public endpoint will work if route was public.
      // Wait, is /generate protected? The backend route says "router.use(protect);".
      // To allow guest users to try the planner, we can either make generate public, or require login.
      // The instructions say "JWT Authentication" and "Use clean architecture". If backend uses authMiddleware for all trips routes, then they must be logged in.
      // Wait, let's verify if generate is protected in the router. Yes: "router.use(protect);" was set.
      // So let's make sure that if the user is NOT logged in, we redirect them to /login first, OR we can allow it by making the generate endpoint public, but user saving is protected.
      // Let's check: if we require login, we should show a prompt: "Please log in to generate an itinerary." or redirect them.
      // Let's redirect them to login if they try to plan without being logged in, or show an overlay.
      // Let's redirect them or show a beautiful login wall on this page!
      // Showing a login wall on /planner is clean and standard!
      const plan = await api.post('/trips/generate', data);
      setItinerary(plan);
    } catch (err) {
      console.error('Error generating plan:', err);
      alert('Failed to generate travel plan. Please check your connection or login status.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveItinerary = async () => {
    if (!itinerary || !tripInput) return;
    setIsSaving(true);
    try {
      await api.post('/trips/create', {
        destination: itinerary.destination,
        durationDays: itinerary.durationDays,
        budgetTier: itinerary.budgetTier,
        interests: itinerary.interests || [],
        itinerary: itinerary.itinerary,
        estimatedBudget: itinerary.estimatedBudget,
        hotels: itinerary.hotels,
        packingList: itinerary.packingList,
        season: itinerary.season || tripInput.season,
      });
      setIsSaved(true);
      setTimeout(() => {
        router.push('/trips');
      }, 1500);
    } catch (err) {
      console.error('Error saving trip:', err);
      alert('Could not save itinerary. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 py-12 text-center text-slate-600">
        <div className="relative mb-6">
          <div className="absolute inset-0 rounded-full bg-blue-500/5 blur-xl animate-pulse"></div>
          <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white border border-slate-150 shadow-sm">
            <Sparkles className="h-8 w-8 text-blue-600 animate-bounce" />
          </div>
        </div>
 
        <h2 className="text-2xl font-black text-slate-900 mb-2">Unlock the AI Travel Planner</h2>
        <p className="text-slate-550 text-sm max-w-md mb-8 leading-relaxed">
          Sign up or log in to create custom day-by-day travel itineraries, search hotels, and archive your upcoming vacations.
        </p>
 
        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
          <Link
            href="/login"
            className="flex items-center justify-center space-x-2 rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-500/10 hover:bg-blue-700 hover:shadow-blue-500/20 transition-all w-full py-3 text-sm font-bold"
          >
            <LogIn className="h-4 w-4" />
            <span>Sign In</span>
          </Link>
          <Link
            href="/register"
            className="flex items-center justify-center space-x-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-sm hover:shadow-md transition-all w-full py-3 text-sm font-semibold"
          >
            <UserPlus className="h-4 w-4" />
            <span>Register</span>
          </Link>
        </div>
      </div>
    );
  }
 
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back button when itinerary is shown */}
      {itinerary && (
        <button
          onClick={() => setItinerary(null)}
          className="flex items-center space-x-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors text-left"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Modify preferences</span>
        </button>
      )}
 
      {loading ? (
        <Loader />
      ) : itinerary ? (
        <ItineraryDisplay
          itinerary={itinerary}
          onSave={handleSaveItinerary}
          isSaved={isSaved}
          isSaving={isSaving}
          showSaveButton={true}
        />
      ) : (
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">AI Travel Assistant</h1>
            <p className="text-slate-500 text-sm max-w-lg mx-auto">
              Answer a few quick questions about your travel destination and companion preferences, and let our AI handle the design.
            </p>
          </div>
          <PlannerForm onSubmit={handleGenerateItinerary} loading={loading} />
        </div>
      )}
    </div>
  );
}
