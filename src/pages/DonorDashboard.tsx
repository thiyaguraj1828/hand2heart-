import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { Header } from '@/components/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DonationTypeCard, donationTypes } from '@/components/DonationTypeCard';
import { PhysicalDonationForm } from '@/components/PhysicalDonationForm';
import { MoneyDonationForm } from '@/components/MoneyDonationForm';
import { DonationType, PhysicalDonation, MoneyDonation } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

export default function DonorDashboard() {
  const { donorData } = useAuth();
  const [selectedType, setSelectedType] = useState<DonationType | null>(null);

  const handlePhysicalDonation = (data: PhysicalDonation) => {
    console.log('Physical donation submitted:', data);
    toast.success('Donation request submitted successfully!', {
      description: 'We will notify you once an orphanage accepts your donation.',
    });
    setSelectedType(null);
  };

  const handleMoneyDonation = (data: MoneyDonation) => {
    console.log('Money donation submitted:', data);
    toast.success('Thank you for your generous donation!', {
      description: `Your ₹${data.amount.toLocaleString()} donation has been processed.`,
    });
    setSelectedType(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            Welcome back, {donorData?.full_name || 'Donor'}! 👋
          </h1>
          <p className="text-muted-foreground">
            Your generosity makes a difference. Choose how you'd like to help today.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          <Card variant="mint" className="group">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-lg mb-1">Find Orphanages</h3>
                  <p className="text-sm text-muted-foreground">
                    Discover verified orphanages near you
                  </p>
                </div>
                <Button asChild variant="soft" size="icon" className="rounded-full">
                  <Link to="/orphanages">
                    <MapPin className="h-5 w-5" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
          
          <Card variant="elevated" className="group">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-lg mb-1">Your Donations</h3>
                  <p className="text-sm text-muted-foreground">
                    Track your donation history
                  </p>
                </div>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Donation Selection */}
        <Card variant="elevated" className="mb-8">
          <CardHeader>
            <CardTitle>Make a Donation</CardTitle>
            <CardDescription>
              Select the type of donation you'd like to make
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {donationTypes.map((donation) => (
                <DonationTypeCard
                  key={donation.type}
                  {...donation}
                  isSelected={selectedType === donation.type}
                  onClick={() => setSelectedType(donation.type)}
                />
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Donation Form */}
        {selectedType && (
          <Card variant="elevated" className="animate-slide-up">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <span className="text-2xl">
                      {donationTypes.find(d => d.type === selectedType)?.icon}
                    </span>
                    {donationTypes.find(d => d.type === selectedType)?.label} Donation
                  </CardTitle>
                  <CardDescription>
                    {selectedType === 'money' 
                      ? 'Make a monetary contribution to support children in need'
                      : 'Fill in the details for pickup'}
                  </CardDescription>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setSelectedType(null)}
                >
                  Change
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {selectedType === 'money' ? (
                <MoneyDonationForm onSubmit={handleMoneyDonation} />
              ) : (
                <PhysicalDonationForm type={selectedType} onSubmit={handlePhysicalDonation} />
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
