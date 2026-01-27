import { useState } from 'react';
import { AlertCircle, Building2, Plus, Edit2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { Orphanage, OrphanageNeed, DonationType, PriorityLevel } from '@/types/database';
import { toast } from 'sonner';

interface NeedsMonitoringSectionProps {
  orphanages: Orphanage[];
  needs: OrphanageNeed[];
  onRefresh: () => void;
}

const priorityColors: Record<string, string> = {
  critical: 'bg-red-100 text-red-700 border-red-200',
  urgent: 'bg-orange-100 text-orange-700 border-orange-200',
  medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  low: 'bg-green-100 text-green-700 border-green-200',
};

const donationTypeLabels: Record<DonationType, string> = {
  clothes: '👕 Clothes',
  food: '🍱 Food',
  stationery: '📚 Stationery',
  medicine: '💊 Medicine',
  money: '💰 Money',
};

export default function NeedsMonitoringSection({ 
  orphanages, 
  needs, 
  onRefresh 
}: NeedsMonitoringSectionProps) {
  const [showAddNeed, setShowAddNeed] = useState(false);
  const [editingNeed, setEditingNeed] = useState<OrphanageNeed | null>(null);
  const [formData, setFormData] = useState({
    orphanageId: '',
    type: '' as DonationType | '',
    priority: 'medium' as PriorityLevel,
    description: '',
    quantity: '',
    amountNeeded: '',
  });

  const resetForm = () => {
    setFormData({
      orphanageId: '',
      type: '',
      priority: 'medium',
      description: '',
      quantity: '',
      amountNeeded: '',
    });
    setEditingNeed(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.orphanageId || !formData.type) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      const needData = {
        orphanage_id: formData.orphanageId,
        type: formData.type as DonationType,
        priority: formData.priority,
        description: formData.description || null,
        quantity: formData.quantity ? parseInt(formData.quantity) : null,
        amount_needed: formData.amountNeeded ? parseFloat(formData.amountNeeded) : null,
      };

      if (editingNeed) {
        await supabase
          .from('orphanage_needs')
          .update(needData)
          .eq('id', editingNeed.id);
        toast.success('Need updated successfully');
      } else {
        await supabase.from('orphanage_needs').insert(needData);
        toast.success('Need added successfully');
      }

      setShowAddNeed(false);
      resetForm();
      onRefresh();
    } catch (error) {
      console.error('Error saving need:', error);
      toast.error('Failed to save need');
    }
  };

  const handleEdit = (need: OrphanageNeed) => {
    setEditingNeed(need);
    setFormData({
      orphanageId: need.orphanage_id,
      type: need.type,
      priority: need.priority,
      description: need.description || '',
      quantity: need.quantity?.toString() || '',
      amountNeeded: need.amount_needed?.toString() || '',
    });
    setShowAddNeed(true);
  };

  const handleDelete = async (needId: string) => {
    try {
      await supabase.from('orphanage_needs').delete().eq('id', needId);
      toast.success('Need removed');
      onRefresh();
    } catch (error) {
      console.error('Error deleting need:', error);
      toast.error('Failed to remove need');
    }
  };

  const handleMarkFulfilled = async (needId: string) => {
    try {
      await supabase
        .from('orphanage_needs')
        .update({ is_fulfilled: true })
        .eq('id', needId);
      toast.success('Need marked as fulfilled');
      onRefresh();
    } catch (error) {
      console.error('Error updating need:', error);
      toast.error('Failed to update need');
    }
  };

  // Group needs by orphanage
  const needsByOrphanage = orphanages.map(orphanage => ({
    orphanage,
    needs: needs.filter(n => n.orphanage_id === orphanage.id),
  }));

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-semibold">Needs Monitoring</h2>
          <p className="text-muted-foreground">Track and manage needs across all orphanages</p>
        </div>
        <Button onClick={() => setShowAddNeed(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Need
        </Button>
      </div>

      {/* Urgent Needs Summary */}
      {needs.filter(n => n.priority === 'critical' || n.priority === 'urgent').length > 0 && (
        <Card variant="mint" className="mb-6">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-500" />
              <CardTitle className="text-base">Urgent Attention Required</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {needs
                .filter(n => n.priority === 'critical' || n.priority === 'urgent')
                .map((need) => {
                  const orphanage = orphanages.find(o => o.id === need.orphanage_id);
                  return (
                    <Badge 
                      key={need.id}
                      variant="outline"
                      className={priorityColors[need.priority]}
                    >
                      {orphanage?.orphanage_name}: {donationTypeLabels[need.type]}
                    </Badge>
                  );
                })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Needs by Orphanage */}
      <div className="space-y-6">
        {needsByOrphanage.map(({ orphanage, needs: orphanageNeeds }) => (
          <Card key={orphanage.id}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Building2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{orphanage.orphanage_name}</CardTitle>
                    <CardDescription>{orphanage.city}</CardDescription>
                  </div>
                </div>
                <Badge variant="outline">
                  {orphanageNeeds.length} active needs
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {orphanageNeeds.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No active needs for this orphanage
                </p>
              ) : (
                <div className="space-y-3">
                  {orphanageNeeds.map((need) => (
                    <div 
                      key={need.id}
                      className="flex items-center justify-between p-3 rounded-lg border"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">
                          {donationTypeLabels[need.type].split(' ')[0]}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium capitalize">{need.type}</span>
                            <Badge 
                              variant="outline" 
                              className={priorityColors[need.priority]}
                            >
                              {need.priority}
                            </Badge>
                          </div>
                          {need.description && (
                            <p className="text-sm text-muted-foreground">{need.description}</p>
                          )}
                          <div className="flex gap-4 mt-1 text-sm text-muted-foreground">
                            {need.quantity && <span>Qty: {need.quantity}</span>}
                            {need.amount_needed && <span>₹{need.amount_needed}</span>}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(need)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-green-600"
                          onClick={() => handleMarkFulfilled(need.id)}
                        >
                          Fulfilled
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600"
                          onClick={() => handleDelete(need.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add/Edit Need Dialog */}
      <Dialog open={showAddNeed} onOpenChange={(open) => {
        setShowAddNeed(open);
        if (!open) resetForm();
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingNeed ? 'Edit Need' : 'Add New Need'}
            </DialogTitle>
            <DialogDescription>
              {editingNeed 
                ? 'Update the need details'
                : 'Add a new need for one of your orphanages'
              }
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Orphanage *</Label>
              <Select 
                value={formData.orphanageId} 
                onValueChange={(value) => setFormData({ ...formData, orphanageId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select orphanage" />
                </SelectTrigger>
                <SelectContent>
                  {orphanages.map((orphanage) => (
                    <SelectItem key={orphanage.id} value={orphanage.id}>
                      {orphanage.orphanage_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Need Type *</Label>
              <Select 
                value={formData.type} 
                onValueChange={(value) => setFormData({ ...formData, type: value as DonationType })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(donationTypeLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Priority *</Label>
              <Select 
                value={formData.priority} 
                onValueChange={(value) => setFormData({ ...formData, priority: value as PriorityLevel })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="critical">🔴 Critical</SelectItem>
                  <SelectItem value="urgent">🟠 Urgent</SelectItem>
                  <SelectItem value="medium">🟡 Medium</SelectItem>
                  <SelectItem value="low">🟢 Low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                placeholder="Describe the need..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Quantity</Label>
                <Input
                  type="number"
                  placeholder="e.g. 50"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Amount Needed (₹)</Label>
                <Input
                  type="number"
                  placeholder="e.g. 5000"
                  value={formData.amountNeeded}
                  onChange={(e) => setFormData({ ...formData, amountNeeded: e.target.value })}
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setShowAddNeed(false);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="mint" className="flex-1">
                {editingNeed ? 'Update Need' : 'Add Need'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
