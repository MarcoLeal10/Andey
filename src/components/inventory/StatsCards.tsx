import { useInventoryStore } from '@/store/inventoryStore';
import { useSettingsStore } from '@/store/settingsStore';
import { Package, AlertTriangle, Layers, Box } from 'lucide-react';

export function StatsCards() {
  const { getSelectedVersion } = useInventoryStore();
  const { settings } = useSettingsStore();
  const version = getSelectedVersion();

  if (!version) return null;

  const totalComponents = version.components.length;
  const totalUnits = version.components.reduce((sum, c) => sum + c.labStock, 0);
  const lowStock = version.components.filter(c => c.labStock <= settings.lowStockThreshold).length;

  const uniqueDesignators = new Set(version.components.map(c => c.designator.split(',')[0].trim().replace(/[0-9]/g, ''))).size;

  const stats = [
    { label: 'Componentes', value: totalComponents, icon: Package, color: 'text-primary', bgColor: 'bg-primary/10' },
    { label: 'Unidades Totales', value: totalUnits.toLocaleString(), icon: Box, color: 'text-accent', bgColor: 'bg-accent/10' },
    { label: 'Stock Bajo', value: lowStock, icon: AlertTriangle, color: lowStock > 0 ? 'text-destructive' : 'text-success', bgColor: lowStock > 0 ? 'bg-destructive/10' : 'bg-success/10' },
    { label: 'Tipos', value: uniqueDesignators, icon: Layers, color: 'text-warning', bgColor: 'bg-warning/10' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {stats.map((stat) => (
        <div key={stat.label} className="glass-card rounded-lg p-4 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${stat.bgColor}`}>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
            <div>
              <p className="text-2xl font-semibold">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
