import { Heart, Users, Gift, MapPin, ArrowRight, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Header } from '@/components/Header';

const features = [
  {
    icon: Gift,
    title: 'Multiple Donation Types',
    description: 'Donate clothes, food, books, medicine, or money - whatever suits you best.',
  },
  {
    icon: MapPin,
    title: 'Find Nearby Orphanages',
    description: 'Locate verified orphanages near you and see their current needs.',
  },
  {
    icon: CheckCircle,
    title: 'Verified Centers',
    description: 'All orphanages are verified to ensure your donations reach those in need.',
  },
  {
    icon: Users,
    title: 'Direct Impact',
    description: 'See exactly how your contributions help children in your community.',
  },
];

const stats = [
  { value: '500+', label: 'Orphanages' },
  { value: '10,000+', label: 'Donors' },
  { value: '50,000+', label: 'Donations' },
  { value: '25+', label: 'Cities' },
];

export default function Index() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden gradient-hero">
        <div className="container py-20 md:py-32">
          <div className="max-w-3xl mx-auto text-center space-y-8 animate-slide-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-accent-foreground text-sm font-medium">
              <Heart className="h-4 w-4 text-primary" fill="currentColor" />
              <span>Making a difference, one donation at a time</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              Connect Your Heart to{' '}
              <span className="text-gradient-mint">Those in Need</span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Hand2Heart bridges the gap between generous donors and orphanages. 
              Donate clothes, food, books, medicine, or funds to verified care centers near you.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild variant="mint" size="xl">
                <Link to="/auth?mode=register&role=donor">
                  Start Donating
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Link>
              </Button>
              <Button asChild variant="mint-outline" size="xl">
                <Link to="/auth?mode=register&role=orphanage">
                  Register Orphanage
                </Link>
              </Button>
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-1/2 left-0 w-72 h-72 bg-primary/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute top-1/2 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
      </section>

      {/* Stats Section */}
      <section className="py-12 border-y bg-muted/30">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 md:py-28">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How Hand2Heart Works
            </h2>
            <p className="text-lg text-muted-foreground">
              A simple, transparent way to connect donors with orphanages and make a real impact.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} variant="elevated" className="text-center">
                <CardContent className="pt-8 pb-6">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl gradient-mint mb-4">
                    <feature.icon className="h-7 w-7 text-primary-foreground" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 gradient-mint">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center text-primary-foreground space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold">
              Ready to Make a Difference?
            </h2>
            <p className="text-lg opacity-90">
              Join thousands of donors who are helping children across the country. 
              Every donation, big or small, creates a lasting impact.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button asChild size="xl" className="bg-background text-primary hover:bg-background/90">
                <Link to="/auth?mode=register">
                  Get Started Today
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-mint">
                <Heart className="h-4 w-4 text-primary-foreground" fill="currentColor" />
              </div>
              <span className="text-lg font-bold">
                Hand<span className="text-primary">2</span>Heart
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 Hand2Heart. Made with ❤️ for a better tomorrow.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
