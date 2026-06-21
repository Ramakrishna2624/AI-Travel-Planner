export interface User {
  _id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  _id: string;
  name: string;
  email: string;
  token: string;
}

export interface Hotel {
  name: string;
  rating: string;
  priceRange: string;
  description: string;
  location: string;
}

export interface Activity {
  title: string;
  description: string;
  estimatedCostUSD: string;
  timeOfDay: 'Morning' | 'Afternoon' | 'Evening';
}

export interface DayPlan {
  dayNumber: number;
  activities: Activity[];
}

export interface PackingItem {
  item: string;
  packed: boolean;
}

export interface PackingListCategorized {
  documents: PackingItem[];
  clothing: PackingItem[];
  gear: PackingItem[];
  accessories: PackingItem[];
}

export interface Itinerary {
  destination: string;
  durationDays: number;
  budgetTier: 'Low' | 'Medium' | 'High';
  interests: string[];
  itinerary: DayPlan[];
  estimatedBudget: { [category: string]: number };
  hotels: Hotel[];
  packingList: PackingListCategorized;
  season?: 'Spring' | 'Summer' | 'Autumn' | 'Winter';
  tripOverview?: string;
}

export interface Trip {
  _id: string;
  userId: string;
  destination: string;
  durationDays: number;
  budgetTier: 'Low' | 'Medium' | 'High';
  interests: string[];
  itinerary: DayPlan[];
  estimatedBudget: { [category: string]: number };
  hotels: Hotel[];
  packingList: PackingListCategorized;
  season?: 'Spring' | 'Summer' | 'Autumn' | 'Winter';
  createdAt: string;
}

export interface TripInput {
  destination: string;
  durationDays: number;
  budgetTier: 'Low' | 'Medium' | 'High';
  interests: string[];
  season?: 'Spring' | 'Summer' | 'Autumn' | 'Winter';
}
