import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { History, RotateCcw, Trash2, Calendar, Clock } from 'lucide-react';
import { useBackupStore } from '@/store/backupStore';
import { useInventoryStore } from '@/store/inventoryStore';
import { toast } from 'sonner';
import { ScrollArea } from '@/components/ui/scroll-area';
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

export function BackupHistoryDialog() {
  const [open, setOpen] = useState(false);
  const { backups, restoreBackup, deleteBackup, clearAllBackups, createBackup } = useBackupStore();
  const { projects, setProjects } = useInventoryStore();

  const handleRestore = (backupId: string, description: string) => {
    // Create a backup of current state before restoring
    createBackup(projects, 'Antes de restaurar backup');
    
    const restoredProjects = restoreBackup(backupId);
    if (restoredProjects) {
      setProjects(restoredProjects);
      toast.success('Backup restaurado exitosamente');
      setOpen(false);
    } else {
      toast.error('Error al restaurar el backup');
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('es', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(date));
  };

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('es', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date));
  };

  const getProjectCount = (backup: typeof backups[0]) => {
    return backup.projects.length;
  };

  const getComponentCount = (backup: typeof backups[0]) => {
    return backup.projects.reduce(
      (total, proj) => total + proj.versions.reduce(
        (vTotal, ver) => vTotal + ver.components.length, 0
      ), 0
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <History className="h-4 w-4 mr-2" />
          Historial
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] bg-card border-border max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            Historial de Backups
          </DialogTitle>
        </DialogHeader>

        {backups.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <History className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">No hay backups guardados</p>
            <p className="text-sm text-muted-foreground mt-1">
              Los backups se crean automáticamente al hacer cambios importantes
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
              <span>{backups.length} backup(s) guardados</span>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                    <Trash2 className="h-4 w-4 mr-1" />
                    Limpiar todo
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Eliminar todos los backups?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta acción eliminará permanentemente todos los {backups.length} backups guardados.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => {
                        clearAllBackups();
                        toast.success('Todos los backups eliminados');
                      }}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Eliminar todos
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>

            <ScrollArea className="flex-1 max-h-[400px] pr-4">
              <div className="space-y-2">
                {backups.map((backup) => (
                  <div
                    key={backup.id}
                    className="p-3 bg-secondary rounded-lg border border-border/50 hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{backup.description}</p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(backup.timestamp)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatTime(backup.timestamp)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-2 text-xs">
                          <span className="px-2 py-0.5 bg-primary/10 text-primary rounded">
                            {getProjectCount(backup)} proyectos
                          </span>
                          <span className="px-2 py-0.5 bg-accent/10 text-accent rounded">
                            {getComponentCount(backup)} componentes
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm">
                              <RotateCcw className="h-4 w-4 mr-1" />
                              Restaurar
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>¿Restaurar este backup?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Se creará un backup del estado actual antes de restaurar.
                                Esto reemplazará todos los proyectos actuales.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleRestore(backup.id, backup.description)}
                              >
                                Restaurar
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => {
                            deleteBackup(backup.id);
                            toast.success('Backup eliminado');
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </>
        )}

        <div className="flex justify-between items-center pt-4 border-t border-border">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              createBackup(projects, 'Backup manual');
              toast.success('Backup creado exitosamente');
            }}
          >
            Crear Backup Ahora
          </Button>
          <Button onClick={() => setOpen(false)}>Cerrar</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
