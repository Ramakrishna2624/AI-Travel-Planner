'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../components/Toast';
import { Trip, DayPlan, Activity, PackingItem, PackingListCategorized } from '../../../types';
import { api } from '../../../lib/api';
import {
  Compass,
  ArrowLeft,
  DollarSign,
  Hotel as HotelIcon,
  CheckCircle,
  Lightbulb,
  Share2,
  Printer,
  Edit2,
  Save,
  Plus,
  Trash2,
  Check,
  Clock,
  Sun,
  Sunset,
  Moon,
  Sparkles,
  ShieldAlert,
  AlertCircle,
  RefreshCw,
  FileText,
  Shirt,
  Zap,
  Info,
  Calendar,
  MapPin,
  Star
} from 'lucide-react';

type TabType = 'itinerary' | 'hotels' | 'packing' | 'budget';

export default function TripDetailPage() {
  const { id } = useParams();
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Tabs and Editing State
  const [activeTab, setActiveTab] = useState<TabType>('itinerary');
  const [selectedDayNumber, setSelectedDayNumber] = useState(1);
  const [isEditMode, setIsEditMode] = useState(false);
  const [localItinerary, setLocalItinerary] = useState<DayPlan[]>([]);
  
  // Loading Spinners for Actions
  const [isSaving, setIsSaving] = useState(false);
  const [isRegeneratingDay, setIsRegeneratingDay] = useState(false);
  const [isGeneratingPacking, setIsGeneratingPacking] = useState(false);
  
  // Packing season state
  const [packingSeason, setPackingSeason] = useState<'Spring' | 'Summer' | 'Autumn' | 'Winter'>('Summer');

  // Adding Activity Form State
  const [newActivityTime, setNewActivityTime] = useState<'Morning' | 'Afternoon' | 'Evening'>('Morning');
  const [newActivityTitle, setNewActivityTitle] = useState('');
  const [newActivityDesc, setNewActivityDesc] = useState('');
  const [newActivityCost, setNewActivityCost] = useState('Free');
  const [showAddForm, setShowAddForm] = useState(false);

  // Updating Activity Inline Form State
  const [editingActivityIndex, setEditingActivityIndex] = useState<number | null>(null);
  const [editActivityTime, setEditActivityTime] = useState<'Morning' | 'Afternoon' | 'Evening'>('Morning');
  const [editActivityTitle, setEditActivityTitle] = useState('');
  const [editActivityDesc, setEditActivityDesc] = useState('');
  const [editActivityCost, setEditActivityCost] = useState('');

  useEffect(() => {
    if (!id) return;

    const fetchTripDetails = async () => {
      try {
        const data = await api.get(`/trips/${id}`);
        setTrip(data);
        setLocalItinerary(data.itinerary || []);
        if (data.season) {
          setPackingSeason(data.season);
        }
      } catch (err: any) {
        console.error('Error fetching trip details:', err);
        setError(err.message || 'Failed to retrieve trip details.');
        showToast('Failed to load trip details.', 'error');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchTripDetails();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [id, user, authLoading, showToast]);

  // Handle Save to DB (PUT Route)
  const handleSaveItinerary = async () => {
    if (!trip) return;
    setIsSaving(true);
    try {
      const updated = await api.put(`/trips/${trip._id}`, {
        itinerary: localItinerary,
      });
      setTrip(updated);
      setIsEditMode(false);
      showToast('Itinerary details saved successfully!', 'success');
    } catch (err: any) {
      console.error('Error updating trip:', err);
      showToast(err.message || 'Failed to save itinerary changes.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Regenerate Specific Day (AI Call)
  const handleRegenerateDay = async () => {
    if (!trip) return;
    setIsRegeneratingDay(true);
    showToast(`Regenerating Day ${selectedDayNumber} schedule...`, 'info');
    
    try {
      const updated = await api.post(`/trips/${trip._id}/regenerate-day`, {
        dayNumber: selectedDayNumber
      });
      setTrip(updated);
      setLocalItinerary(updated.itinerary || []);
      showToast(`Day ${selectedDayNumber} regenerated successfully!`, 'success');
    } catch (err: any) {
      console.error('Regenerate day error:', err);
      showToast(err.message || 'Failed to regenerate day. Please try again.', 'error');
    } finally {
      setIsRegeneratingDay(false);
    }
  };

  // Weather Packing Assistant checklist generator
  const handleGeneratePackingList = async () => {
    if (!trip) return;
    setIsGeneratingPacking(true);
    showToast(`Generating packing checklist for ${packingSeason}...`, 'info');

    try {
      const updated = await api.post(`/trips/${trip._id}/generate-packing`, {
        season: packingSeason
      });
      setTrip(updated);
      showToast('Custom packing list generated successfully!', 'success');
    } catch (err: any) {
      console.error('Generate packing error:', err);
      showToast(err.message || 'Failed to generate packing list.', 'error');
    } finally {
      setIsGeneratingPacking(false);
    }
  };

  // Toggle packing checklist check boolean state
  const handleTogglePackingItem = async (category: keyof PackingListCategorized, index: number) => {
    if (!trip || !trip.packingList) return;

    // Deep copy packing list to edit state safely
    const updatedPackingList = JSON.parse(JSON.stringify(trip.packingList)) as PackingListCategorized;
    
    if (updatedPackingList[category] && updatedPackingList[category][index]) {
      updatedPackingList[category][index].packed = !updatedPackingList[category][index].packed;
    }

    // Instantly update state for UI snappiness
    setTrip({
      ...trip,
      packingList: updatedPackingList
    });

    try {
      // Auto-save check updates directly to MongoDB
      await api.put(`/trips/${trip._id}`, {
        packingList: updatedPackingList
      });
    } catch (err) {
      console.error('Failed to auto-save packed state:', err);
      showToast('Could not save checkmark state to cloud database.', 'error');
    }
  };

  // Add Activity Handler
  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActivityTitle.trim()) return;

    const activity: Activity = {
      title: newActivityTitle,
      description: newActivityDesc,
      estimatedCostUSD: newActivityCost || 'Free',
      timeOfDay: newActivityTime,
    };

    const updatedItinerary = localItinerary.map((day) => {
      if (day.dayNumber === selectedDayNumber) {
        return {
          ...day,
          activities: [...day.activities, activity],
        };
      }
      return day;
    });

    setLocalItinerary(updatedItinerary);
    setNewActivityTitle('');
    setNewActivityDesc('');
    setNewActivityCost('Free');
    setNewActivityTime('Morning');
    setShowAddForm(false);
    showToast('Activity added to timeline draft.', 'info');
  };

  // Remove Activity Handler
  const handleRemoveActivity = (dayNum: number, activityIndex: number) => {
    const updatedItinerary = localItinerary.map((day) => {
      if (day.dayNumber === dayNum) {
        const filtered = day.activities.filter((_, idx) => idx !== activityIndex);
        return {
          ...day,
          activities: filtered,
        };
      }
      return day;
    });
    setLocalItinerary(updatedItinerary);
    setEditingActivityIndex(null);
    showToast('Activity removed from timeline draft.', 'info');
  };

  // Trigger Inline Edit view
  const startEditActivity = (idx: number, act: Activity) => {
    setEditingActivityIndex(idx);
    setEditActivityTime(act.timeOfDay);
    setEditActivityTitle(act.title);
    setEditActivityDesc(act.description);
    setEditActivityCost(act.estimatedCostUSD);
  };

  // Update Activity Handler
  const handleUpdateActivitySubmit = (dayNum: number, activityIndex: number) => {
    const updatedItinerary = localItinerary.map((day) => {
      if (day.dayNumber === dayNum) {
        const mapped = day.activities.map((act, idx) => {
          if (idx === activityIndex) {
            return {
              title: editActivityTitle,
              description: editActivityDesc,
              estimatedCostUSD: editActivityCost,
              timeOfDay: editActivityTime,
            };
          }
          return act;
        });
        return {
          ...day,
          activities: mapped,
        };
      }
      return day;
    });

    setLocalItinerary(updatedItinerary);
    setEditingActivityIndex(null);
    showToast('Activity updated in timeline draft.', 'info');
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({
        title: `My Trip to ${trip?.destination}`,
        text: `Check out my travel plan for ${trip?.durationDays} days in ${trip?.destination}.`,
        url: window.location.href,
      }).catch(console.error);
    } else {
      showToast('URL copied to clipboard!', 'success');
      navigator.clipboard?.writeText(window.location.href);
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
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <Compass className="h-12 w-12 text-slate-700 mb-4 animate-bounce" />
        <h3 className="text-lg font-bold text-white mb-2">Access Denied</h3>
        <p className="text-slate-400 text-xs max-w-sm mb-6">
          Please log in to view this travel itinerary.
        </p>
        <Link
          href="/login"
          className="rounded-xl bg-indigo-600 px-6 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-indigo-700"
        >
          Sign In
        </Link>
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-6">
        <div className="flex items-center justify-center space-x-2 rounded-xl bg-rose-500/10 p-4 border border-rose-500/20 text-rose-400 text-sm">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <span>{error || 'Itinerary could not be loaded.'}</span>
        </div>
        <Link
          href="/trips"
          className="inline-flex items-center space-x-1.5 text-sm font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Trips</span>
        </Link>
      </div>
    );
  }

  const selectedDayPlan = localItinerary.find((d) => d.dayNumber === selectedDayNumber) || localItinerary[0];

  const totalCost = Object.values(trip.estimatedBudget || {}).reduce((sum: number, val: any) => sum + (parseInt(val) || 0), 0);

  // Check if packingList object is empty
  const hasPackingChecklist = trip.packingList && Object.keys(trip.packingList).length > 0;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left text-slate-700">
      
      {/* Navigation Headers */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center space-x-1.5 text-sm font-semibold text-slate-400 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      {/* Main Details Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm relative overflow-hidden">
        {/* Glowing aura backdrops */}
        <div className="absolute -top-24 -left-24 h-48 w-48 rounded-full bg-blue-500/5 blur-3xl"></div>
        <div className="absolute -bottom-24 -right-24 h-48 w-48 rounded-full bg-purple-500/5 blur-3xl"></div>

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center space-x-1 text-xs font-semibold text-blue-600 bg-blue-50 border border-blue-100 px-3 py-1 rounded-full">
                <MapPin className="h-3.5 w-3.5" />
                <span>{trip.destination}</span>
              </span>
              <span className="text-xs font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full flex items-center space-x-1">
                <Calendar className="h-3 w-3" />
                <span>{trip.durationDays} Days ({trip.season})</span>
              </span>
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">
                Budget Type: {trip.budgetTier}
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
              Adventure in {trip.destination}
            </h1>

            {trip.interests && trip.interests.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {trip.interests.map((interest) => (
                  <span
                    key={interest}
                    className="text-[10px] bg-slate-100 text-slate-600 px-2.5 py-1 rounded border border-slate-200 font-semibold"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 md:self-start">
            {isEditMode ? (
              <div className="flex gap-2">
                <button
                  onClick={handleSaveItinerary}
                  disabled={isSaving}
                  className="flex items-center space-x-1.5 rounded-xl bg-blue-600 text-white border border-transparent hover:bg-blue-700 px-4 py-2.5 text-xs font-bold transition-all shadow-md shadow-blue-500/10 disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                </button>
                <button
                  onClick={() => {
                    setIsEditMode(false);
                    setLocalItinerary(trip.itinerary || []);
                    setShowAddForm(false);
                    setEditingActivityIndex(null);
                  }}
                  className="flex items-center space-x-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-bold transition-all text-slate-600"
                >
                  <span>Cancel</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsEditMode(true)}
                className="flex items-center space-x-1.5 rounded-xl border border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100 px-4 py-2.5 text-xs font-bold transition-all"
              >
                <Edit2 className="h-4 w-4" />
                <span>Edit Itinerary</span>
              </button>
            )}
            
            <button
              onClick={handleShare}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-all shadow-sm"
              title="Copy URL Share"
            >
              <Share2 className="h-4 w-4" />
            </button>
            <button
              onClick={handlePrint}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-655 hover:bg-slate-50 hover:text-slate-800 transition-all shadow-sm"
              title="Print"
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
            { id: 'packing', label: 'Weather Packing Assistant', icon: CheckCircle },
            { id: 'budget', label: 'Budget Section', icon: DollarSign },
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

      {/* TAB: Itinerary (EDITABLE & REGENERATABLE) */}
      {activeTab === 'itinerary' && (
        <div className="space-y-6">
          {/* Day selection tabs */}
          <div className="flex flex-wrap gap-2">
            {localItinerary.map((d) => (
              <button
                key={d.dayNumber}
                onClick={() => {
                  setSelectedDayNumber(d.dayNumber);
                  setShowAddForm(false);
                  setEditingActivityIndex(null);
                }}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                  selectedDayNumber === d.dayNumber
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-850'
                }`}
              >
                Day {d.dayNumber}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
            
            {/* Header controls for Edit/Regeneration */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <h3 className="text-lg font-bold text-slate-900 pl-2">
                Day {selectedDayNumber} Schedule
              </h3>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={handleRegenerateDay}
                  disabled={isRegeneratingDay}
                  className="flex items-center space-x-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-bold text-blue-600 hover:bg-blue-100 transition-colors disabled:opacity-50"
                  title="Regenerate only this day using AI"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isRegeneratingDay ? 'animate-spin' : ''}`} />
                  <span>Regenerate Day</span>
                </button>
                {isEditMode && (
                  <button
                    onClick={() => setShowAddForm(true)}
                    className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Activity</span>
                  </button>
                )}
              </div>
            </div>

            {/* Add Activity Form Card */}
            {showAddForm && (
              <form onSubmit={handleAddActivity} className="rounded-xl border border-blue-100 bg-blue-50/50 p-5 space-y-4">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-blue-500 animate-pulse" />
                  New Day {selectedDayNumber} Activity
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Time of Day</label>
                    <select
                      value={newActivityTime}
                      onChange={(e) => setNewActivityTime(e.target.value as any)}
                      className="w-full rounded-lg border border-slate-200 bg-white py-2 px-3 text-slate-800 text-xs focus:border-blue-500 focus:outline-none"
                    >
                      <option value="Morning">Morning</option>
                      <option value="Afternoon">Afternoon</option>
                      <option value="Evening">Evening</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Activity Title</label>
                    <input
                      type="text"
                      required
                      value={newActivityTitle}
                      onChange={(e) => setNewActivityTitle(e.target.value)}
                      placeholder="e.g. Visit Sensoji Temple"
                      className="w-full rounded-lg border border-slate-200 bg-white py-2 px-3 text-slate-800 text-xs focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Description</label>
                  <textarea
                    rows={2}
                    value={newActivityDesc}
                    onChange={(e) => setNewActivityDesc(e.target.value)}
                    placeholder="Short description of what to do or enjoy..."
                    className="w-full rounded-lg border border-slate-200 bg-white py-2 px-3 text-slate-800 text-xs focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Estimated Cost</label>
                    <input
                      type="text"
                      value={newActivityCost}
                      onChange={(e) => setNewActivityCost(e.target.value)}
                      placeholder="e.g. Free or $15"
                      className="w-full rounded-lg border border-slate-200 bg-white py-2 px-3 text-slate-800 text-xs focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div className="flex items-end space-x-2">
                    <button
                      type="submit"
                      className="flex-1 rounded-lg bg-blue-600 py-2 text-xs font-bold text-white hover:bg-blue-700"
                    >
                      Add to Day {selectedDayNumber}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="rounded-lg border border-slate-200 bg-white py-2 px-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Vertical timeline containing day activities */}
            {isRegeneratingDay ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500">
                <RefreshCw className="h-8 w-8 text-blue-500 animate-spin mb-3" />
                <p className="text-sm">Consulting AI model to plan new activities...</p>
              </div>
            ) : selectedDayPlan && selectedDayPlan.activities.length > 0 ? (
              <div className="relative border-l border-slate-100 pl-6 space-y-6">
                {selectedDayPlan.activities.map((activity, idx) => {
                  const isMorning = activity.timeOfDay === 'Morning';
                  const isAfternoon = activity.timeOfDay === 'Afternoon';
                  const isEditing = editingActivityIndex === idx;

                  return (
                     <div key={idx} className="relative">
                      {/* Timeline dot */}
                      <span className="absolute -left-10 top-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-white border border-slate-200 text-blue-500 shadow-sm">
                        {isMorning ? (
                          <Sun className="h-4 w-4 text-amber-500" />
                        ) : isAfternoon ? (
                          <Sunset className="h-4 w-4 text-orange-500" />
                        ) : (
                          <Moon className="h-4 w-4 text-indigo-500" />
                        )}
                      </span>

                      {/* Timeline Card */}
                      <div className="rounded-xl border border-slate-150 bg-slate-50/50 p-5 hover:bg-white hover:border-slate-200 hover:shadow-sm transition-all text-left">
                        {isEditing ? (
                          /* EDITING SINGLE ACTIVITY FORM */
                          <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <div>
                                <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">Time</label>
                                <select
                                  value={editActivityTime}
                                  onChange={(e) => setEditActivityTime(e.target.value as any)}
                                  className="w-full rounded bg-white border border-slate-200 p-1.5 text-slate-800 text-xs focus:border-blue-500 focus:outline-none"
                                >
                                  <option value="Morning">Morning</option>
                                  <option value="Afternoon">Afternoon</option>
                                  <option value="Evening">Evening</option>
                                </select>
                              </div>
                              <div className="md:col-span-2">
                                <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">Title</label>
                                <input
                                  type="text"
                                  value={editActivityTitle}
                                  onChange={(e) => setEditActivityTitle(e.target.value)}
                                  className="w-full rounded bg-white border border-slate-200 p-1.5 text-slate-800 text-xs focus:border-blue-500 focus:outline-none"
                                />
                              </div>
                            </div>
                            <div>
                              <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">Description</label>
                              <textarea
                                value={editActivityDesc}
                                onChange={(e) => setEditActivityDesc(e.target.value)}
                                rows={2}
                                className="w-full rounded bg-white border border-slate-200 p-1.5 text-slate-800 text-xs focus:border-blue-500 focus:outline-none"
                              />
                            </div>
                            <div className="flex items-center justify-between gap-4">
                              <div className="w-1/2">
                                <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">Estimated Cost</label>
                                <input
                                  type="text"
                                  value={editActivityCost}
                                  onChange={(e) => setEditActivityCost(e.target.value)}
                                  className="w-full rounded bg-white border border-slate-200 p-1.5 text-slate-800 text-xs focus:border-blue-500 focus:outline-none"
                                />
                              </div>
                              <div className="flex gap-2 self-end">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateActivitySubmit(selectedDayNumber, idx)}
                                  className="rounded bg-emerald-600 text-white text-xs font-semibold px-3 py-1.5 hover:bg-emerald-700"
                                >
                                  Update
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingActivityIndex(null)}
                                  className="rounded border border-slate-200 text-slate-600 text-xs font-semibold px-3 py-1.5 hover:bg-slate-50"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          /* RENDER NORMAL TIMELINE VIEW */
                          <div>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                              <div className="flex items-center space-x-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-slate-405">
                                  {activity.timeOfDay}
                                </span>
                                <span className="text-slate-305">•</span>
                                <span className="text-sm font-semibold text-slate-850">
                                  {activity.title}
                                </span>
                              </div>
                              <div className="flex items-center space-x-4 text-xs font-medium text-slate-505">
                                <span className="flex items-center text-emerald-600 font-semibold bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded">
                                  Cost: {activity.estimatedCostUSD}
                                </span>
                                
                                {isEditMode && (
                                  <div className="flex items-center space-x-2 border-l border-slate-200 pl-3">
                                    <button
                                      onClick={() => startEditActivity(idx, activity)}
                                      className="text-blue-500 hover:text-blue-700"
                                      title="Edit Activity"
                                    >
                                      <Edit2 className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleRemoveActivity(selectedDayNumber, idx)}
                                      className="text-red-500 hover:text-red-700"
                                      title="Delete Activity"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                            <p className="text-slate-600 text-sm leading-relaxed">
                              {activity.description}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-10 text-slate-500">
                <AlertCircle className="h-8 w-8 mx-auto mb-2 text-slate-400" />
                <p className="text-sm">No activities scheduled for Day {selectedDayNumber}.</p>
                {isEditMode && (
                  <button
                    onClick={() => setShowAddForm(true)}
                    className="mt-3 text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Add the first activity
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: Hotels */}
      {activeTab === 'hotels' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {trip.hotels && trip.hotels.length > 0 ? (
            trip.hotels.map((hotel, index) => (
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
                  
                  <p className="text-slate-650 text-sm leading-relaxed text-left">
                    {hotel.description}
                  </p>
                </div>

                <div className="flex items-center space-x-2 text-xs text-slate-500 mt-6 pt-4 border-t border-slate-100">
                  <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                  <span className="line-clamp-1">{hotel.location}</span>
                </div>
              </div>
            ))
          ) : (
            <p className="text-slate-500 text-sm col-span-2 text-center py-6">No hotel recommendations generated.</p>
          )}
        </div>
      )}

      {/* TAB: Weather Packing Assistant (NEW DESIGN) */}
      {activeTab === 'packing' && (
        <div className="space-y-6">
          
          {/* Explanation Alert Tip */}
          <div className="flex items-start gap-3 rounded-2xl border border-blue-105 bg-blue-50 p-5 text-slate-700">
            <Info className="h-5 w-5 shrink-0 mt-0.5 text-blue-600" />
            <div className="text-left text-xs leading-relaxed space-y-1">
              <p className="font-bold text-slate-905 text-sm">Why the Weather Packing Assistant helps:</p>
              <p>
                Preparing for destinations with differing microclimates can be challenging. By selecting your target season, RoamAI automatically curates a categorized luggage list tailored to expected local temperatures and documentation requirements. Checked items are saved to the cloud, ensuring you never leave chargers, universal plugs, flight prints, or rain protection behind.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm space-y-6">
            
            {/* Season setup and generator */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div className="text-left space-y-1">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-blue-500" />
                  Luggage & Checklist Assistant
                </h3>
                <p className="text-slate-500 text-xs">Curate packing items specifically matching seasonal trends.</p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={packingSeason}
                  onChange={(e) => setPackingSeason(e.target.value as any)}
                  className="rounded-lg border border-slate-200 bg-white py-2 px-3 text-slate-700 text-xs focus:outline-none"
                >
                  <option value="Spring">Spring</option>
                  <option value="Summer">Summer</option>
                  <option value="Autumn">Autumn</option>
                  <option value="Winter">Winter</option>
                </select>
                <button
                  onClick={handleGeneratePackingList}
                  disabled={isGeneratingPacking}
                  className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-colors disabled:opacity-50 shadow-sm"
                >
                  {isGeneratingPacking ? 'Generating...' : 'Regenerate List'}
                </button>
              </div>
            </div>

            {/* Checklist categories rendering */}
            {isGeneratingPacking ? (
              <div className="flex flex-col items-center justify-center py-10">
                <RefreshCw className="h-8 w-8 text-blue-500 animate-spin mb-3" />
                <p className="text-sm text-slate-500">Formulating packing recommendations for {packingSeason}...</p>
              </div>
            ) : hasPackingChecklist ? (
              <div className="space-y-8">
                {(
                  [
                    { id: 'documents', label: 'Essential Documents 📄', color: 'text-blue-600 border-blue-100' },
                    { id: 'clothing', label: 'Weather Clothing 👕', color: 'text-purple-600 border-purple-100' },
                    { id: 'gear', label: 'Gadgets & Gear 🔌', color: 'text-cyan-600 border-cyan-100' },
                    { id: 'accessories', label: 'Travel Accessories 🕶️', color: 'text-amber-605 border-amber-100' },
                  ] as const
                ).map((cat) => {
                  const items = (trip.packingList[cat.id] || []) as PackingItem[];
                  if (items.length === 0) return null;

                  return (
                    <div key={cat.id} className="space-y-3">
                      <h4 className="text-sm font-bold text-slate-805 border-l-4 border-slate-400 pl-2.5 text-left">
                        {cat.label}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {items.map((pkg, idx) => {
                          const isChecked = pkg.packed;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleTogglePackingItem(cat.id, idx)}
                              className={`flex items-center space-x-3 rounded-xl border p-3.5 text-left transition-all ${
                                isChecked
                                  ? 'border-emerald-205 bg-emerald-50/50 text-slate-400'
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
              <div className="text-center py-10 text-slate-500">
                <AlertCircle className="h-8 w-8 mx-auto mb-2 text-slate-400" />
                <h4 className="font-bold text-slate-800 mb-1">No custom checklist compiled</h4>
                <p className="text-xs max-w-sm mx-auto mb-4 text-slate-500">Select your target weather season above to formulate a smart categorized checklist.</p>
                <button
                  onClick={handleGeneratePackingList}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 shadow-sm"
                >
                  Generate List Now
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* TAB: Budget Breakdown */}
      {activeTab === 'budget' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-emerald-500" />
                Estimated Expenses
              </h3>
              <p className="text-slate-500 text-sm mt-1">Calculated budget suggestion tailored to your duration.</p>
            </div>
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl px-5 py-3 shrink-0 text-center">
              <p className="text-xs text-slate-500 font-medium">Total Estimate</p>
              <p className="text-2xl font-black text-emerald-600">${totalCost.toLocaleString()} USD</p>
            </div>
          </div>

          {/* Budget Categories Grid */}
          <div className="space-y-6">
            {trip.estimatedBudget && Object.keys(trip.estimatedBudget).length > 0 ? (
              Object.entries(trip.estimatedBudget).map(([category, cost], index) => {
                // Accent colors for categories
                const schemes = [
                  { bar: 'bg-blue-500', text: 'text-blue-600' },
                  { bar: 'bg-purple-500', text: 'text-purple-600' },
                  { bar: 'bg-cyan-500', text: 'text-cyan-600' },
                  { bar: 'bg-amber-500', text: 'text-amber-600' },
                  { bar: 'bg-rose-500', text: 'text-rose-600' },
                ];
                const scheme = schemes[index % schemes.length];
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
              })
            ) : (
              <p className="text-slate-500 text-sm text-center py-6">No budget items calculated.</p>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
