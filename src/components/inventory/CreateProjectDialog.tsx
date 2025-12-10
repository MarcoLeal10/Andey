import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FolderPlus } from 'lucide-react';
import { useInventoryStore } from '@/store/inventoryStore';
import { useBackupStore } from '@/store/backupStore';
import { toast } from 'sonner';

export function CreateProjectDialog() {
  const [open, setOpen] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [versionName, setVersionName] = useState('V1R1');

  const { addProject, projects } = useInventoryStore();
  const { createBackup } = useBackupStore();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!projectName.trim()) {
      toast.error('Por favor ingresa un nombre de proyecto');
      return;
    }

    // Create backup before adding
    createBackup(projects, `Antes de crear proyecto: ${projectName}`);

    addProject({
      name: projectName.trim(),
      versions: [{
        id: `ver-${Date.now()}`,
        name: versionName.trim() || 'V1R1',
        components: [],
      }],
    });

    toast.success(`Proyecto "${projectName}" creado exitosamente`);
    setProjectName('');
    setVersionName('V1R1');
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <FolderPlus className="h-4 w-4 mr-2" />
          Nuevo Proyecto
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FolderPlus className="h-5 w-5 text-primary" />
            Crear Nuevo Proyecto
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="projectName">Nombre del Proyecto *</Label>
            <Input
              id="projectName"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Ej: Sensor_Temperatura_Board"
              className="bg-secondary border-border"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="versionName">Versión Inicial</Label>
            <Input
              id="versionName"
              value={versionName}
              onChange={(e) => setVersionName(e.target.value)}
              placeholder="Ej: V1R1"
              className="bg-secondary border-border font-mono"
            />
            <p className="text-xs text-muted-foreground">
              Formato recomendado: V#R# (Versión/Revisión)
            </p>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90">
              Crear Proyecto
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
