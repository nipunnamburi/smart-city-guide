export interface Place {
  id: number;
  name: string;
  category: string;
  subcategory: string;
  description: string;
  latitude: number;
  longitude: number;
  aqi: number;
  crowdLevel: string;
  status: string;
  setting: 'indoor' | 'outdoor';
  detailsEventTimeOrEvent?: string;
  detailsAdditionalInfo?: string;
}

export interface RouteOption {
  mode: string;
  duration: number; // in mins
  cost: number; // in INR
  co2: number; // in kg
}

export interface ItineraryStep {
  placeId: number;
  timeSlot: string;
  activity: string;
}

export interface ItineraryPlan {
  steps: ItineraryStep[];
  totalAqi: number;
  co2Saved: number; // in kg
}
