import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Settings, RotateCcw, AlertTriangle, Palette, Save } from 'lucide-react';
import { useSettingsStore } from '@/store/settingsStore';
import { toast } from 'sonner';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function SettingsDialog() {
  const [open, setOpen] = useState(false);
  const { settings, updateSettings, resetSettings } = useSettingsStore();
  
  const [localSettings, setLocalSettings] = useState(settings);

  const handleSave = () => {
    updateSettings(localSettings);
    toast.success('Configuración guardada');
    setOpen(false);
  };

  const handleReset = () => {
    resetSettings();
    setLocalSettings({
      lowStockThreshold: 5,
      warningStockThreshold: 20,
      theme: 'dark',
      autoBackup: true,
      backupInterval: 30,
    });
    toast.success('Configuración restablecida');
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      setLocalSettings(settings);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-9 w-9" title="Configuración">
          <Settings className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] bg-card border-border max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            Configuración
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Stock Thresholds */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <AlertTriangle className="h-4 w-4 text-warning" />
              Umbrales de Stock
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="lowStock" className="text-xs">Stock Bajo (crítico)</Label>
                <Input
                  id="lowStock"
                  type="number"
                  min="0"
                  value={localSettings.lowStockThreshold}
                  onChange={(e) => setLocalSettings({
                    ...localSettings,
                    lowStockThreshold: parseInt(e.target.value) || 0
                  })}
                  className="bg-secondary border-border"
                />
                <p className="text-xs text-muted-foreground">
                  Componentes ≤ {localSettings.lowStockThreshold} se marcan en rojo
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="warningStock" className="text-xs">Stock Advertencia</Label>
                <Input
                  id="warningStock"
                  type="number"
                  min="0"
                  value={localSettings.warningStockThreshold}
                  onChange={(e) => setLocalSettings({
                    ...localSettings,
                    warningStockThreshold: parseInt(e.target.value) || 0
                  })}
                  className="bg-secondary border-border"
                />
                <p className="text-xs text-muted-foreground">
                  Componentes ≤ {localSettings.warningStockThreshold} se marcan en amarillo
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Theme */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Palette className="h-4 w-4 text-primary" />
              Apariencia
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="theme" className="text-xs">Tema</Label>
              <Select
                value={localSettings.theme}
                onValueChange={(value: 'dark' | 'light' | 'system') => 
                  setLocalSettings({ ...localSettings, theme: value })
                }
              >
                <SelectTrigger className="bg-secondary border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dark">Oscuro</SelectItem>
                  <SelectItem value="light">Claro</SelectItem>
                  <SelectItem value="system">Sistema</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator />

          {/* Backup Settings */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Save className="h-4 w-4 text-success" />
              Copias de Seguridad
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm">Backup Automático</Label>
                <p className="text-xs text-muted-foreground">
                  Crear backups automáticamente al hacer cambios
                </p>
              </div>
              <Switch
                checked={localSettings.autoBackup}
                onCheckedChange={(checked) => 
                  setLocalSettings({ ...localSettings, autoBackup: checked })
                }
              />
            </div>

            {localSettings.autoBackup && (
              <div className="space-y-2">
                <Label htmlFor="backupInterval" className="text-xs">
                  Intervalo mínimo entre backups (minutos)
                </Label>
                <Input
                  id="backupInterval"
                  type="number"
                  min="5"
                  max="120"
                  value={localSettings.backupInterval}
                  onChange={(e) => setLocalSettings({
                    ...localSettings,
                    backupInterval: parseInt(e.target.value) || 30
                  })}
                  className="bg-secondary border-border w-24"
                />
              </div>
            )}
          </div>

          <Separator />

          {/* Storage Info */}
          <div className="p-3 bg-secondary rounded-lg">
            <p className="text-sm font-medium mb-2">Almacenamiento Local</p>
            <p className="text-xs text-muted-foreground">
              Todos los datos se guardan localmente en tu navegador. 
              Los cambios persisten entre sesiones.
            </p>
          </div>
        </div>

        <div className="flex justify-between pt-6 border-t border-border mt-4">
          <Button variant="ghost" onClick={handleReset}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Restablecer
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave} className="bg-primary text-primary-foreground hover:bg-primary/90">
              Guardar Cambios
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
