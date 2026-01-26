import { useState } from 'react';
import { Plus, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { Header } from '@/components/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { NeedCard } from '@/components/NeedCard';
import { DonationRequestCard } from '@/components/DonationRequestCard';
import { useAuth } from '@/context/AuthContext';
import { OrphanageNeed, DonationType, DonationPriority, DonationRequest } from '@/types';
import { mockDonationRequests } from '@/lib/mockData';
import { toast } from 'sonner';

const initialNeeds: OrphanageNeed[] = [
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
  {
    id: 'n3',
    orphanageId: '1',
    type: 'stationery',
    priority: 'medium',
    description: 'School supplies for new academic year',
    quantity: 100,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export default function OrphanageDashboard() {
  const { user } = useAuth();
  const orphanageUser = user as any;
  
  const [needs, setNeeds] = useState<OrphanageNeed[]>(initialNeeds);
  const [donationRequests, setDonationRequests] = useState<DonationRequest[]>(mockDonationRequests);
  const [isAddingNeed, setIsAddingNeed] = useState(false);
  
  // New need form state
  const [newNeedType, setNewNeedType] = useState<DonationType>('food');
  const [newNeedPriority, setNewNeedPriority] = useState<DonationPriority>('medium');
  const [newNeedDescription, setNewNeedDescription] = useState('');
  const [newNeedQuantity, setNewNeedQuantity] = useState('');

  const handleAddNeed = () => {
    if (!newNeedDescription) {
      toast.error('Please enter a description');
      return;
    }

    const newNeed: OrphanageNeed = {
      id: `n-${Date.now()}`,
      orphanageId: orphanageUser?.id || '1',
      type: newNeedType,
      priority: newNeedPriority,
      description: newNeedDescription,
      quantity: newNeedQuantity ? parseInt(newNeedQuantity) : undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setNeeds([newNeed, ...needs]);
    setIsAddingNeed(false);
    setNewNeedDescription('');
    setNewNeedQuantity('');
    toast.success('Need added successfully!');
  };

  const handleUpdateNeed = (id: string, updates: Partial<OrphanageNeed>) => {
    setNeeds(needs.map(n => n.id === id ? { ...n, ...updates, updatedAt: new Date() } : n));
    toast.success('Need updated');
  };

  const handleDeleteNeed = (id: string) => {
    setNeeds(needs.filter(n => n.id !== id));
    toast.success('Need removed');
  };

  const handleAcceptRequest = (id: string) => {
    setDonationRequests(requests =>
      requests.map(r => r.id === id ? { ...r, status: 'accepted', updatedAt: new Date() } : r)
    );
    toast.success('Donation request accepted!');
  };

  const handleRejectRequest = (id: string) => {
    setDonationRequests(requests =>
      requests.map(r => r.id === id ? { ...r, status: 'rejected', updatedAt: new Date() } : r)
    );
    toast.info('Donation request rejected');
  };

  const pendingRequests = donationRequests.filter(r => r.status === 'pending');
  const acceptedRequests = donationRequests.filter(r => r.status === 'accepted');
  const completedRequests = donationRequests.filter(r => r.status === 'completed');

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold">
              {orphanageUser?.orphanageName || 'Orphanage'} Dashboard
            </h1>
            {orphanageUser?.verificationStatus === 'approved' ? (
              <Badge className="bg-success text-success-foreground">
                <CheckCircle className="h-3 w-3 mr-1" />
                Verified
              </Badge>
            ) : (
              <Badge variant="secondary">
                <Clock className="h-3 w-3 mr-1" />
                Pending Verification
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground">
            Manage your needs and view incoming donation requests
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card variant="elevated">
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-primary">{needs.length}</div>
              <div className="text-sm text-muted-foreground">Active Needs</div>
            </CardContent>
          </Card>
          <Card variant="elevated">
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-warning">{pendingRequests.length}</div>
              <div className="text-sm text-muted-foreground">Pending</div>
            </CardContent>
          </Card>
          <Card variant="elevated">
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-success">{acceptedRequests.length}</div>
              <div className="text-sm text-muted-foreground">Accepted</div>
            </CardContent>
          </Card>
          <Card variant="elevated">
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold">{completedRequests.length}</div>
              <div className="text-sm text-muted-foreground">Completed</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="needs" className="space-y-6">
          <TabsList>
            <TabsTrigger value="needs">Current Needs</TabsTrigger>
            <TabsTrigger value="requests" className="relative">
              Donation Requests
              {pendingRequests.length > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-warning text-warning-foreground text-xs flex items-center justify-center">
                  {pendingRequests.length}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Needs Tab */}
          <TabsContent value="needs">
            <Card variant="elevated">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Manage Your Needs</CardTitle>
                    <CardDescription>
                      Add and update your current requirements
                    </CardDescription>
                  </div>
                  <Dialog open={isAddingNeed} onOpenChange={setIsAddingNeed}>
                    <DialogTrigger asChild>
                      <Button variant="mint">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Need
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add New Need</DialogTitle>
                        <DialogDescription>
                          Specify what your orphanage currently needs
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 pt-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Type</Label>
                            <Select value={newNeedType} onValueChange={(v) => setNewNeedType(v as DonationType)}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="food">🍱 Food</SelectItem>
                                <SelectItem value="clothes">👕 Clothes</SelectItem>
                                <SelectItem value="stationery">📚 Stationery</SelectItem>
                                <SelectItem value="medicine">💊 Medicine</SelectItem>
                                <SelectItem value="money">💰 Funds</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Priority</Label>
                            <Select value={newNeedPriority} onValueChange={(v) => setNewNeedPriority(v as DonationPriority)}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="critical">Critical</SelectItem>
                                <SelectItem value="urgent">Urgent</SelectItem>
                                <SelectItem value="medium">Medium</SelectItem>
                                <SelectItem value="low">Low</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Description</Label>
                          <Textarea
                            placeholder="Describe what you need..."
                            value={newNeedDescription}
                            onChange={(e) => setNewNeedDescription(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Quantity (Optional)</Label>
                          <Input
                            type="number"
                            placeholder="Enter quantity if applicable"
                            value={newNeedQuantity}
                            onChange={(e) => setNewNeedQuantity(e.target.value)}
                          />
                        </div>
                        <Button variant="mint" className="w-full" onClick={handleAddNeed}>
                          Add Need
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {needs.length > 0 ? (
                  <div className="space-y-3">
                    {needs.map((need) => (
                      <NeedCard
                        key={need.id}
                        need={need}
                        onUpdate={handleUpdateNeed}
                        onDelete={handleDeleteNeed}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-semibold mb-2">No active needs</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Add your current requirements to receive donations
                    </p>
                    <Button variant="mint" onClick={() => setIsAddingNeed(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Your First Need
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Requests Tab */}
          <TabsContent value="requests">
            <Card variant="elevated">
              <CardHeader>
                <CardTitle>Donation Requests</CardTitle>
                <CardDescription>
                  Review and manage incoming donation requests from donors
                </CardDescription>
              </CardHeader>
              <CardContent>
                {donationRequests.length > 0 ? (
                  <div className="space-y-4">
                    {pendingRequests.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="font-medium text-sm text-muted-foreground flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          Pending ({pendingRequests.length})
                        </h4>
                        {pendingRequests.map((request) => (
                          <DonationRequestCard
                            key={request.id}
                            request={request}
                            onAccept={handleAcceptRequest}
                            onReject={handleRejectRequest}
                          />
                        ))}
                      </div>
                    )}
                    
                    {acceptedRequests.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="font-medium text-sm text-muted-foreground flex items-center gap-2">
                          <CheckCircle className="h-4 w-4" />
                          Accepted ({acceptedRequests.length})
                        </h4>
                        {acceptedRequests.map((request) => (
                          <DonationRequestCard
                            key={request.id}
                            request={request}
                            onAccept={handleAcceptRequest}
                            onReject={handleRejectRequest}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <CheckCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-semibold mb-2">No donation requests yet</h3>
                    <p className="text-sm text-muted-foreground">
                      When donors want to help, their requests will appear here
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
