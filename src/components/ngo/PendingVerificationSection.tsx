import { useState, useEffect } from 'react';
import { Building2, MapPin, Users, FileText, ExternalLink, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { Orphanage } from '@/types/database';
import { toast } from 'sonner';

interface PendingVerificationSectionProps {
  ngoId: string;
  city: string;
  onOrphanageVerified: () => void;
}

export default function PendingVerificationSection({ 
  ngoId, 
  city,
  onOrphanageVerified 
}: PendingVerificationSectionProps) {
  const [pendingOrphanages, setPendingOrphanages] = useState<Orphanage[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());

  const fetchPendingOrphanages = async () => {
    setLoading(true);
    try {
      // Fetch orphanages with pending verification that don't belong to any NGO yet
      const { data, error } = await supabase
        .from('orphanages')
        .select('*')
        .eq('verification_status', 'pending')
        .is('ngo_id', null);

      if (error) throw error;
      setPendingOrphanages((data || []) as Orphanage[]);
    } catch (error) {
      console.error('Error fetching pending orphanages:', error);
      toast.error('Failed to load pending verification requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingOrphanages();
  }, [city]);

  const handleVerification = async (orphanageId: string, approve: boolean) => {
    setProcessingIds(prev => new Set(prev).add(orphanageId));
    
    try {
      const updateData: any = {
        verification_status: approve ? 'approved' : 'rejected',
        verified_at: new Date().toISOString(),
        verified_by: ngoId,
      };

      // If approving, also link the orphanage to this NGO
      if (approve) {
        updateData.ngo_id = ngoId;
      }

      const { error } = await supabase
        .from('orphanages')
        .update(updateData)
        .eq('id', orphanageId);

      if (error) throw error;

      toast.success(`Orphanage ${approve ? 'approved and linked to your NGO' : 'rejected'}`);
      fetchPendingOrphanages();
      onOrphanageVerified();
    } catch (error) {
      console.error('Error updating orphanage:', error);
      toast.error('Failed to update orphanage status');
    } finally {
      setProcessingIds(prev => {
        const next = new Set(prev);
        next.delete(orphanageId);
        return next;
      });
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
          <p className="text-muted-foreground mt-3">Loading verification requests...</p>
        </CardContent>
      </Card>
    );
  }

  if (pendingOrphanages.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Pending Verifications</CardTitle>
              <CardDescription>
                Orphanages requesting verification in your area
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={fetchPendingOrphanages}>
              <RefreshCw className="h-4 w-4 mr-1" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent className="text-center py-8">
          <CheckCircle className="h-12 w-12 mx-auto mb-3 text-green-500 opacity-50" />
          <p className="text-muted-foreground">No pending verification requests</p>
          <p className="text-sm text-muted-foreground mt-1">
            Orphanages that register and need verification will appear here.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              Pending Verifications
              <Badge variant="secondary">{pendingOrphanages.length}</Badge>
            </CardTitle>
            <CardDescription>
              Review and approve orphanage registrations
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={fetchPendingOrphanages}>
            <RefreshCw className="h-4 w-4 mr-1" />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {pendingOrphanages.map((orphanage) => (
          <div 
            key={orphanage.id}
            className="p-4 rounded-lg border bg-card hover:shadow-sm transition-shadow"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-yellow-100">
                  <Building2 className="h-5 w-5 text-yellow-700" />
                </div>
                <div>
                  <h4 className="font-medium">{orphanage.orphanage_name}</h4>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    {orphanage.city}, {orphanage.address}
                  </div>
                </div>
              </div>
              <Badge variant="outline" className="bg-yellow-100 text-yellow-700 border-yellow-200">
                Pending
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-3 text-sm">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span>{orphanage.children_count || 0} children</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Contact:</span>
                <span>{orphanage.contact_number}</span>
              </div>
            </div>

            {orphanage.certificate_url && (
              <a
                href={orphanage.certificate_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-primary hover:underline mb-3"
              >
                <FileText className="h-4 w-4" />
                View Certificate
                <ExternalLink className="h-3 w-3" />
              </a>
            )}

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={() => handleVerification(orphanage.id, false)}
                disabled={processingIds.has(orphanage.id)}
              >
                <XCircle className="h-4 w-4 mr-1" />
                Reject
              </Button>
              <Button
                size="sm"
                className="flex-1 bg-green-600 hover:bg-green-700"
                onClick={() => handleVerification(orphanage.id, true)}
                disabled={processingIds.has(orphanage.id)}
              >
                <CheckCircle className="h-4 w-4 mr-1" />
                Approve & Link
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
