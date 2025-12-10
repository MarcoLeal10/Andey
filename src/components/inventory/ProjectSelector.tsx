import { useInventoryStore } from '@/store/inventoryStore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { FolderKanban, GitBranch, Trash2 } from 'lucide-react';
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

export function ProjectSelector() {
  const {
    projects,
    selectedProjectId,
    selectedVersionId,
    setSelectedProject,
    setSelectedVersion,
    getSelectedProject,
    deleteProject,
    deleteVersion,
  } = useInventoryStore();

  const selectedProject = getSelectedProject();

  const handleDeleteProject = () => {
    if (!selectedProjectId || !selectedProject) return;
    deleteProject(selectedProjectId);
    toast.success(`Proyecto "${selectedProject.name}" eliminado`);
  };

  const handleDeleteVersion = () => {
    if (!selectedProjectId || !selectedVersionId || !selectedProject) return;
    const version = selectedProject.versions.find(v => v.id === selectedVersionId);
    deleteVersion(selectedProjectId, selectedVersionId);
    toast.success(`Versión "${version?.name}" eliminada`);
  };

  return (
    <div className="flex items-center gap-4 flex-wrap">
      <div className="flex items-center gap-2">
        <FolderKanban className="h-4 w-4 text-primary" />
        <Select value={selectedProjectId || ''} onValueChange={setSelectedProject}>
          <SelectTrigger className="w-[220px] bg-secondary border-border">
            <SelectValue placeholder="Seleccionar proyecto" />
          </SelectTrigger>
          <SelectContent>
            {projects.map(project => (
              <SelectItem key={project.id} value={project.id}>
                {project.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {selectedProject && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 text-destructive hover:text-destructive hover:bg-destructive/10"
                title="Eliminar proyecto"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Eliminar proyecto completo?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta acción eliminará el proyecto "{selectedProject.name}" y todas sus versiones permanentemente.
                  Esta acción no se puede deshacer.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteProject}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Eliminar proyecto
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {selectedProject && (
        <div className="flex items-center gap-2">
          <GitBranch className="h-4 w-4 text-muted-foreground" />
          <Select value={selectedVersionId || ''} onValueChange={setSelectedVersion}>
            <SelectTrigger className="w-[120px] bg-secondary border-border">
              <SelectValue placeholder="Versión" />
            </SelectTrigger>
            <SelectContent>
              {selectedProject.versions.map(version => (
                <SelectItem key={version.id} value={version.id}>
                  {version.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {selectedProject.versions.length > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-9 w-9 text-destructive hover:text-destructive hover:bg-destructive/10"
                  title="Eliminar versión"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Eliminar versión?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta acción eliminará la versión seleccionada y todos sus componentes permanentemente.
                    Esta acción no se puede deshacer.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteVersion}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Eliminar versión
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      )}
    </div>
  );
}
