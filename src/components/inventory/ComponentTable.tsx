import { useState } from 'react';
import { Component } from '@/types/inventory';
import { Button } from '@/components/ui/button';
import { Minus, Plus, ArrowUpDown, AlertTriangle, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useInventoryStore } from '@/store/inventoryStore';
import { useSettingsStore } from '@/store/settingsStore';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface ComponentTableProps {
  components: Component[];
  onDeduct: (component: Component) => void;
  onAdd: (component: Component) => void;
  designatorFilter?: string;
}

type SortField = 'description' | 'designator' | 'mfgPn' | 'labStock';
type SortDirection = 'asc' | 'desc';

export function ComponentTable({ components, onDeduct, onAdd, designatorFilter }: ComponentTableProps) {
  const [sortField, setSortField] = useState<SortField>('description');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const { deleteComponent } = useInventoryStore();
  const { settings } = useSettingsStore();

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleDeleteComponent = (component: Component) => {
    deleteComponent(component.id);
    toast.success(`Componente "${component.description}" eliminado`);
  };

  const filteredByDesignator = designatorFilter
    ? components.filter(c =>
        c.designator.toLowerCase().includes(designatorFilter.toLowerCase())
      )
    : components;

  const sortedComponents = [...filteredByDesignator].sort((a, b) => {
    let aVal = a[sortField] ?? '';
    let bVal = b[sortField] ?? '';

    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
    }

    const aStr = String(aVal).toLowerCase();
    const bStr = String(bVal).toLowerCase();

    if (sortDirection === 'asc') {
      return aStr.localeCompare(bStr);
    }
    return bStr.localeCompare(aStr);
  });

  const getQuantityStatus = (quantity: number) => {
    if (quantity <= settings.lowStockThreshold) return 'low';
    if (quantity <= settings.warningStockThreshold) return 'warning';
    return 'ok';
  };

  const SortHeader = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <button
      onClick={() => handleSort(field)}
      className="flex items-center gap-1 hover:text-primary transition-colors font-medium"
    >
      {children}
      <ArrowUpDown className={cn(
        "h-3 w-3",
        sortField === field ? "text-primary" : "text-muted-foreground"
      )} />
    </button>
  );

  if (components.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
        <AlertTriangle className="h-12 w-12 mb-4 opacity-50" />
        <p className="text-lg">No hay componentes en esta versión</p>
        <p className="text-sm">Agrega componentes usando el botón de arriba</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto scrollbar-thin">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border text-left text-sm text-muted-foreground">
            <th className="pb-3 pr-4">
              <SortHeader field="description">Description</SortHeader>
            </th>
            <th className="pb-3 pr-4">
              <SortHeader field="designator">Designator</SortHeader>
            </th>
            <th className="pb-3 pr-4">
              <SortHeader field="mfgPn">MFG PN</SortHeader>
            </th>
            <th className="pb-3 pr-4">
              <SortHeader field="labStock">Lab Stock</SortHeader>
            </th>
            <th className="pb-3 text-right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {sortedComponents.map((component) => {
            const status = getQuantityStatus(component.labStock);
            return (
              <tr key={component.id} className="data-table-row animate-fade-in">
                <td className="py-3 pr-4 text-sm">{component.description}</td>
                <td className="py-3 pr-4">
                  <code className="font-mono text-sm text-primary bg-primary/10 px-2 py-0.5 rounded">
                    {component.designator}
                  </code>
                </td>
                <td className="py-3 pr-4">
                  <span className="text-sm font-mono bg-secondary px-2 py-1 rounded">
                    {component.mfgPn}
                  </span>
                </td>
                <td className="py-3 pr-4">
                  <span className={cn(
                    "font-mono font-medium",
                    status === 'low' && 'status-low',
                    status === 'warning' && 'status-warning',
                    status === 'ok' && 'status-ok'
                  )}>
                    {component.labStock}
                  </span>
                </td>
                <td className="py-3">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onDeduct(component)}
                      disabled={component.labStock === 0}
                      title="Descontar"
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onAdd(component)}
                      title="Agregar"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                          title="Eliminar componente"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>¿Eliminar componente?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta acción eliminará "{component.description}" permanentemente.
                            Esta acción no se puede deshacer.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteComponent(component)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Eliminar
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
