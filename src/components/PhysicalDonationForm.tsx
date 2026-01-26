import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { DonationType, PhysicalDonation } from '@/types';
import { toast } from 'sonner';

interface PhysicalDonationFormProps {
  type: Exclude<DonationType, 'money'>;
  onSubmit: (data: PhysicalDonation) => void;
}

export function PhysicalDonationForm({ type, onSubmit }: PhysicalDonationFormProps) {
  const [quantity, setQuantity] = useState('');
  const [pickupAddress, setPickupAddress] = useState('');
  const [preferredPickupTime, setPreferredPickupTime] = useState('');
  const [condition, setCondition] = useState<'usable' | 'good'>('good');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const typeLabels: Record<Exclude<DonationType, 'money'>, string> = {
    clothes: 'Clothes',
    food: 'Food Items',
    stationery: 'Stationery / Books',
    medicine: 'Medicine',
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!quantity || !pickupAddress || !preferredPickupTime) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    onSubmit({
      type,
      quantity: parseInt(quantity),
      pickupAddress,
      preferredPickupTime,
      condition,
      description,
    });
    
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="quantity">Quantity of {typeLabels[type]} *</Label>
          <Input
            id="quantity"
            type="number"
            min="1"
            placeholder="Enter quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="pickupTime">Preferred Pickup Time *</Label>
          <Input
            id="pickupTime"
            type="text"
            placeholder="e.g., 10:00 AM - 12:00 PM"
            value={preferredPickupTime}
            onChange={(e) => setPreferredPickupTime(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="pickupAddress">Pickup Address *</Label>
        <Textarea
          id="pickupAddress"
          placeholder="Enter your complete pickup address"
          value={pickupAddress}
          onChange={(e) => setPickupAddress(e.target.value)}
          required
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description (Optional)</Label>
        <Textarea
          id="description"
          placeholder="Describe the items you're donating..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
        />
      </div>

      <div className="space-y-3">
        <Label>Condition *</Label>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="condition-good"
              checked={condition === 'good'}
              onCheckedChange={() => setCondition('good')}
            />
            <Label htmlFor="condition-good" className="font-normal cursor-pointer">
              Good Condition
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="condition-usable"
              checked={condition === 'usable'}
              onCheckedChange={() => setCondition('usable')}
            />
            <Label htmlFor="condition-usable" className="font-normal cursor-pointer">
              Usable Condition
            </Label>
          </div>
        </div>
      </div>

      <Button type="submit" variant="mint" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Submitting...' : 'Submit Donation Request'}
      </Button>
    </form>
  );
}
