import { useMemo } from 'react';
import { 
  Package, 
  TrendingUp, 
  Building2, 
  Users,
  CheckCircle,
  Clock,
  XCircle,
  IndianRupee,
  BarChart3
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Donation, Orphanage, DonationType } from '@/types/database';

interface DonationReportsSectionProps {
  donations: Donation[];
  orphanages: Orphanage[];
}

interface TypeStats {
  type: DonationType;
  count: number;
  amount: number;
  quantity: number;
}

interface OrphanageStats {
  orphanageId: string;
  orphanageName: string;
  city: string;
  totalDonations: number;
  completedDonations: number;
  totalAmount: number;
}

const donationTypeIcons: Record<string, { icon: string; color: string }> = {
  clothes: { icon: '👕', color: 'bg-blue-100 text-blue-700' },
  food: { icon: '🍱', color: 'bg-orange-100 text-orange-700' },
  stationery: { icon: '📚', color: 'bg-purple-100 text-purple-700' },
  medicine: { icon: '💊', color: 'bg-red-100 text-red-700' },
  money: { icon: '💰', color: 'bg-green-100 text-green-700' },
};

export default function DonationReportsSection({ 
  donations, 
  orphanages 
}: DonationReportsSectionProps) {
  // Calculate overall stats
  const overallStats = useMemo(() => {
    const completed = donations.filter(d => d.status === 'completed');
    const pending = donations.filter(d => d.status === 'pending' || d.status === 'accepted' || d.status === 'scheduled');
    const rejected = donations.filter(d => d.status === 'rejected');
    
    const totalMoneyDonations = donations
      .filter(d => d.donation_type === 'money' && d.status === 'completed')
      .reduce((sum, d) => sum + (d.amount || 0), 0);

    const totalItems = donations
      .filter(d => d.donation_type !== 'money' && d.status === 'completed')
      .reduce((sum, d) => sum + (d.quantity || 1), 0);

    return {
      total: donations.length,
      completed: completed.length,
      pending: pending.length,
      rejected: rejected.length,
      completionRate: donations.length > 0 ? Math.round((completed.length / donations.length) * 100) : 0,
      totalMoneyDonations,
      totalItems,
    };
  }, [donations]);

  // Calculate stats by donation type
  const typeStats = useMemo(() => {
    const stats: Record<string, TypeStats> = {};
    
    donations.forEach(donation => {
      if (!stats[donation.donation_type]) {
        stats[donation.donation_type] = {
          type: donation.donation_type,
          count: 0,
          amount: 0,
          quantity: 0,
        };
      }
      stats[donation.donation_type].count++;
      stats[donation.donation_type].amount += donation.amount || 0;
      stats[donation.donation_type].quantity += donation.quantity || 0;
    });

    return Object.values(stats).sort((a, b) => b.count - a.count);
  }, [donations]);

  // Calculate stats by orphanage
  const orphanageStats = useMemo(() => {
    const stats: Record<string, OrphanageStats> = {};
    
    donations.forEach(donation => {
      if (!donation.orphanage_id) return;
      
      const orphanage = orphanages.find(o => o.id === donation.orphanage_id);
      if (!orphanage) return;

      if (!stats[donation.orphanage_id]) {
        stats[donation.orphanage_id] = {
          orphanageId: donation.orphanage_id,
          orphanageName: orphanage.orphanage_name,
          city: orphanage.city,
          totalDonations: 0,
          completedDonations: 0,
          totalAmount: 0,
        };
      }
      
      stats[donation.orphanage_id].totalDonations++;
      if (donation.status === 'completed') {
        stats[donation.orphanage_id].completedDonations++;
      }
      if (donation.donation_type === 'money') {
        stats[donation.orphanage_id].totalAmount += donation.amount || 0;
      }
    });

    return Object.values(stats).sort((a, b) => b.totalDonations - a.totalDonations);
  }, [donations, orphanages]);

  if (donations.length === 0) {
    return (
      <Card className="text-center py-12">
        <CardContent>
          <BarChart3 className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-medium mb-2">No Donation Data Yet</h3>
          <p className="text-muted-foreground">
            Donation reports will appear here once you receive donations.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Donations</p>
                <p className="text-3xl font-bold">{overallStats.total}</p>
              </div>
              <div className="p-3 rounded-full bg-primary/10">
                <Package className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-3xl font-bold text-green-600">{overallStats.completed}</p>
              </div>
              <div className="p-3 rounded-full bg-green-100">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-3xl font-bold text-yellow-600">{overallStats.pending}</p>
              </div>
              <div className="p-3 rounded-full bg-yellow-100">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Raised</p>
                <p className="text-3xl font-bold text-green-600">₹{overallStats.totalMoneyDonations.toLocaleString()}</p>
              </div>
              <div className="p-3 rounded-full bg-green-100">
                <IndianRupee className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Completion Rate */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Donation Completion Rate</CardTitle>
          <CardDescription>
            {overallStats.completionRate}% of donations successfully completed
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={overallStats.completionRate} className="h-3" />
          <div className="flex justify-between mt-3 text-sm text-muted-foreground">
            <span>{overallStats.completed} completed</span>
            <span>{overallStats.pending} in progress</span>
            <span>{overallStats.rejected} rejected</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Donations by Type */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Donations by Category</CardTitle>
            <CardDescription>Breakdown of donation types received</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {typeStats.map((stat) => {
              const typeInfo = donationTypeIcons[stat.type] || { icon: '📦', color: 'bg-gray-100 text-gray-700' };
              const percentage = Math.round((stat.count / overallStats.total) * 100);
              
              return (
                <div key={stat.type} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{typeInfo.icon}</span>
                      <span className="font-medium capitalize">{stat.type}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{stat.count}</Badge>
                      <span className="text-sm text-muted-foreground">{percentage}%</span>
                    </div>
                  </div>
                  <Progress value={percentage} className="h-2" />
                  <div className="text-xs text-muted-foreground">
                    {stat.type === 'money' 
                      ? `Total: ₹${stat.amount.toLocaleString()}`
                      : `Items: ${stat.quantity}`
                    }
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Donations by Orphanage */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Donations by Orphanage</CardTitle>
            <CardDescription>Distribution across connected orphanages</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {orphanageStats.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">
                No orphanage-specific data available
              </p>
            ) : (
              orphanageStats.map((stat) => (
                <div 
                  key={stat.orphanageId}
                  className="p-3 rounded-lg border space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Building2 className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{stat.orphanageName}</p>
                        <p className="text-xs text-muted-foreground">{stat.city}</p>
                      </div>
                    </div>
                    <Badge variant="outline">
                      {stat.totalDonations} donations
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {stat.completedDonations} completed
                    </span>
                    {stat.totalAmount > 0 && (
                      <span className="text-green-600 font-medium">
                        ₹{stat.totalAmount.toLocaleString()}
                      </span>
                    )}
                  </div>
                  <Progress 
                    value={stat.totalDonations > 0 ? (stat.completedDonations / stat.totalDonations) * 100 : 0} 
                    className="h-1.5" 
                  />
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
