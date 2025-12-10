import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Pencil, GitBranch, Plus, Trash2 } from 'lucide-react';
import { useInventoryStore } from '@/store/inventoryStore';
import { useBackupStore } from '@/store/backupStore';
import { toast } from 'sonner';
import { Separator } from '@/components/ui/separator';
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

export function EditProjectDialog() {
  const [open, setOpen] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [newVersionName, setNewVersionName] = useState('');

  const { 
    getSelectedProject, 
    updateProject, 
    addVersion, 
    updateVersion, 
    deleteVersion,
    selectedProjectId,
    projects 
  } = useInventoryStore();
  const { createBackup } = useBackupStore();
  
  const selectedProject = getSelectedProject();

  useEffect(() => {
    if (selectedProject) {
      setProjectName(selectedProject.name);
    }
  }, [selectedProject, open]);

  const handleUpdateProjectName = () => {
    if (!selectedProjectId || !projectName.trim()) return;
    
    createBackup(projects, `Antes de renombrar proyecto a: ${projectName}`);
    updateProject(selectedProjectId, { name: projectName.trim() });
    toast.success('Nombre del proyecto actualizado');
  };

  const handleAddVersion = () => {
    if (!selectedProjectId || !newVersionName.trim()) {
      toast.error('Ingresa un nombre para la versión');
      return;
    }

    createBackup(projects, `Antes de agregar versión: ${newVersionName}`);
    addVersion(selectedProjectId, {
      name: newVersionName.trim(),
      components: [],
    });
    toast.success(`Versión "${newVersionName}" agregada`);
    setNewVersionName('');
  };

  const handleUpdateVersionName = (versionId: string, newName: string) => {
    if (!selectedProjectId || !newName.trim()) return;
    
    updateVersion(selectedProjectId, versionId, { name: newName.trim() });
    toast.success('Versión actualizada');
  };

  const handleDeleteVersion = (versionId: string, versionName: string) => {
    if (!selectedProjectId) return;
    
    createBackup(projects, `Antes de eliminar versión: ${versionName}`);
    deleteVersion(selectedProjectId, versionId);
    toast.success(`Versión "${versionName}" eliminada`);
  };

  if (!selectedProject) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" className="h-9 w-9" title="Editar proyecto">
          <Pencil className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] bg-card border-border max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pencil className="h-5 w-5 text-primary" />
            Editar Proyecto
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Project Name */}
          <div className="space-y-3">
            <Label>Nombre del Proyecto</Label>
            <div className="flex gap-2">
              <Input
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="bg-secondary border-border"
              />
              <Button onClick={handleUpdateProjectName} size="sm">
                Guardar
              </Button>
            </div>
          </div>

          <Separator />

          {/* Versions Management */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <GitBranch className="h-4 w-4" />
                Versiones
              </Label>
            </div>

            {/* Existing Versions */}
            <div className="space-y-2">
              {selectedProject.versions.map((version) => (
                <div key={version.id} className="flex items-center gap-2 p-2 bg-secondary rounded-lg">
                  <Input
                    defaultValue={version.name}
                    onBlur={(e) => handleUpdateVersionName(version.id, e.target.value)}
                    className="bg-background border-border font-mono h-8"
                  />
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {version.components.length} componentes
                  </span>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive shrink-0"
                        disabled={selectedProject.versions.length <= 1}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>¿Eliminar versión?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Esta acción eliminará "{version.name}" y todos sus {version.components.length} componentes.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeleteVersion(version.id, version.name)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Eliminar
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              ))}
            </div>

            {/* Add New Version */}
            <div className="flex gap-2 pt-2">
              <Input
                value={newVersionName}
                onChange={(e) => setNewVersionName(e.target.value)}
                placeholder="Nueva versión (ej: V2R1)"
                className="bg-secondary border-border font-mono"
              />
              <Button onClick={handleAddVersion} size="sm" variant="outline">
                <Plus className="h-4 w-4 mr-1" />
                Agregar
              </Button>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button onClick={() => setOpen(false)}>Cerrar</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
