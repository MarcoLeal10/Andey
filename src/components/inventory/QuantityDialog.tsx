import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Component } from '@/types/inventory';
import { useInventoryStore } from '@/store/inventoryStore';
import { toast } from 'sonner';
import { Minus, Plus } from 'lucide-react';

interface QuantityDialogProps {
  component: Component | null;
  type: 'add' | 'deduct';
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QuantityDialog({ component, type, open, onOpenChange }: QuantityDialogProps) {
  const [quantity, setQuantity] = useState('1');
  const [notes, setNotes] = useState('');
  const { updateComponentQuantity } = useInventoryStore();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!component) return;

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty <= 0) {
      toast.error('Ingresa una cantidad válida mayor a 0');
      return;
    }

    if (type === 'deduct' && qty > component.labStock) {
      toast.error(`No puedes descontar más de ${component.labStock} unidades`);
      return;
    }

    updateComponentQuantity(component.id, qty, type, notes.trim() || undefined);

    const action = type === 'add' ? 'agregadas' : 'descontadas';
    toast.success(`${qty} unidades ${action} de ${component.mfgPn}`);

    setQuantity('1');
    setNotes('');
    onOpenChange(false);
  };

  if (!component) return null;

  const isDeduct = type === 'deduct';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            {isDeduct ? <><Minus className="h-5 w-5 text-destructive" />Descontar</> : <><Plus className="h-5 w-5 text-success" />Agregar</>}
          </DialogTitle>
        </DialogHeader>
        <div className="mt-2 p-3 bg-secondary rounded-lg">
          <p className="text-sm text-muted-foreground">Componente:</p>
          <p className="font-mono text-primary">{component.mfgPn}</p>
          <p className="text-sm mt-1">{component.description}</p>
          <p className="text-sm text-muted-foreground mt-2">Stock actual: <span className="font-mono font-medium text-foreground">{component.labStock}</span></p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="quantity">Cantidad *</Label>
            <Input id="quantity" type="number" min="1" max={isDeduct ? component.labStock : undefined} value={quantity} onChange={(e) => setQuantity(e.target.value)} className="bg-secondary border-border text-lg font-mono" autoFocus />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notas (opcional)</Label>
            <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Motivo..." className="bg-secondary border-border resize-none" rows={2} />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" className={isDeduct ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90' : 'bg-success text-success-foreground hover:bg-success/90'}>{isDeduct ? 'Descontar' : 'Agregar'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
