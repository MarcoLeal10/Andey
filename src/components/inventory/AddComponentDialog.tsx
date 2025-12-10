import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus } from 'lucide-react';
import { useInventoryStore } from '@/store/inventoryStore';
import { toast } from 'sonner';

export function AddComponentDialog() {
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [designator, setDesignator] = useState('');
  const [mfgPn, setMfgPn] = useState('');
  const [labStock, setLabStock] = useState('');

  const { addComponent, getSelectedVersion } = useInventoryStore();
  const selectedVersion = getSelectedVersion();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!description.trim() || !designator.trim() || !mfgPn.trim()) {
      toast.error('Por favor completa los campos requeridos');
      return;
    }

    const qty = parseInt(labStock) || 0;
    if (qty < 0) {
      toast.error('La cantidad no puede ser negativa');
      return;
    }

    addComponent({
      description: description.trim(),
      designator: designator.trim(),
      mfgPn: mfgPn.trim(),
      labStock: qty,
    });

    toast.success('Componente agregado exitosamente');
    setDescription('');
    setDesignator('');
    setMfgPn('');
    setLabStock('');
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90" disabled={!selectedVersion}>
          <Plus className="h-4 w-4 mr-2" />
          Agregar Componente
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-card border-border">
        <DialogHeader>
          <DialogTitle>Agregar Componente</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ej: Capacitor electrolítico 100uF 25V" className="bg-secondary border-border" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="designator">Designator *</Label>
            <Input id="designator" value={designator} onChange={(e) => setDesignator(e.target.value)} placeholder="Ej: C1, C2, C3" className="bg-secondary border-border font-mono" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="mfgPn">MFG PN *</Label>
            <Input id="mfgPn" value={mfgPn} onChange={(e) => setMfgPn(e.target.value)} placeholder="Ej: CAP-100UF-25V-NICH" className="bg-secondary border-border font-mono" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="labStock">Lab Stock</Label>
            <Input id="labStock" type="number" min="0" value={labStock} onChange={(e) => setLabStock(e.target.value)} placeholder="0" className="bg-secondary border-border" />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90">Agregar</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
