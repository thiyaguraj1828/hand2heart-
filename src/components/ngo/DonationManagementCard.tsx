import { useState } from 'react';
import { 
  Package, 
  User, 
  MapPin, 
  Clock, 
  CheckCircle, 
  XCircle,
  Calendar,
  Building2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Donation, Orphanage, DonationStatus } from '@/types/database';

interface DonationManagementCardProps {
  donation: Donation;
  orphanages: Orphanage[];
  onUpdate: (id: string, status: DonationStatus, scheduledTime?: string) => void;
}

const donationTypeIcons: Record<string, string> = {
  clothes: '👕',
  food: '🍱',
  stationery: '📚',
  medicine: '💊',
  money: '💰',
};

export default function DonationManagementCard({ 
  donation, 
  orphanages, 
  onUpdate 
}: DonationManagementCardProps) {
  const [showSchedule, setShowSchedule] = useState(false);
  const [scheduledTime, setScheduledTime] = useState('');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'accepted':
      case 'scheduled':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'rejected':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    }
  };

  const orphanage = orphanages.find(o => o.id === donation.orphanage_id);

  const handleSchedule = () => {
    if (scheduledTime) {
      onUpdate(donation.id, 'scheduled', scheduledTime);
      setShowSchedule(false);
    }
  };

  return (
    <Card variant="elevated">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="text-3xl">
              {donationTypeIcons[donation.donation_type] || '📦'}
            </div>
            <div>
              <CardTitle className="text-base capitalize flex items-center gap-2">
                {donation.donation_type} Donation
                <Badge variant="outline" className={getStatusColor(donation.status)}>
                  {donation.status}
                </Badge>
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {new Date(donation.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Donor Info */}
        <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
          <User className="h-5 w-5 text-muted-foreground mt-0.5" />
          <div>
            <p className="font-medium">{donation.donor?.full_name || 'Anonymous Donor'}</p>
            {donation.donor?.mobile_number && (
              <p className="text-sm text-muted-foreground">{donation.donor.mobile_number}</p>
            )}
          </div>
        </div>

        {/* Orphanage Info */}
        {orphanage && (
          <div className="flex items-start gap-3 p-3 rounded-lg bg-primary/5">
            <Building2 className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <p className="font-medium">{orphanage.orphanage_name}</p>
              <p className="text-sm text-muted-foreground">{orphanage.city}</p>
            </div>
          </div>
        )}

        {/* Donation Details */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          {donation.quantity && (
            <div>
              <span className="text-muted-foreground">Quantity:</span>
              <span className="ml-2 font-medium">{donation.quantity}</span>
            </div>
          )}
          {donation.amount && (
            <div>
              <span className="text-muted-foreground">Amount:</span>
              <span className="ml-2 font-medium">₹{donation.amount}</span>
            </div>
          )}
          {donation.condition && (
            <div>
              <span className="text-muted-foreground">Condition:</span>
              <span className="ml-2 font-medium capitalize">{donation.condition}</span>
            </div>
          )}
          {donation.purpose && (
            <div>
              <span className="text-muted-foreground">Purpose:</span>
              <span className="ml-2 font-medium capitalize">{donation.purpose}</span>
            </div>
          )}
        </div>

        {/* Pickup Info */}
        {donation.pickup_address && (
          <div className="flex items-start gap-2 text-sm">
            <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-muted-foreground">Pickup Address:</p>
              <p>{donation.pickup_address}</p>
            </div>
          </div>
        )}

        {donation.preferred_pickup_time && (
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">Preferred Time:</span>
            <span>{donation.preferred_pickup_time}</span>
          </div>
        )}

        {donation.scheduled_pickup_time && (
          <div className="flex items-center gap-2 text-sm p-2 rounded-lg bg-blue-50">
            <Calendar className="h-4 w-4 text-blue-600" />
            <span className="text-blue-700">
              Scheduled: {new Date(donation.scheduled_pickup_time).toLocaleString()}
            </span>
          </div>
        )}

        {/* Schedule Pickup Form */}
        {showSchedule && (
          <div className="space-y-3 p-3 rounded-lg border bg-muted/30">
            <Label htmlFor="scheduledTime">Schedule Pickup Time</Label>
            <Input
              id="scheduledTime"
              type="datetime-local"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
            />
            <div className="flex gap-2">
              <Button 
                size="sm" 
                variant="outline" 
                onClick={() => setShowSchedule(false)}
              >
                Cancel
              </Button>
              <Button size="sm" onClick={handleSchedule}>
                Confirm Schedule
              </Button>
            </div>
          </div>
        )}
      </CardContent>

      {donation.status === 'pending' && (
        <CardFooter className="flex gap-2 pt-0">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={() => onUpdate(donation.id, 'rejected')}
          >
            <XCircle className="h-4 w-4 mr-1" />
            Reject
          </Button>
          <Button
            size="sm"
            className="flex-1"
            onClick={() => onUpdate(donation.id, 'accepted')}
          >
            <CheckCircle className="h-4 w-4 mr-1" />
            Accept
          </Button>
        </CardFooter>
      )}

      {donation.status === 'accepted' && (
        <CardFooter className="flex gap-2 pt-0">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => setShowSchedule(true)}
          >
            <Calendar className="h-4 w-4 mr-1" />
            Schedule Pickup
          </Button>
          <Button
            size="sm"
            className="flex-1 bg-green-600 hover:bg-green-700"
            onClick={() => onUpdate(donation.id, 'completed')}
          >
            <CheckCircle className="h-4 w-4 mr-1" />
            Mark Complete
          </Button>
        </CardFooter>
      )}

      {donation.status === 'scheduled' && (
        <CardFooter className="pt-0">
          <Button
            size="sm"
            className="w-full bg-green-600 hover:bg-green-700"
            onClick={() => onUpdate(donation.id, 'completed')}
          >
            <CheckCircle className="h-4 w-4 mr-1" />
            Mark as Completed
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
