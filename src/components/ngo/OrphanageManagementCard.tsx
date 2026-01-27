import { Building2, MapPin, Users, Calendar, CheckCircle, XCircle, FileText, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Orphanage } from '@/types/database';

interface OrphanageManagementCardProps {
  orphanage: Orphanage;
  onVerify: (id: string, status: 'approved' | 'rejected') => void;
}

export default function OrphanageManagementCard({ orphanage, onVerify }: OrphanageManagementCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    }
  };

  return (
    <Card variant="interactive">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base">{orphanage.orphanage_name}</CardTitle>
              <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                <MapPin className="h-3 w-3" />
                {orphanage.city}
              </div>
            </div>
          </div>
          <Badge variant="outline" className={getStatusColor(orphanage.verification_status)}>
            {orphanage.verification_status}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground flex items-center gap-1">
            <Users className="h-4 w-4" />
            Children
          </span>
          <span className="font-medium">{orphanage.children_count}</span>
        </div>

        {orphanage.established_year && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              Established
            </span>
            <span className="font-medium">{orphanage.established_year}</span>
          </div>
        )}

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Contact</span>
          <span className="font-medium">{orphanage.contact_number}</span>
        </div>

        <p className="text-sm text-muted-foreground">{orphanage.address}</p>

        {orphanage.certificate_url && (
          <a
            href={orphanage.certificate_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <FileText className="h-4 w-4" />
            View Certificate
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </CardContent>

      {orphanage.verification_status === 'pending' && (
        <CardFooter className="flex gap-2 pt-0">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={() => onVerify(orphanage.id, 'rejected')}
          >
            <XCircle className="h-4 w-4 mr-1" />
            Reject
          </Button>
          <Button
            size="sm"
            className="flex-1 bg-green-600 hover:bg-green-700"
            onClick={() => onVerify(orphanage.id, 'approved')}
          >
            <CheckCircle className="h-4 w-4 mr-1" />
            Approve
          </Button>
        </CardFooter>
      )}

      {orphanage.verification_status === 'approved' && orphanage.verified_at && (
        <CardFooter className="pt-0">
          <div className="w-full p-3 rounded-lg bg-green-50 border border-green-100">
            <div className="flex items-center gap-2 text-green-700 text-sm">
              <CheckCircle className="h-4 w-4" />
              <span>Verified by NGO on {new Date(orphanage.verified_at).toLocaleDateString()}</span>
            </div>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
