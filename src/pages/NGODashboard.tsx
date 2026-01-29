import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Building2, 
  Heart, 
  Package, 
  CheckCircle, 
  Clock,
  Plus,
  Users,
  AlertCircle,
  Link2,
  BarChart3
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Header } from '@/components/Header';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Orphanage, Donation, OrphanageNeed } from '@/types/database';
import { toast } from 'sonner';
import AddOrphanageDialog from '@/components/ngo/AddOrphanageDialog';
import OrphanageManagementCard from '@/components/ngo/OrphanageManagementCard';
import DonationManagementCard from '@/components/ngo/DonationManagementCard';
import NeedsMonitoringSection from '@/components/ngo/NeedsMonitoringSection';
import PendingVerificationSection from '@/components/ngo/PendingVerificationSection';
import DonationAssignmentCard from '@/components/ngo/DonationAssignmentCard';
import DonationReportsSection from '@/components/ngo/DonationReportsSection';

interface DashboardStats {
  totalOrphanages: number;
  totalDonations: number;
  pendingDonations: number;
  completedDonations: number;
  unassignedDonations: number;
}

export default function NGODashboard() {
  const navigate = useNavigate();
  const { user, role, ngoData, isLoading, isAuthenticated } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalOrphanages: 0,
    totalDonations: 0,
    pendingDonations: 0,
    completedDonations: 0,
    unassignedDonations: 0,
  });
  const [orphanages, setOrphanages] = useState<Orphanage[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [unassignedDonations, setUnassignedDonations] = useState<Donation[]>([]);
  const [needs, setNeeds] = useState<OrphanageNeed[]>([]);
  const [showAddOrphanage, setShowAddOrphanage] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/auth');
    } else if (!isLoading && role !== 'ngo') {
      navigate('/');
    }
  }, [isLoading, isAuthenticated, role, navigate]);

  useEffect(() => {
    if (ngoData) {
      fetchDashboardData();
    }
  }, [ngoData]);

  const fetchDashboardData = async () => {
    if (!ngoData) return;

    try {
      // Fetch orphanages managed by this NGO
      const { data: orphanagesData } = await supabase
        .from('orphanages')
        .select('*')
        .eq('ngo_id', ngoData.id);

      setOrphanages((orphanagesData || []) as Orphanage[]);

      // Get orphanage IDs
      const orphanageIds = (orphanagesData || []).map((o: any) => o.id);

      // Fetch unassigned donations (donations without orphanage_id that the NGO can assign)
      const { data: unassignedData } = await supabase
        .from('donations')
        .select('*, donor:donors(*)')
        .is('orphanage_id', null)
        .eq('ngo_id', ngoData.id);

      setUnassignedDonations((unassignedData || []) as Donation[]);

      if (orphanageIds.length > 0) {
        // Fetch donations for these orphanages
        const { data: donationsData } = await supabase
          .from('donations')
          .select('*, donor:donors(*), orphanage:orphanages(*)')
          .in('orphanage_id', orphanageIds);

        setDonations((donationsData || []) as Donation[]);

        // Fetch needs for these orphanages
        const { data: needsData } = await supabase
          .from('orphanage_needs')
          .select('*')
          .in('orphanage_id', orphanageIds)
          .eq('is_fulfilled', false);

        setNeeds((needsData || []) as OrphanageNeed[]);

        // Calculate stats
        const completedDonations = (donationsData || []).filter(
          (d: any) => d.status === 'completed'
        ).length;
        const pendingDonations = (donationsData || []).filter(
          (d: any) => d.status === 'pending' || d.status === 'accepted'
        ).length;

        setStats({
          totalOrphanages: orphanagesData?.length || 0,
          totalDonations: donationsData?.length || 0,
          pendingDonations,
          completedDonations,
          unassignedDonations: unassignedData?.length || 0,
        });
      } else {
        setStats({
          totalOrphanages: 0,
          totalDonations: 0,
          pendingDonations: 0,
          completedDonations: 0,
          unassignedDonations: unassignedData?.length || 0,
        });
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    }
  };

  const handleOrphanageAdded = () => {
    setShowAddOrphanage(false);
    fetchDashboardData();
    toast.success('Orphanage added successfully!');
  };

  const handleVerifyOrphanage = async (orphanageId: string, status: 'approved' | 'rejected') => {
    try {
      await supabase
        .from('orphanages')
        .update({
          verification_status: status,
          verified_at: new Date().toISOString(),
          verified_by: ngoData?.id,
        })
        .eq('id', orphanageId);

      fetchDashboardData();
      toast.success(`Orphanage ${status === 'approved' ? 'approved' : 'rejected'} successfully`);
    } catch (error) {
      console.error('Error verifying orphanage:', error);
      toast.error('Failed to update orphanage status');
    }
  };

  const handleUpdateDonation = async (
    donationId: string, 
    status: 'accepted' | 'rejected' | 'scheduled' | 'completed',
    scheduledTime?: string
  ) => {
    try {
      const updateData: any = { status };
      if (scheduledTime) {
        updateData.scheduled_pickup_time = scheduledTime;
      }
      if (status === 'completed') {
        updateData.completed_at = new Date().toISOString();
      }

      await supabase
        .from('donations')
        .update(updateData)
        .eq('id', donationId);

      fetchDashboardData();
      toast.success(`Donation ${status} successfully`);
    } catch (error) {
      console.error('Error updating donation:', error);
      toast.error('Failed to update donation');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (ngoData?.verification_status === 'pending') {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <Card variant="mint" className="max-w-lg mx-auto text-center">
            <CardHeader>
              <div className="mx-auto w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
                <Clock className="h-8 w-8 text-yellow-600" />
              </div>
              <CardTitle>Verification Pending</CardTitle>
              <CardDescription>
                Your NGO registration is currently under review. You'll be able to access the dashboard once verified by Hand2Heart.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                Pending Verification
              </Badge>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Welcome, {ngoData?.ngo_name}</h1>
              <p className="text-muted-foreground mt-1">
                Manage your orphanages and donations
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-primary/10 text-primary">
                <CheckCircle className="h-3 w-3 mr-1" />
                NGO Verified
              </Badge>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <Card variant="interactive">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-primary/10">
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalOrphanages}</p>
                  <p className="text-sm text-muted-foreground">Orphanages Connected</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="interactive">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-blue-100">
                  <Package className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalDonations}</p>
                  <p className="text-sm text-muted-foreground">Total Donations</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="interactive">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-yellow-100">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.pendingDonations}</p>
                  <p className="text-sm text-muted-foreground">Pending Requests</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="interactive">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-green-100">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.completedDonations}</p>
                  <p className="text-sm text-muted-foreground">Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6 flex-wrap h-auto gap-1">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="verifications" className="relative">
              Verifications
              {stats.unassignedDonations > 0 && (
                <Badge variant="destructive" className="ml-1 h-5 px-1.5 text-xs">New</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="orphanages">Orphanages</TabsTrigger>
            <TabsTrigger value="assign" className="relative">
              Assign Donors
              {unassignedDonations.length > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">{unassignedDonations.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="donations">Donations</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="needs">Needs</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Recent Orphanages */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Connected Orphanages</CardTitle>
                    <CardDescription>Recently added orphanages</CardDescription>
                  </div>
                  <Button size="sm" onClick={() => setShowAddOrphanage(true)}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add
                  </Button>
                </CardHeader>
                <CardContent>
                  {orphanages.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Building2 className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>No orphanages connected yet</p>
                      <Button 
                        variant="link" 
                        className="mt-2"
                        onClick={() => setShowAddOrphanage(true)}
                      >
                        Add your first orphanage
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {orphanages.slice(0, 3).map((orphanage) => (
                        <div 
                          key={orphanage.id}
                          className="flex items-center justify-between p-3 rounded-lg border"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10">
                              <Building2 className="h-4 w-4 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">{orphanage.orphanage_name}</p>
                              <p className="text-sm text-muted-foreground">
                                {orphanage.city} • {orphanage.children_count} children
                              </p>
                            </div>
                          </div>
                          <Badge 
                            variant={orphanage.verification_status === 'approved' ? 'default' : 'outline'}
                            className={
                              orphanage.verification_status === 'approved' 
                                ? 'bg-green-100 text-green-700' 
                                : 'text-yellow-600 border-yellow-600'
                            }
                          >
                            {orphanage.verification_status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Donations */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recent Donations</CardTitle>
                  <CardDescription>Latest donation requests</CardDescription>
                </CardHeader>
                <CardContent>
                  {donations.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Heart className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>No donations received yet</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {donations.slice(0, 3).map((donation) => (
                        <div 
                          key={donation.id}
                          className="flex items-center justify-between p-3 rounded-lg border"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-blue-100">
                              <Package className="h-4 w-4 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-medium capitalize">{donation.donation_type}</p>
                              <p className="text-sm text-muted-foreground">
                                {donation.donor?.full_name || 'Anonymous'}
                              </p>
                            </div>
                          </div>
                          <Badge 
                            variant="outline"
                            className={
                              donation.status === 'completed' 
                                ? 'bg-green-100 text-green-700 border-green-200' 
                                : donation.status === 'pending'
                                ? 'text-yellow-600 border-yellow-600'
                                : 'text-blue-600 border-blue-600'
                            }
                          >
                            {donation.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Urgent Needs Alert */}
              {needs.filter(n => n.priority === 'critical' || n.priority === 'urgent').length > 0 && (
                <Card variant="mint" className="md:col-span-2">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-5 w-5 text-red-500" />
                      <CardTitle className="text-lg">Urgent Needs Alert</CardTitle>
                    </div>
                    <CardDescription>
                      Some orphanages have critical or urgent needs
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {needs
                        .filter(n => n.priority === 'critical' || n.priority === 'urgent')
                        .slice(0, 5)
                        .map((need) => {
                          const orphanage = orphanages.find(o => o.id === need.orphanage_id);
                          return (
                            <Badge 
                              key={need.id}
                              variant="outline"
                              className={
                                need.priority === 'critical'
                                  ? 'bg-red-100 text-red-700 border-red-200'
                                  : 'bg-orange-100 text-orange-700 border-orange-200'
                              }
                            >
                              {orphanage?.orphanage_name}: {need.type} ({need.priority})
                            </Badge>
                          );
                        })}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="orphanages">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Manage Orphanages</h2>
              <Button onClick={() => setShowAddOrphanage(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Orphanage
              </Button>
            </div>

            {orphanages.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <Building2 className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No Orphanages Yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Start by adding orphanages that you want to manage and verify.
                  </p>
                  <Button onClick={() => setShowAddOrphanage(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Orphanage
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {orphanages.map((orphanage) => (
                  <OrphanageManagementCard
                    key={orphanage.id}
                    orphanage={orphanage}
                    onVerify={handleVerifyOrphanage}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="donations">
            <h2 className="text-xl font-semibold mb-6">Donation Requests</h2>

            {donations.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <Package className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No Donations Yet</h3>
                  <p className="text-muted-foreground">
                    Donation requests will appear here once donors start contributing.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {donations.map((donation) => (
                  <DonationManagementCard
                    key={donation.id}
                    donation={donation}
                    orphanages={orphanages}
                    onUpdate={handleUpdateDonation}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="needs">
            <NeedsMonitoringSection 
              orphanages={orphanages}
              needs={needs}
              onRefresh={fetchDashboardData}
            />
          </TabsContent>

          <TabsContent value="verifications">
            <h2 className="text-xl font-semibold mb-6">Orphanage Verification Requests</h2>
            <PendingVerificationSection 
              ngoId={ngoData?.id || ''}
              city={ngoData?.city || ''}
              onOrphanageVerified={fetchDashboardData}
            />
          </TabsContent>

          <TabsContent value="assign">
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold">Assign Donors to Orphanages</h2>
                <p className="text-muted-foreground mt-1">
                  Link unassigned donations to your connected orphanages
                </p>
              </div>

              {unassignedDonations.length === 0 ? (
                <Card className="text-center py-12">
                  <CardContent>
                    <Link2 className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                    <h3 className="text-lg font-medium mb-2">No Unassigned Donations</h3>
                    <p className="text-muted-foreground">
                      All donations have been assigned to orphanages.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {unassignedDonations.map((donation) => (
                    <DonationAssignmentCard
                      key={donation.id}
                      donation={donation}
                      orphanages={orphanages}
                      onAssigned={fetchDashboardData}
                    />
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="reports">
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold">Donation Reports & Analytics</h2>
                <p className="text-muted-foreground mt-1">
                  View donation statistics across all your connected orphanages
                </p>
              </div>
              <DonationReportsSection 
                donations={donations}
                orphanages={orphanages}
              />
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <AddOrphanageDialog
        open={showAddOrphanage}
        onOpenChange={setShowAddOrphanage}
        ngoId={ngoData?.id || ''}
        onSuccess={handleOrphanageAdded}
      />
    </div>
  );
}
