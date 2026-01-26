import { OrphanageListing, DonationRequest, OrphanageNeed } from '@/types';

// Mock orphanage data
export const mockOrphanages: OrphanageListing[] = [
  {
    id: '1',
    name: 'Sunshine Children Home',
    location: {
      city: 'Mumbai',
      address: '123 Hope Street, Andheri West',
      latitude: 19.1364,
      longitude: 72.8296,
    },
    isVerified: true,
    childrenCount: 45,
    establishedYear: 2005,
    needs: [
      {
        id: 'n1',
        orphanageId: '1',
        type: 'food',
        priority: 'critical',
        description: 'Rice, dal, and vegetables for 45 children',
        quantity: 100,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'n2',
        orphanageId: '1',
        type: 'clothes',
        priority: 'urgent',
        description: 'Winter clothes for children aged 5-12',
        quantity: 50,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ],
  },
  {
    id: '2',
    name: 'Little Angels Orphanage',
    location: {
      city: 'Mumbai',
      address: '456 Care Lane, Bandra',
      latitude: 19.0596,
      longitude: 72.8295,
    },
    isVerified: true,
    childrenCount: 32,
    establishedYear: 2010,
    needs: [
      {
        id: 'n3',
        orphanageId: '2',
        type: 'stationery',
        priority: 'medium',
        description: 'School supplies for new academic year',
        quantity: 100,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'n4',
        orphanageId: '2',
        type: 'medicine',
        priority: 'urgent',
        description: 'Basic medicines and first aid supplies',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ],
  },
  {
    id: '3',
    name: 'Hope Foundation',
    location: {
      city: 'Pune',
      address: '789 Blessing Road, Kothrud',
      latitude: 18.5074,
      longitude: 73.8077,
    },
    isVerified: true,
    childrenCount: 28,
    establishedYear: 2015,
    needs: [
      {
        id: 'n5',
        orphanageId: '3',
        type: 'money',
        priority: 'critical',
        description: 'Funds for building renovation',
        amountNeeded: 50000,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'n6',
        orphanageId: '3',
        type: 'food',
        priority: 'medium',
        description: 'Monthly grocery supplies',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ],
  },
  {
    id: '4',
    name: 'Caring Hearts Home',
    location: {
      city: 'Mumbai',
      address: '321 Compassion Ave, Juhu',
      latitude: 19.1075,
      longitude: 72.8263,
    },
    isVerified: false,
    childrenCount: 20,
    establishedYear: 2018,
    needs: [
      {
        id: 'n7',
        orphanageId: '4',
        type: 'clothes',
        priority: 'low',
        description: 'Summer clothes for children',
        quantity: 30,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ],
  },
  {
    id: '5',
    name: 'New Beginnings Center',
    location: {
      city: 'Delhi',
      address: '555 Unity Street, Dwarka',
      latitude: 28.5921,
      longitude: 77.0460,
    },
    isVerified: true,
    childrenCount: 55,
    establishedYear: 2008,
    needs: [
      {
        id: 'n8',
        orphanageId: '5',
        type: 'medicine',
        priority: 'critical',
        description: 'Urgent medical supplies needed',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'n9',
        orphanageId: '5',
        type: 'stationery',
        priority: 'urgent',
        description: 'Books and notebooks for 55 children',
        quantity: 200,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ],
  },
];

// Mock donation requests
export const mockDonationRequests: DonationRequest[] = [
  {
    id: 'dr1',
    donorId: 'donor1',
    orphanageId: '1',
    donation: {
      type: 'clothes',
      quantity: 20,
      pickupAddress: '100 Main Street, Andheri',
      preferredPickupTime: '10:00 AM - 12:00 PM',
      condition: 'good',
      description: 'Winter jackets and sweaters',
    },
    status: 'pending',
    createdAt: new Date(Date.now() - 86400000),
    updatedAt: new Date(Date.now() - 86400000),
  },
  {
    id: 'dr2',
    donorId: 'donor2',
    orphanageId: '1',
    donation: {
      type: 'food',
      quantity: 50,
      pickupAddress: '200 Park Avenue, Bandra',
      preferredPickupTime: '2:00 PM - 4:00 PM',
      condition: 'good',
      description: 'Rice and dal packets',
    },
    status: 'accepted',
    createdAt: new Date(Date.now() - 172800000),
    updatedAt: new Date(Date.now() - 86400000),
  },
  {
    id: 'dr3',
    donorId: 'donor3',
    orphanageId: '1',
    donation: {
      type: 'money',
      amount: 5000,
      purpose: 'education',
      frequency: 'one-time',
    },
    status: 'completed',
    createdAt: new Date(Date.now() - 259200000),
    updatedAt: new Date(Date.now() - 172800000),
  },
];

// Calculate distance between two coordinates using Haversine formula
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

// Get orphanages with calculated distances
export function getOrphanagesWithDistance(
  userLat: number = 19.0760, // Default: Mumbai
  userLon: number = 72.8777
): OrphanageListing[] {
  return mockOrphanages.map((orphanage) => ({
    ...orphanage,
    distance: calculateDistance(
      userLat,
      userLon,
      orphanage.location.latitude,
      orphanage.location.longitude
    ),
  }));
}

// Filter and sort functions
export function filterOrphanages(
  orphanages: OrphanageListing[],
  filter: 'all' | 'near' | 'urgent' | 'recent'
): OrphanageListing[] {
  let filtered = [...orphanages].filter(o => o.isVerified);
  
  switch (filter) {
    case 'near':
      return filtered.sort((a, b) => (a.distance || 0) - (b.distance || 0));
    case 'urgent':
      return filtered.sort((a, b) => {
        const priorityOrder = { critical: 0, urgent: 1, medium: 2, low: 3 };
        const aMaxPriority = Math.min(
          ...a.needs.map((n) => priorityOrder[n.priority])
        );
        const bMaxPriority = Math.min(
          ...b.needs.map((n) => priorityOrder[n.priority])
        );
        return aMaxPriority - bMaxPriority;
      });
    case 'recent':
      return filtered.sort(
        (a, b) => (b.establishedYear || 0) - (a.establishedYear || 0)
      );
    default:
      return filtered;
  }
}
