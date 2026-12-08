export type UserRole = 'customer' | 'repairer' | 'admin';

export interface User {
  id: number;
  email: string;
  full_name: string;
  phone?: string;
  role: UserRole;
  avatar_url?: string;
  created_at: string;
  is_active: boolean;
  email_verified?: boolean;
}

export interface RepairCategory {
  id: number;
  name: string;
  slug: string;
  group?: 'Home Repair' | 'Appliances' | 'Electronics' | 'Vehicle Repair' | 'Personal Items' | 'Other Services';
  description: string;
  icon_name: string;
  image_url?: string;
  active_repairers_count?: number;
}

export interface RepairServiceItem {
  id?: number;
  service_name: string;
  category_id?: number;
  description?: string;
  min_price: number;
  max_price: number;
  visiting_charge: number;
  labour_charge: number;
  parts_charge?: number;
  price_unit?: string;
  estimated_duration?: string;
  warranty_info?: string;
  home_visit_available: boolean;
}

export interface RepairerProfile {
  id: number;
  user_id: number;
  business_name: string;
  bio?: string;
  profile_image?: string;
  skills: string[];
  service_city: string; // e.g. "Hyderabad, Telangana"
  locality?: string; // e.g. "Madhapur", "Kukatpally"
  service_address?: string;
  latitude: number;
  longitude: number;
  service_radius_km: number;
  rating: number;
  review_count: number;
  is_verified: boolean;
  years_experience: number;
  starting_price?: number; // Starting service price in ₹
  visiting_charge?: number; // Visiting charge in ₹ (e.g. ₹150 - ₹300)
  home_service_available?: boolean;
  shop_service_available?: boolean;
  working_hours?: string;
  phone_public?: string;
  whatsapp_number?: string;
  languages?: string[];
  is_available: boolean;
  categories: RepairCategory[];
  services?: RepairServiceItem[];
}

export type RequestStatus = 
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'quote_provided'
  | 'customer_approved'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface RepairRequestImage {
  id: number;
  request_id: number;
  image_url: string;
  caption?: string;
  is_primary: boolean;
}

export interface RepairStatusHistory {
  id: number;
  request_id: number;
  status: RequestStatus;
  note?: string;
  created_at: string;
  created_by_user?: string;
}

export interface RepairQuote {
  id: number;
  request_id: number;
  repairer_id: number;
  repairer_name?: string;
  repairer_avatar?: string;
  labour_cost?: number;
  visiting_charge?: number;
  spare_parts_estimate?: number;
  additional_charges?: number;
  amount: number; // Total estimated amount in ₹
  estimated_days: number;
  expected_completion_time?: string;
  warranty_info?: string;
  note?: string;
  status: 'pending' | 'accepted' | 'declined';
  created_at: string;
}

export interface RepairRequest {
  id: number;
  reference_no: string;
  customer_id: number;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  category_id: number;
  category?: RepairCategory;
  service_name?: string;
  repairer_id?: number;
  repairer?: RepairerProfile;
  title: string;
  item_name: string;
  item_age_years?: number;
  damage_description: string;
  locality?: string; // Hyderabad locality
  location_city: string;
  address_line?: string;
  preferred_date?: string;
  preferred_time?: string;
  service_type: 'drop_off' | 'pickup' | 'on_site' | 'home_service' | 'shop_visit';
  contact_preference: 'phone' | 'email' | 'chat' | 'whatsapp';
  status: RequestStatus;
  created_at: string;
  updated_at: string;
  images: RepairRequestImage[];
  quotes: RepairQuote[];
  status_history: RepairStatusHistory[];
}

export interface Review {
  id: number;
  request_id?: number;
  customer_id: number;
  repairer_id: number;
  customer_name?: string;
  rating: number;
  service_quality_rating?: number;
  worker_behaviour_rating?: number;
  pricing_satisfaction_rating?: number;
  comment: string;
  created_at: string;
}

export interface AIAnalysisResult {
  detected_item: string;
  suggested_category_id?: number;
  suggested_category_name: string;
  visible_issues: string[];
  safety_warnings: string[];
  is_hazardous: boolean;
  repairability_score: number; // 1 to 10
  estimated_complexity: 'Low' | 'Medium' | 'High' | 'Expert Only';
  recommended_steps: string[];
  questions_for_repairer: string[];
  confidence_score: number;
  alternative_reuse_ideas?: string[];
}

export interface SustainabilityMetrics {
  total_repairs_completed: number;
  active_repairers_count: number;
  categories_served_count: number;
  estimated_waste_diverted_kg: number;
  replacement_avoidance_rate: number; // percentage
  sdg_indicators: {
    sdg8_livelihoods_supported: number;
    sdg9_circular_innovation_repairs: number;
    sdg11_local_communities_served: number;
    sdg12_responsible_consumption_units: number;
  };
  metrics_methodology_note: string;
}
