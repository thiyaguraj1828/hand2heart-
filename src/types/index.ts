// User types
export type UserRole = 'donor' | 'orphanage';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  fullName?: string;
  mobileNumber: string;
  createdAt: Date;
}

export interface DonorUser extends User {
  role: 'donor';
  fullName: string;
}

export interface OrphanageUser extends User {
  role: 'orphanage';
  orphanageName: string;
  location: {
    city: string;
    address: string;
    latitude: number;
    longitude: number;
  };
  certificateUrl?: string;
  verificationStatus: 'pending' | 'approved' | 'rejected';
}

// Donation types
export type DonationType = 'clothes' | 'food' | 'stationery' | 'medicine' | 'money';

export type DonationPriority = 'critical' | 'urgent' | 'medium' | 'low';

export interface PhysicalDonation {
  type: Exclude<DonationType, 'money'>;
  quantity: number;
  pickupAddress: string;
  preferredPickupTime: string;
  condition: 'usable' | 'good';
  description?: string;
}

export interface MoneyDonation {
  type: 'money';
  amount: number;
  purpose: 'food' | 'education' | 'medical' | 'general';
  frequency: 'one-time' | 'monthly';
}

export type DonationData = PhysicalDonation | MoneyDonation;

export interface DonationRequest {
  id: string;
  donorId: string;
  orphanageId: string;
  donation: DonationData;
  status: 'pending' | 'accepted' | 'rejected' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

// Orphanage needs
export interface OrphanageNeed {
  id: string;
  orphanageId: string;
  type: DonationType;
  priority: DonationPriority;
  description: string;
  quantity?: number;
  amountNeeded?: number;
  createdAt: Date;
  updatedAt: Date;
}

// Orphanage listing
export interface OrphanageListing {
  id: string;
  name: string;
  location: {
    city: string;
    address: string;
    latitude: number;
    longitude: number;
  };
  distance?: number;
  isVerified: boolean;
  needs: OrphanageNeed[];
  imageUrl?: string;
  childrenCount?: number;
  establishedYear?: number;
}
