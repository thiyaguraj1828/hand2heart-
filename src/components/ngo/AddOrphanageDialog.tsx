import { useState } from 'react';
import { Building2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface AddOrphanageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ngoId: string;
  onSuccess: () => void;
}

export default function AddOrphanageDialog({
  open,
  onOpenChange,
  ngoId,
  onSuccess,
}: AddOrphanageDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    orphanageName: '',
    contactNumber: '',
    email: '',
    city: '',
    address: '',
    childrenCount: '',
    establishedYear: '',
  });
  const [certificate, setCertificate] = useState<File | null>(null);

  const uploadCertificate = async (file: File): Promise<string | null> => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `orphanages/${ngoId}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('certificates')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('certificates')
        .getPublicUrl(fileName);

      return data.publicUrl;
    } catch (error) {
      console.error('Certificate upload error:', error);
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let certificateUrl: string | null = null;
      
      if (certificate) {
        certificateUrl = await uploadCertificate(certificate);
      }

      const { error } = await supabase.from('orphanages').insert({
        ngo_id: ngoId,
        orphanage_name: formData.orphanageName,
        contact_number: formData.contactNumber,
        email: formData.email || null,
        city: formData.city,
        address: formData.address,
        children_count: parseInt(formData.childrenCount) || 0,
        established_year: formData.establishedYear ? parseInt(formData.establishedYear) : null,
        certificate_url: certificateUrl,
        verification_status: 'pending',
      });

      if (error) throw error;

      // Reset form
      setFormData({
        orphanageName: '',
        contactNumber: '',
        email: '',
        city: '',
        address: '',
        childrenCount: '',
        establishedYear: '',
      });
      setCertificate(null);
      onSuccess();
    } catch (error) {
      console.error('Error adding orphanage:', error);
      toast.error('Failed to add orphanage');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            Add New Orphanage
          </DialogTitle>
          <DialogDescription>
            Add an orphanage to manage under your NGO. You can verify their documents after adding.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="orphanageName">Orphanage Name *</Label>
            <Input
              id="orphanageName"
              placeholder="Enter orphanage name"
              value={formData.orphanageName}
              onChange={(e) => setFormData({ ...formData, orphanageName: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contactNumber">Contact Number *</Label>
            <Input
              id="contactNumber"
              type="tel"
              placeholder="Enter contact number"
              value={formData.contactNumber}
              onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email (Optional)</Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter email address"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="city">City *</Label>
              <Input
                id="city"
                placeholder="City"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address *</Label>
              <Input
                id="address"
                placeholder="Address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="childrenCount">Number of Children</Label>
              <Input
                id="childrenCount"
                type="number"
                placeholder="0"
                min="0"
                value={formData.childrenCount}
                onChange={(e) => setFormData({ ...formData, childrenCount: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="establishedYear">Established Year</Label>
              <Input
                id="establishedYear"
                type="number"
                placeholder="e.g. 2010"
                min="1900"
                max={new Date().getFullYear()}
                value={formData.establishedYear}
                onChange={(e) => setFormData({ ...formData, establishedYear: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="certificate">Upload Certificate (PDF)</Label>
            <div className="border-2 border-dashed rounded-lg p-4 text-center hover:border-primary/50 transition-colors cursor-pointer">
              <input
                id="certificate"
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) => setCertificate(e.target.files?.[0] || null)}
              />
              <label htmlFor="certificate" className="cursor-pointer">
                <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">
                  {certificate ? certificate.name : 'Click to upload certificate'}
                </p>
              </label>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="mint" className="flex-1" disabled={isSubmitting}>
              {isSubmitting ? 'Adding...' : 'Add Orphanage'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
