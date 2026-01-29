import { useState } from 'react';
import { 
  Package, 
  User, 
  MapPin, 
  Clock, 
  Building2,
  Link2,
  Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Donation, Orphanage } from '@/types/database';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface DonationAssignmentCardProps {
  donation: Donation;
  orphanages: Orphanage[];
  onAssigned: () => void;
}

const donationTypeIcons: Record<string, string> = {
  clothes: '👕',
  food: '🍱',
  stationery: '📚',
  medicine: '💊',
  money: '💰',
};

export default function DonationAssignmentCard({ 
  donation, 
  orphanages,
  onAssigned
}: DonationAssignmentCardProps) {
  const [selectedOrphanage, setSelectedOrphanage] = useState<string>('');
  const [assigning, setAssigning] = useState(false);

  const handleAssign = async () => {
    if (!selectedOrphanage) {
      toast.error('Please select an orphanage');
      return;
    }

    setAssigning(true);
    try {
      const { error } = await supabase
        .from('donations')
        .update({ 
          orphanage_id: selectedOrphanage,
          status: 'accepted' 
        })
        .eq('id', donation.id);

      if (error) throw error;

      toast.success('Donation assigned to orphanage successfully');
      onAssigned();
    } catch (error) {
      console.error('Error assigning donation:', error);
      toast.error('Failed to assign donation');
    } finally {
      setAssigning(false);
    }
  };

  // Filter to only show approved orphanages
  const approvedOrphanages = orphanages.filter(o => o.verification_status === 'approved');

  return (
    <Card variant="interactive" className="border-l-4 border-l-primary">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="text-3xl">
              {donationTypeIcons[donation.donation_type] || '📦'}
            </div>
            <div>
              <CardTitle className="text-base capitalize flex items-center gap-2">
                {donation.donation_type} Donation
                <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-200">
                  Unassigned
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
            {donation.donor?.city && (
              <p className="text-sm text-muted-foreground">{donation.donor.city}</p>
            )}
          </div>
        </div>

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
        </div>

        {donation.description && (
          <p className="text-sm text-muted-foreground italic">"{donation.description}"</p>
        )}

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

        {/* Orphanage Selection */}
        <div className="space-y-2 pt-2 border-t">
          <label className="text-sm font-medium flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Assign to Orphanage
          </label>
          <Select value={selectedOrphanage} onValueChange={setSelectedOrphanage}>
            <SelectTrigger>
              <SelectValue placeholder="Select an orphanage..." />
            </SelectTrigger>
            <SelectContent>
              {approvedOrphanages.map((orphanage) => (
                <SelectItem key={orphanage.id} value={orphanage.id}>
                  <div className="flex items-center gap-2">
                    <span>{orphanage.orphanage_name}</span>
                    <span className="text-muted-foreground text-xs">({orphanage.city})</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {approvedOrphanages.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No approved orphanages available. Please approve orphanages first.
            </p>
          )}
        </div>
      </CardContent>

      <CardFooter className="pt-0">
        <Button 
          className="w-full" 
          onClick={handleAssign}
          disabled={!selectedOrphanage || assigning || approvedOrphanages.length === 0}
        >
          {assigning ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
              Assigning...
            </>
          ) : (
            <>
              <Link2 className="h-4 w-4 mr-2" />
              Assign to Orphanage
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
