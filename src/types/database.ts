// Database types matching Supabase schema
export type AppRole = 'donor' | 'orphanage' | 'ngo' | 'admin';
export type VerificationStatus = 'pending' | 'approved' | 'rejected';
export type DonationType = 'clothes' | 'food' | 'stationery' | 'medicine' | 'money';
export type PriorityLevel = 'critical' | 'urgent' | 'medium' | 'low';
export type DonationStatus = 'pending' | 'accepted' | 'rejected' | 'scheduled' | 'completed';

export interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  mobile_number: string;
  email: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
  created_at: string;
}

export interface NGO {
  id: string;
  user_id: string;
  ngo_name: string;
  registration_number: string;
  mobile_number: string;
  email: string;
  city: string;
  address: string;
  certificate_url: string | null;
  verification_status: VerificationStatus;
  verified_at: string | null;
  verified_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Orphanage {
  id: string;
  user_id: string | null;
  ngo_id: string | null;
  orphanage_name: string;
  contact_number: string;
  email: string | null;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  children_count: number;
  established_year: number | null;
  certificate_url: string | null;
  image_url: string | null;
  verification_status: VerificationStatus;
  verified_at: string | null;
  verified_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Donor {
  id: string;
  user_id: string;
  full_name: string;
  mobile_number: string;
  email: string;
  city: string | null;
  latitude: number;
  longitude: number;
  created_at: string;
  updated_at: string;
}

export interface OrphanageNeed {
  id: string;
  orphanage_id: string;
  type: DonationType;
  priority: PriorityLevel;
  description: string | null;
  quantity: number | null;
  amount_needed: number | null;
  is_fulfilled: boolean;
  created_at: string;
  updated_at: string;
}

export interface Donation {
  id: string;
  donor_id: string | null;
  orphanage_id: string | null;
  ngo_id: string | null;
  donation_type: DonationType;
  quantity: number | null;
  amount: number | null;
  condition: string | null;
  description: string | null;
  purpose: string | null;
  frequency: string | null;
  pickup_address: string | null;
  preferred_pickup_time: string | null;
  scheduled_pickup_time: string | null;
  status: DonationStatus;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  donor?: Donor;
  orphanage?: Orphanage;
}
