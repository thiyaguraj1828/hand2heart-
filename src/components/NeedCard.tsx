import { useState } from 'react';
import { Pencil, Trash2, Check, X } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { OrphanageNeed, DonationPriority, DonationType } from '@/types';
import { cn } from '@/lib/utils';

interface NeedCardProps {
  need: OrphanageNeed;
  onUpdate: (id: string, updates: Partial<OrphanageNeed>) => void;
  onDelete: (id: string) => void;
}

const typeIcons: Record<DonationType, string> = {
  clothes: '👕',
  food: '🍱',
  stationery: '📚',
  medicine: '💊',
  money: '💰',
};

const priorityConfig: Record<DonationPriority, { label: string; className: string }> = {
  critical: { label: 'Critical', className: 'bg-destructive text-destructive-foreground' },
  urgent: { label: 'Urgent', className: 'bg-warning text-warning-foreground' },
  medium: { label: 'Medium', className: 'bg-primary text-primary-foreground' },
  low: { label: 'Low', className: 'bg-muted text-muted-foreground' },
};

export function NeedCard({ need, onUpdate, onDelete }: NeedCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedPriority, setEditedPriority] = useState(need.priority);
  const [editedDescription, setEditedDescription] = useState(need.description);

  const handleSave = () => {
    onUpdate(need.id, {
      priority: editedPriority,
      description: editedDescription,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedPriority(need.priority);
    setEditedDescription(need.description);
    setIsEditing(false);
  };

  return (
    <Card variant="flat" className="border">
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <span className="text-3xl">{typeIcons[need.type]}</span>
          
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-medium capitalize">{need.type}</h4>
              {isEditing ? (
                <Select value={editedPriority} onValueChange={(v) => setEditedPriority(v as DonationPriority)}>
                  <SelectTrigger className="w-28 h-7 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <Badge className={cn('text-xs', priorityConfig[need.priority].className)}>
                  {priorityConfig[need.priority].label}
                </Badge>
              )}
            </div>
            
            {isEditing ? (
              <Input
                value={editedDescription}
                onChange={(e) => setEditedDescription(e.target.value)}
                className="text-sm"
              />
            ) : (
              <p className="text-sm text-muted-foreground">{need.description}</p>
            )}
            
            {(need.quantity || need.amountNeeded) && !isEditing && (
              <p className="text-sm font-medium text-primary">
                {need.quantity ? `Qty: ${need.quantity}` : `Amount: ₹${need.amountNeeded?.toLocaleString()}`}
              </p>
            )}
          </div>

          <div className="flex gap-1">
            {isEditing ? (
              <>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleSave}>
                  <Check className="h-4 w-4 text-primary" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleCancel}>
                  <X className="h-4 w-4 text-muted-foreground" />
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsEditing(true)}>
                  <Pencil className="h-4 w-4 text-muted-foreground" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onDelete(need.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
