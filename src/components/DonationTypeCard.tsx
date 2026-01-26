import { cn } from '@/lib/utils';
import { DonationType } from '@/types';
import { Card } from '@/components/ui/card';

interface DonationTypeCardProps {
  type: DonationType;
  icon: string;
  label: string;
  isSelected: boolean;
  onClick: () => void;
}

export function DonationTypeCard({ type, icon, label, isSelected, onClick }: DonationTypeCardProps) {
  return (
    <Card
      variant={isSelected ? 'selected' : 'interactive'}
      className={cn(
        'p-6 flex flex-col items-center justify-center gap-3 min-h-[140px]',
        isSelected && 'bg-accent'
      )}
      onClick={onClick}
    >
      <span className="text-4xl">{icon}</span>
      <span className={cn(
        'text-sm font-medium',
        isSelected ? 'text-primary' : 'text-muted-foreground'
      )}>
        {label}
      </span>
    </Card>
  );
}

export const donationTypes: { type: DonationType; icon: string; label: string }[] = [
  { type: 'clothes', icon: '👕', label: 'Clothes' },
  { type: 'food', icon: '🍱', label: 'Food' },
  { type: 'stationery', icon: '📚', label: 'Stationery / Books' },
  { type: 'medicine', icon: '💊', label: 'Medicine' },
  { type: 'money', icon: '💰', label: 'Money' },
];
