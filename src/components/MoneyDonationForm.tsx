import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { MoneyDonation } from '@/types';
import { toast } from 'sonner';

interface MoneyDonationFormProps {
  onSubmit: (data: MoneyDonation) => void;
}

const purposes = [
  { value: 'food', label: 'Food & Nutrition', icon: '🍱' },
  { value: 'education', label: 'Education', icon: '📚' },
  { value: 'medical', label: 'Medical Care', icon: '💊' },
  { value: 'general', label: 'General Support', icon: '💝' },
] as const;

const presetAmounts = [500, 1000, 2500, 5000, 10000];

export function MoneyDonationForm({ onSubmit }: MoneyDonationFormProps) {
  const [amount, setAmount] = useState('');
  const [purpose, setPurpose] = useState<MoneyDonation['purpose']>('general');
  const [frequency, setFrequency] = useState<'one-time' | 'monthly'>('one-time');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    onSubmit({
      type: 'money',
      amount: numAmount,
      purpose,
      frequency,
    });
    
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 animate-fade-in">
      {/* Amount Selection */}
      <div className="space-y-4">
        <Label className="text-base">Select Amount</Label>
        <div className="flex flex-wrap gap-3">
          {presetAmounts.map((preset) => (
            <Button
              key={preset}
              type="button"
              variant={amount === preset.toString() ? 'default' : 'outline'}
              onClick={() => setAmount(preset.toString())}
              className="min-w-[80px]"
            >
              ₹{preset.toLocaleString()}
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-lg font-medium text-muted-foreground">₹</span>
          <Input
            type="number"
            min="1"
            placeholder="Or enter custom amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="text-lg"
          />
        </div>
      </div>

      {/* Purpose Selection */}
      <div className="space-y-4">
        <Label className="text-base">Donation Purpose</Label>
        <RadioGroup
          value={purpose}
          onValueChange={(value) => setPurpose(value as MoneyDonation['purpose'])}
          className="grid grid-cols-2 gap-3"
        >
          {purposes.map((p) => (
            <Label
              key={p.value}
              htmlFor={`purpose-${p.value}`}
              className={`flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-all ${
                purpose === p.value
                  ? 'border-primary bg-accent ring-2 ring-primary/20'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <RadioGroupItem value={p.value} id={`purpose-${p.value}`} className="sr-only" />
              <span className="text-2xl">{p.icon}</span>
              <span className="font-medium">{p.label}</span>
            </Label>
          ))}
        </RadioGroup>
      </div>

      {/* Frequency Selection */}
      <div className="space-y-4">
        <Label className="text-base">Donation Frequency</Label>
        <RadioGroup
          value={frequency}
          onValueChange={(value) => setFrequency(value as 'one-time' | 'monthly')}
          className="flex gap-4"
        >
          <Label
            htmlFor="freq-onetime"
            className={`flex-1 flex items-center justify-center gap-2 p-4 rounded-lg border cursor-pointer transition-all ${
              frequency === 'one-time'
                ? 'border-primary bg-accent ring-2 ring-primary/20'
                : 'border-border hover:border-primary/50'
            }`}
          >
            <RadioGroupItem value="one-time" id="freq-onetime" className="sr-only" />
            <span className="font-medium">One-time</span>
          </Label>
          <Label
            htmlFor="freq-monthly"
            className={`flex-1 flex items-center justify-center gap-2 p-4 rounded-lg border cursor-pointer transition-all ${
              frequency === 'monthly'
                ? 'border-primary bg-accent ring-2 ring-primary/20'
                : 'border-border hover:border-primary/50'
            }`}
          >
            <RadioGroupItem value="monthly" id="freq-monthly" className="sr-only" />
            <span className="font-medium">Monthly</span>
          </Label>
        </RadioGroup>
      </div>

      <Button type="submit" variant="mint" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Processing...' : `Donate${amount ? ` ₹${parseFloat(amount).toLocaleString()}` : ''}`}
      </Button>
    </form>
  );
}
