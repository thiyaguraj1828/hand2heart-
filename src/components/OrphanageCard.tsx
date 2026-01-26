import { MapPin, Users, CheckCircle, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { OrphanageListing, DonationPriority } from '@/types';
import { cn } from '@/lib/utils';

interface OrphanageCardProps {
  orphanage: OrphanageListing;
  onDonate: (orphanage: OrphanageListing) => void;
}

const priorityConfig: Record<DonationPriority, { label: string; className: string }> = {
  critical: { label: 'Critical', className: 'bg-destructive/10 text-destructive border-destructive/20' },
  urgent: { label: 'Urgent', className: 'bg-warning/10 text-warning border-warning/20' },
  medium: { label: 'Medium', className: 'bg-primary/10 text-primary border-primary/20' },
  low: { label: 'Low', className: 'bg-muted text-muted-foreground border-border' },
};

export function OrphanageCard({ orphanage, onDonate }: OrphanageCardProps) {
  const highestPriorityNeed = orphanage.needs.reduce((highest, need) => {
    const priorityOrder = { critical: 0, urgent: 1, medium: 2, low: 3 };
    return priorityOrder[need.priority] < priorityOrder[highest.priority] ? need : highest;
  }, orphanage.needs[0]);

  return (
    <Card variant="elevated" className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-lg truncate">{orphanage.name}</h3>
              {orphanage.isVerified && (
                <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" fill="currentColor" />
              )}
            </div>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 flex-shrink-0" />
              <span className="truncate">{orphanage.location.city}, {orphanage.location.address}</span>
            </div>
          </div>
          {orphanage.distance !== undefined && (
            <Badge variant="secondary" className="flex-shrink-0">
              {orphanage.distance.toFixed(1)} km
            </Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Stats */}
        <div className="flex items-center gap-4 text-sm">
          {orphanage.childrenCount && (
            <div className="flex items-center gap-1 text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>{orphanage.childrenCount} children</span>
            </div>
          )}
          {orphanage.establishedYear && (
            <span className="text-muted-foreground">
              Est. {orphanage.establishedYear}
            </span>
          )}
        </div>

        {/* Needs Summary */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
            <span>Current Needs</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {orphanage.needs.slice(0, 3).map((need) => (
              <Badge
                key={need.id}
                variant="outline"
                className={cn('capitalize', priorityConfig[need.priority].className)}
              >
                {need.type} - {priorityConfig[need.priority].label}
              </Badge>
            ))}
            {orphanage.needs.length > 3 && (
              <Badge variant="outline" className="text-muted-foreground">
                +{orphanage.needs.length - 3} more
              </Badge>
            )}
          </div>
        </div>

        {/* Action */}
        <Button 
          variant="mint-outline" 
          className="w-full"
          onClick={() => onDonate(orphanage)}
        >
          Donate Now
        </Button>
      </CardContent>
    </Card>
  );
}
