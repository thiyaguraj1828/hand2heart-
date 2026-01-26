import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, MapPin, SlidersHorizontal } from 'lucide-react';
import { Header } from '@/components/Header';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { OrphanageCard } from '@/components/OrphanageCard';
import { getOrphanagesWithDistance, filterOrphanages } from '@/lib/mockData';
import { OrphanageListing as OrphanageListingType } from '@/types';

type FilterType = 'all' | 'near' | 'urgent' | 'recent';

const filters: { value: FilterType; label: string; icon: React.ReactNode }[] = [
  { value: 'all', label: 'All', icon: <Filter className="h-4 w-4" /> },
  { value: 'near', label: 'Near Me', icon: <MapPin className="h-4 w-4" /> },
  { value: 'urgent', label: 'Most Urgent', icon: <SlidersHorizontal className="h-4 w-4" /> },
  { value: 'recent', label: 'Recently Added', icon: <SlidersHorizontal className="h-4 w-4" /> },
];

export default function OrphanageListing() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  // Get orphanages with calculated distances
  const orphanagesWithDistance = useMemo(() => {
    return getOrphanagesWithDistance();
  }, []);

  // Filter and search orphanages
  const filteredOrphanages = useMemo(() => {
    let result = filterOrphanages(orphanagesWithDistance, activeFilter);
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (o) =>
          o.name.toLowerCase().includes(query) ||
          o.location.city.toLowerCase().includes(query) ||
          o.location.address.toLowerCase().includes(query)
      );
    }
    
    return result;
  }, [orphanagesWithDistance, activeFilter, searchQuery]);

  const handleDonate = (orphanage: OrphanageListingType) => {
    // Navigate to donor dashboard with orphanage context
    navigate('/donor/dashboard', { state: { selectedOrphanage: orphanage } });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Find Orphanages</h1>
          <p className="text-muted-foreground">
            Discover verified orphanages near you and see their current needs
          </p>
        </div>

        {/* Search and Filters */}
        <Card variant="flat" className="border mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, city, or address..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              {/* Filter Buttons */}
              <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
                {filters.map((filter) => (
                  <Button
                    key={filter.value}
                    variant={activeFilter === filter.value ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setActiveFilter(filter.value)}
                    className="flex-shrink-0"
                  >
                    {filter.icon}
                    <span className="ml-1">{filter.label}</span>
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results Count */}
        <p className="text-sm text-muted-foreground mb-4">
          Showing {filteredOrphanages.length} verified orphanage{filteredOrphanages.length !== 1 ? 's' : ''}
        </p>

        {/* Orphanage Grid */}
        {filteredOrphanages.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOrphanages.map((orphanage) => (
              <OrphanageCard
                key={orphanage.id}
                orphanage={orphanage}
                onDonate={handleDonate}
              />
            ))}
          </div>
        ) : (
          <Card variant="flat" className="border">
            <CardContent className="py-12 text-center">
              <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold text-lg mb-2">No orphanages found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search or filters to find more results.
              </p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
