'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../hooks/useAuth';
import { Trip } from '../types';
import { api } from '../lib/api';
import TripCard from '../components/TripCard';
import { 
  Compass, 
  Sparkles, 
  Map, 
  Calendar, 
  DollarSign, 
  ArrowRight, 
  Globe, 
  Plane,
  Heart,
  Briefcase,
  LogOut,
  MapPin,
  Star,
  CheckCircle,
  Hotel as HotelIcon,
  ShieldCheck,
  Check,
  Clock
} from 'lucide-react';

export default function Home() {
  const { user, loading: authLoading, logout } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loadingTrips, setLoadingTrips] = useState(false);

  useEffect(() => {
    if (user) {
      const fetchTrips = async () => {
        setLoadingTrips(true);
        try {
          const data = await api.get('/trips');
          setTrips(data);
        } catch (err) {
          console.error('Error fetching trips:', err);
        } finally {
          setLoadingTrips(false);
        }
      };
      fetchTrips();
    }
  }, [user]);

  const handleDeleteTrip = async (id: string) => {
    try {
      await api.delete(`/trips/${id}`);
      setTrips((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      console.error('Error deleting trip:', err);
      alert('Failed to delete the trip. Please try again.');
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Compass className="h-10 w-10 animate-spin text-indigo-500" />
      </div>
    );
  }

  // Dashboard for logged-in user
  if (user) {
    const totalDays = trips.reduce((sum, t) => sum + (t.durationDays || 0), 0);
 
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-10 text-left text-slate-700">
        {/* Welcome Section */}
        <div className="rounded-3xl border border-slate-100 bg-gradient-to-r from-blue-50/70 via-white to-purple-50/50 p-6 md:p-10 shadow-md relative overflow-hidden">
          <div className="absolute -top-12 -right-12 h-36 w-36 rounded-full bg-blue-500/5 blur-2xl"></div>
          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Welcome back, {user.name}! ✈️
              </h1>
              <p className="text-slate-500 text-sm max-w-xl leading-relaxed">
                Ready for your next adventure? Let our AI travel guide formulate a fully customized day-by-day plan for you.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/planner"
                className="flex items-center justify-center space-x-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-md hover:bg-blue-755 shadow-blue-500/10 transition-all duration-200 shrink-0"
              >
                <Plane className="h-4.5 w-4.5 rotate-45 text-blue-100" />
                <span>Plan a New Trip</span>
              </Link>
              <button
                onClick={logout}
                className="flex items-center justify-center space-x-1.5 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all duration-200 shrink-0"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
 
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-150 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Saved Trips</p>
            <p className="text-3xl font-black text-slate-800 mt-1">{trips.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-150 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Planned Days on the Road</p>
            <p className="text-3xl font-black text-blue-600 mt-1">{totalDays}</p>
          </div>
          <div className="rounded-2xl border border-slate-150 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Destinations Mapped</p>
            <p className="text-3xl font-black text-purple-600 mt-1">
              {new Set(trips.map((t) => t.destination.toLowerCase())).size}
            </p>
          </div>
        </div>
 
        {/* Saved Trips List */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <Briefcase className="h-5 w-5 text-blue-600" />
            <span>My Travel History</span>
          </h2>
 
          {loadingTrips ? (
            <div className="flex h-36 items-center justify-center">
              <Compass className="h-8 w-8 animate-spin text-slate-400" />
            </div>
          ) : trips.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center shadow-sm">
              <Compass className="mx-auto h-12 w-12 text-slate-300 mb-4 animate-spin-slow" />
              <h3 className="text-base font-bold text-slate-800 mb-1">No itineraries saved yet</h3>
              <p className="text-slate-500 text-xs max-w-sm mx-auto mb-6 leading-relaxed">
                Your planned vacations will be archived here. Head over to the Planner to design your first custom escape!
              </p>
              <Link
                href="/planner"
                className="inline-flex items-center space-x-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
              >
                <span>Plan Now</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {trips.map((trip) => (
                <TripCard key={trip._id} trip={trip} onDelete={handleDeleteTrip} />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Public Landing Page
  return (
    <div className="flex flex-col min-h-screen text-slate-800 bg-[#F8FAFC] overflow-hidden relative font-sans pt-16 transition-colors duration-300">
      {/* Background gradients */}
      <div className="absolute top-20 left-1/3 w-[500px] h-[350px] bg-sky-200/30 blur-[120px] rounded-full -z-10 animate-pulse duration-[8000ms]"></div>
      <div className="absolute top-[450px] right-10 w-[400px] h-[300px] bg-purple-200/25 blur-[100px] rounded-full -z-10"></div>
      <div className="absolute -bottom-20 left-10 w-[350px] h-[300px] bg-emerald-100/30 blur-[100px] rounded-full -z-10"></div>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          
          {/* Hero Left: Content */}
          <div className="space-y-6 text-left">
            <div className="inline-flex items-center space-x-2 rounded-full border border-blue-100 bg-blue-50/70 px-4 py-1.5 text-xs font-bold text-blue-600 shadow-sm w-fit transition-transform hover:scale-105">
              <Sparkles className="h-3.5 w-3.5 text-blue-500 animate-pulse" />
              <span>AI-Powered Travel Planning</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-900 tracking-tight leading-tight">
              Plan Your Next <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">Escape</span> with AI
            </h1>

            <p className="text-slate-500 text-base sm:text-lg leading-relaxed max-w-xl">
              Get personalized itineraries, hotel recommendations, packing lists, and budget estimates in seconds.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <Link
                href="/planner"
                className="flex items-center justify-center space-x-2 w-full sm:w-auto rounded-xl bg-blue-600 hover:bg-blue-700 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-blue-500/20 hover:shadow-blue-500/35 transition-all duration-200 group"
              >
                <Compass className="h-4.5 w-4.5 text-blue-100 transition-transform duration-500 group-hover:rotate-90" />
                <span>Start Planning (Free)</span>
                <ArrowRight className="h-4 w-4 text-blue-100 translate-x-0 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/register"
                className="flex items-center justify-center space-x-1.5 w-full sm:w-auto rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-6 py-4 text-sm font-semibold text-slate-700 shadow-sm hover:shadow-md transition-all duration-200"
              >
                <span>Explore Destinations</span>
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap items-center gap-y-2 gap-x-6 pt-6 border-t border-slate-200/50">
              <span className="flex items-center space-x-1.5 text-xs text-slate-500 font-semibold">
                <ShieldCheck className="h-4.5 w-4.5 text-emerald-500" />
                <span>No Credit Card</span>
              </span>
              <span className="flex items-center space-x-1.5 text-xs text-slate-500 font-semibold">
                <ShieldCheck className="h-4.5 w-4.5 text-emerald-500" />
                <span>Free Forever</span>
              </span>
              <span className="flex items-center space-x-1.5 text-xs text-slate-500 font-semibold">
                <ShieldCheck className="h-4.5 w-4.5 text-emerald-500" />
                <span>Trusted by Travelers</span>
              </span>
            </div>
          </div>

          {/* Hero Right: Collage / Mockup */}
          <div className="relative w-full max-w-lg mx-auto lg:h-[450px] flex items-center justify-center pt-8 lg:pt-0">
            {/* Soft decorative blur shapes */}
            <div className="absolute -top-10 -left-10 w-44 h-44 bg-sky-200 rounded-full blur-3xl opacity-60"></div>
            <div className="absolute -bottom-10 -right-10 w-52 h-52 bg-purple-200 rounded-full blur-3xl opacity-60"></div>

            {/* Path SVG decoration */}
            <div className="absolute inset-0 pointer-events-none -z-10">
              <svg className="w-full h-full" viewBox="0 0 500 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M 50,300 Q 250,50 450,220" stroke="#E2E8F0" strokeWidth="3" strokeDasharray="8 8" />
                <circle cx="50" cy="300" r="6" fill="#3B82F6" className="animate-ping" />
                <circle cx="50" cy="300" r="4" fill="#3B82F6" />
                <circle cx="450" cy="220" r="6" fill="#A78BFA" />
              </svg>
              {/* Floating Airplane */}
              <div className="absolute left-[54%] top-[25%] -translate-x-1/2 -translate-y-1/2 rotate-[12deg] text-slate-400 bg-white p-1.5 rounded-full shadow-md border border-slate-100 animate-bounce duration-[3000ms]">
                <Plane className="h-4.5 w-4.5 text-blue-600 rotate-45" />
              </div>
            </div>

            {/* Mockup Card 1: Kyoto Trip Detail */}
            <div className="relative bg-white/90 border border-slate-100 p-6 rounded-2xl shadow-xl backdrop-blur-md w-full max-w-sm text-left hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                <div className="flex items-center space-x-3">
                  <span className="p-2 rounded-xl bg-blue-50 text-blue-600">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">Trip to Kyoto</h4>
                    <p className="text-[10px] text-slate-400 font-medium">Japan • 5 Days (Spring)</p>
                  </div>
                </div>
                <span className="text-[9px] font-bold text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full">
                  Medium Budget
                </span>
              </div>

              <div className="space-y-4 pt-3.5">
                <div className="flex items-center justify-between text-[10px] font-extrabold text-slate-450 uppercase tracking-widest">
                  <span>Day 1 Schedule</span>
                  <span className="text-purple-600 font-bold flex items-center gap-1">
                    <Sparkles className="h-3 w-3 animate-pulse text-purple-500" /> AI-Curated
                  </span>
                </div>
                
                <div className="space-y-3">
                  <div className="bg-slate-50 border border-slate-100/80 p-3 rounded-xl flex gap-3 items-start transition-all hover:bg-slate-100/50">
                    <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded shrink-0 mt-0.5">
                      Morning
                    </span>
                    <div className="space-y-0.5">
                      <h5 className="text-xs font-bold text-slate-800">Zen Walk at Kinkaku-ji</h5>
                      <p className="text-[10px] text-slate-500 leading-relaxed">Marvel at the gorgeous Golden Pavilion reflecting on the water.</p>
                    </div>
                  </div>
                  <div className="bg-slate-50 border border-slate-100/80 p-3 rounded-xl flex gap-3 items-start transition-all hover:bg-slate-100/50">
                    <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded shrink-0 mt-0.5">
                      Afternoon
                    </span>
                    <div className="space-y-0.5">
                      <h5 className="text-xs font-bold text-slate-800">Bamboo Grove Rickshaw Tour</h5>
                      <p className="text-[10px] text-slate-500 leading-relaxed">Relax through towering bamboo paths in scenic Arashiyama.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mockup Card 2: Floating Packing Checklist */}
            <div className="absolute -bottom-6 -left-6 bg-white/95 border border-slate-100 p-4 rounded-xl shadow-lg w-52 text-left z-20 hover:scale-105 transition-transform duration-200 transform rotate-[-2deg]">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
                <span className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                  <CheckCircle className="h-3.5 w-3.5 text-blue-600" /> Luggage List
                </span>
                <span className="text-[8px] font-bold text-pink-500 bg-pink-50 border border-pink-100 px-1.5 py-0.5 rounded">Spring</span>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center space-x-2 text-[10px] text-slate-500">
                  <div className="h-3.5 w-3.5 rounded bg-emerald-500 flex items-center justify-center text-white text-[8px] font-bold">
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                  </div>
                  <span className="line-through text-slate-400">Passport & Booking prints</span>
                </div>
                <div className="flex items-center space-x-2 text-[10px] text-slate-500">
                  <div className="h-3.5 w-3.5 rounded bg-emerald-500 flex items-center justify-center text-white text-[8px] font-bold">
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                  </div>
                  <span className="line-through text-slate-400">Universal plug adapter</span>
                </div>
                <div className="flex items-center space-x-2 text-[10px] text-slate-500">
                  <div className="h-3.5 w-3.5 rounded border border-slate-200 bg-slate-50"></div>
                  <span>Light windbreaker jacket</span>
                </div>
              </div>
            </div>

            {/* Mockup Card 3: Floating Budget Chart */}
            <div className="absolute -top-6 -right-6 bg-white/95 border border-slate-100 p-4 rounded-xl shadow-lg w-48 text-left z-20 hover:scale-105 transition-transform duration-200 transform rotate-[2deg]">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2.5">
                <span className="text-[11px] font-bold text-slate-800">Estimated Stays</span>
                <span className="text-[10px] font-bold text-emerald-600">$480</span>
              </div>
              <div className="space-y-2">
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[8px] font-bold text-slate-400">
                    <span>Hotels</span>
                    <span>40%</span>
                  </div>
                  <div className="h-1 bg-slate-150 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 w-[40%] rounded-full"></div>
                  </div>
                </div>
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[8px] font-bold text-slate-400">
                    <span>Dining</span>
                    <span>25%</span>
                  </div>
                  <div className="h-1 bg-slate-150 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-500 w-[25%] rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Features Grid Section */}
      <section className="bg-white py-20 md:py-28 border-t border-slate-150 relative">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Everything you need for the perfect trip
            </h2>
            <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
              Forget hours of tedious travel research. RoamAI automates planning so you can focus on the adventure.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1: AI Itinerary */}
            <div className="bg-[#F8FAFC] border border-slate-100 p-8 rounded-2xl hover:bg-white hover:border-blue-200 hover:shadow-xl transition-all duration-300 flex flex-col text-left space-y-4 group">
              <div className="h-12 w-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                <Compass className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">AI Itinerary</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Smart day-by-day plans tailored specifically around your interests, days, and selected budget category.
              </p>
            </div>

            {/* Feature 2: Hotel Recommendations */}
            <div className="bg-[#F8FAFC] border border-slate-100 p-8 rounded-2xl hover:bg-white hover:border-purple-200 hover:shadow-xl transition-all duration-300 flex flex-col text-left space-y-4 group">
              <div className="h-12 w-12 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 transition-colors group-hover:bg-purple-600 group-hover:text-white">
                <HotelIcon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Hotel Recommendations</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Curated lodging suggestions matching your exact budget tier, ratings, and location proximity.
              </p>
            </div>

            {/* Feature 3: Packing Assistant */}
            <div className="bg-[#F8FAFC] border border-slate-100 p-8 rounded-2xl hover:bg-white hover:border-emerald-200 hover:shadow-xl transition-all duration-300 flex flex-col text-left space-y-4 group">
              <div className="h-12 w-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                <CheckCircle className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Packing Assistant</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Weather-based smart packing lists. Stay prepared for local seasons and check off items directly on your phone.
              </p>
            </div>

            {/* Feature 4: Budget Estimator */}
            <div className="bg-[#F8FAFC] border border-slate-100 p-8 rounded-2xl hover:bg-white hover:border-cyan-200 hover:shadow-xl transition-all duration-300 flex flex-col text-left space-y-4 group">
              <div className="h-12 w-12 rounded-xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-cyan-600 transition-colors group-hover:bg-cyan-600 group-hover:text-white">
                <DollarSign className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Budget Estimator</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Visual breakdown of trip costs by categories. Know your expected lodging, food, and transit costs upfront.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 md:py-28 relative">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Plan in 3 Simple Steps
            </h2>
            <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
              Our advanced algorithms transform your inputs into a fully customized travel experience in seconds.
            </p>
          </div>

          <div className="relative">
            {/* Connecting Dotted Line for Desktop */}
            <div className="hidden lg:block absolute top-12 left-[15%] right-[15%] h-0.5 border-t-2 border-dashed border-slate-200 -z-10"></div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-8">
              
              {/* Step 1 */}
              <div className="flex flex-col items-center text-center space-y-4 group">
                <div className="h-16 w-16 rounded-2xl bg-white border border-slate-150 shadow-md flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform duration-300 relative">
                  <span className="absolute -top-2.5 -left-2.5 h-6 w-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">1</span>
                  <Map className="h-7 w-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Tell Us Your Plan</h3>
                <p className="text-slate-500 text-sm leading-relaxed max-w-xs">
                  Enter your target destination, total travel days, desired budget level, and personal interests.
                </p>
              </div>

              {/* Step 2 */}
              <div className="flex flex-col items-center text-center space-y-4 group">
                <div className="h-16 w-16 rounded-2xl bg-white border border-slate-150 shadow-md flex items-center justify-center text-purple-600 group-hover:scale-110 transition-transform duration-300 relative">
                  <span className="absolute -top-2.5 -left-2.5 h-6 w-6 rounded-full bg-purple-600 text-white text-xs font-bold flex items-center justify-center">2</span>
                  <Sparkles className="h-7 w-7 animate-pulse" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">AI Creates Itinerary</h3>
                <p className="text-slate-500 text-sm leading-relaxed max-w-xs">
                  Our advanced AI processes local sights, maps optimized routes, and outputs a complete visual plan.
                </p>
              </div>

              {/* Step 3 */}
              <div className="flex flex-col items-center text-center space-y-4 group">
                <div className="h-16 w-16 rounded-2xl bg-white border border-slate-150 shadow-md flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform duration-300 relative">
                  <span className="absolute -top-2.5 -left-2.5 h-6 w-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">3</span>
                  <Compass className="h-7 w-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Customize & Go</h3>
                <p className="text-slate-500 text-sm leading-relaxed max-w-xs">
                  Tweak schedule items, regenerate specific days, check off items dynamically, and hit the road!
                </p>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="bg-blue-50/50 py-20 md:py-28 border-y border-slate-150 relative">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Loved by Travelers Worldwide
            </h2>
            <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
              Explore stories from travel enthusiasts who planned their dream vacations with RoamAI.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Testimonial 1 */}
            <div className="bg-white border border-slate-100 p-8 rounded-2xl shadow-sm text-left flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="space-y-4">
                <div className="flex text-amber-400 space-x-0.5">
                  {Array(5).fill(0).map((_, i) => (
                    <Star key={i} className="h-4.5 w-4.5 fill-current" />
                  ))}
                </div>
                <p className="text-slate-655 text-sm leading-relaxed font-medium">
                  "RoamAI planned my Tokyo trip perfectly! The budget estimations were spot on, and the packing assistant saved me from forgetting my plug adapters. Highly recommend!"
                </p>
              </div>
              <div className="flex items-center space-x-3 pt-6 border-t border-slate-100 mt-6">
                <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-600 font-bold flex items-center justify-center text-sm">
                  SM
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Sarah M.</h4>
                  <p className="text-[10px] text-slate-400 font-medium">New York, NY</p>
                </div>
              </div>
            </div>

            {/* Testimonial 2 */}
            <div className="bg-white border border-slate-100 p-8 rounded-2xl shadow-sm text-left flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="space-y-4">
                <div className="flex text-amber-400 space-x-0.5">
                  {Array(5).fill(0).map((_, i) => (
                    <Star key={i} className="h-4.5 w-4.5 fill-current" />
                  ))}
                </div>
                <p className="text-slate-655 text-sm leading-relaxed font-medium">
                  "I loved being able to regenerate specific days. When I wanted to change Day 3 in Paris, RoamAI gave me three fresh cultural options instantly. Outstanding design!"
                </p>
              </div>
              <div className="flex items-center space-x-3 pt-6 border-t border-slate-100 mt-6">
                <div className="h-10 w-10 rounded-full bg-purple-100 text-purple-600 font-bold flex items-center justify-center text-sm">
                  DK
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">David K.</h4>
                  <p className="text-[10px] text-slate-400 font-medium">Chicago, IL</p>
                </div>
              </div>
            </div>

            {/* Testimonial 3 */}
            <div className="bg-white border border-slate-100 p-8 rounded-2xl shadow-sm text-left flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="space-y-4">
                <div className="flex text-amber-400 space-x-0.5">
                  {Array(5).fill(0).map((_, i) => (
                    <Star key={i} className="h-4.5 w-4.5 fill-current" />
                  ))}
                </div>
                <p className="text-slate-655 text-sm leading-relaxed font-medium">
                  "The weather-based packing list is genius. It told me exactly what layers to bring to Switzerland in Autumn, and checking items off on my phone kept me organized."
                </p>
              </div>
              <div className="flex items-center space-x-3 pt-6 border-t border-slate-100 mt-6">
                <div className="h-10 w-10 rounded-full bg-emerald-100 text-emerald-600 font-bold flex items-center justify-center text-sm">
                  ER
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Elena R.</h4>
                  <p className="text-[10px] text-slate-400 font-medium">London, UK</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA / Final Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 md:py-28 relative">
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-3xl p-12 md:p-20 text-white text-center shadow-2xl relative overflow-hidden">
          {/* Decorative gradients */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-2xl -z-5"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/10 rounded-full blur-2xl -z-5"></div>

          {/* Dotted path SVG trace inside card */}
          <div className="absolute inset-0 pointer-events-none -z-5 opacity-20">
            <svg className="w-full h-full animate-pulse" viewBox="0 0 800 300" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M 50,150 Q 400,0 750,150" stroke="white" strokeWidth="3" strokeDasharray="10 10" />
            </svg>
          </div>

          <div className="relative space-y-6 max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Your dream trip is just one click away
            </h2>
            <p className="text-blue-100 text-sm sm:text-base leading-relaxed max-w-md mx-auto">
              Join thousands of travelers who plan smarter, pack correctly, and explore with RoamAI.
            </p>
            <div className="pt-4">
              <Link
                href="/planner"
                className="inline-flex items-center space-x-2 rounded-xl bg-white hover:bg-slate-50 px-8 py-4 text-base font-bold text-blue-600 shadow-xl transition-all duration-200 transform hover:scale-105"
              >
                <Compass className="h-5 w-5 rotate-45 text-blue-650" />
                <span>Start Planning for Free</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
