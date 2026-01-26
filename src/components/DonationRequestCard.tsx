import { Check, X, Clock, MapPin, Calendar, Package } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DonationRequest } from '@/types';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

interface DonationRequestCardProps {
  request: DonationRequest;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
}

const statusConfig = {
  pending: { label: 'Pending', className: 'bg-warning/10 text-warning border-warning/20' },
  accepted: { label: 'Accepted', className: 'bg-success/10 text-success border-success/20' },
  rejected: { label: 'Rejected', className: 'bg-destructive/10 text-destructive border-destructive/20' },
  completed: { label: 'Completed', className: 'bg-primary/10 text-primary border-primary/20' },
};

const typeIcons: Record<string, string> = {
  clothes: '👕',
  food: '🍱',
  stationery: '📚',
  medicine: '💊',
  money: '💰',
};

export function DonationRequestCard({ request, onAccept, onReject }: DonationRequestCardProps) {
  const { donation, status, createdAt } = request;
  const isMoney = donation.type === 'money';

  return (
    <Card variant="flat" className="border overflow-hidden">
      <CardContent className="p-0">
        <div className="flex">
          {/* Icon Section */}
          <div className="flex items-center justify-center w-20 bg-accent/50">
            <span className="text-4xl">{typeIcons[donation.type]}</span>
          </div>
          
          {/* Content Section */}
          <div className="flex-1 p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="font-semibold capitalize">{donation.type} Donation</h4>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatDistanceToNow(createdAt, { addSuffix: true })}
                </p>
              </div>
              <Badge variant="outline" className={cn(statusConfig[status].className)}>
                {statusConfig[status].label}
              </Badge>
            </div>

            {/* Details */}
            {isMoney ? (
              <div className="space-y-1">
                <p className="text-lg font-bold text-primary">
                  ₹{(donation as any).amount.toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground capitalize">
                  Purpose: {(donation as any).purpose} • {(donation as any).frequency}
                </p>
              </div>
            ) : (
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Package className="h-4 w-4" />
                  <span>Quantity: {(donation as any).quantity} • {(donation as any).condition} condition</span>
                </div>
                <div className="flex items-start gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4 flex-shrink-0 mt-0.5" />
                  <span>{(donation as any).pickupAddress}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Pickup: {(donation as any).preferredPickupTime}</span>
                </div>
              </div>
            )}

            {/* Actions for pending requests */}
            {status === 'pending' && (
              <div className="flex gap-2 pt-2">
                <Button
                  variant="default"
                  size="sm"
                  className="flex-1"
                  onClick={() => onAccept(request.id)}
                >
                  <Check className="h-4 w-4 mr-1" />
                  Accept
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => onReject(request.id)}
                >
                  <X className="h-4 w-4 mr-1" />
                  Reject
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
