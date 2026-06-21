'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../hooks/useAuth';
import { Trip } from '../../types';
import { api } from '../../lib/api';
import TripCard from '../../components/TripCard';
import { Compass, Briefcase, Plus, ArrowLeft } from 'lucide-react';

export default function MyTripsPage() {
  const { user, loading: authLoading } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTrips = async () => {
    try {
      const data = await api.get('/trips');
      setTrips(data);
    } catch (err) {
      console.error('Error fetching trips:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchTrips();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading]);

  const handleDeleteTrip = async (id: string) => {
    try {
      await api.delete(`/trips/${id}`);
      setTrips((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      console.error('Error deleting trip:', err);
      alert('Failed to delete the trip. Please try again.');
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Compass className="h-10 w-10 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center text-slate-600">
        <Compass className="h-12 w-12 text-slate-400 mb-4 animate-bounce" />
        <h3 className="text-xl font-black text-slate-900 mb-2">Access Denied</h3>
        <p className="text-slate-550 text-xs max-w-sm mb-6 leading-relaxed">
          Please log in to view your saved travel itineraries.
        </p>
        <Link
          href="/login"
          className="rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-bold text-white shadow-md hover:bg-blue-700 shadow-blue-500/10"
        >
          Sign In
        </Link>
      </div>
    );
  }
 
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left text-slate-700">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/"
            className="flex items-center space-x-1 text-xs text-slate-400 hover:text-slate-800 mb-2 transition-colors font-medium"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Dashboard</span>
          </Link>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2.5">
            <Briefcase className="h-7 w-7 text-blue-600" />
            <span>My Travel History</span>
          </h1>
        </div>
 
        <Link
          href="/planner"
          className="flex items-center justify-center space-x-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-500/10"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>New Itinerary</span>
        </Link>
      </div>
 
      {trips.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-16 text-center shadow-sm">
          <Compass className="mx-auto h-12 w-12 text-slate-300 mb-4 animate-spin-slow" />
          <h3 className="text-lg font-bold text-slate-800 mb-1">Your travel history is empty!</h3>
          <p className="text-slate-500 text-xs max-w-md mx-auto mb-6 leading-relaxed">
            You haven&apos;t saved any custom travel plans yet. Give our AI engine a destination, and we will formulate an itinerary for you.
          </p>
          <Link
            href="/planner"
            className="inline-flex items-center space-x-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-500/10 hover:bg-blue-750"
          >
            <span>Plan a Trip</span>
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
  );
}
