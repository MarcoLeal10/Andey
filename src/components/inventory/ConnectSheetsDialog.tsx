import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link, ExternalLink, Info } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface ConnectSheetsDialogProps {
  onConnect?: (spreadsheetId: string, sheetName: string) => void;
}

export function ConnectSheetsDialog({ onConnect }: ConnectSheetsDialogProps) {
  const [open, setOpen] = useState(false);
  const [sheetUrl, setSheetUrl] = useState('');
  const [sheetName, setSheetName] = useState('');

  const extractSpreadsheetId = (url: string): string | null => {
    const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    return match ? match[1] : null;
  };

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();

    if (!sheetUrl.trim()) {
      toast.error('Por favor ingresa la URL del documento');
      return;
    }

    const spreadsheetId = extractSpreadsheetId(sheetUrl.trim());

    if (!spreadsheetId) {
      toast.error('URL de Google Sheets inválida. Asegúrate de copiar la URL completa del documento.');
      return;
    }

    const connectionInfo = {
      spreadsheetId,
      sheetName: sheetName.trim() || 'Sheet1',
      connectedAt: new Date().toISOString(),
      url: sheetUrl.trim()
    };

    localStorage.setItem('googleSheetsConnection', JSON.stringify(connectionInfo));

    onConnect?.(spreadsheetId, sheetName.trim() || 'Sheet1');

    toast.success('Conexión guardada exitosamente', {
      description: `Spreadsheet ID: ${spreadsheetId.substring(0, 20)}...`
    });

    setSheetUrl('');
    setSheetName('');
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Link className="h-4 w-4 mr-2" />
          Conectar Google Sheets
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Link className="h-5 w-5 text-primary" />
            Conectar con Google Sheets
          </DialogTitle>
        </DialogHeader>

        <Alert className="bg-primary/10 border-primary/30">
          <Info className="h-4 w-4 text-primary" />
          <AlertDescription className="text-sm">
            Para sincronizar datos en tiempo real, el documento debe estar configurado como público o compartido con acceso de lectura.
          </AlertDescription>
        </Alert>

        <form onSubmit={handleConnect} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="sheetUrl">URL del documento *</Label>
            <Input
              id="sheetUrl"
              value={sheetUrl}
              onChange={(e) => setSheetUrl(e.target.value)}
              placeholder="https://docs.google.com/spreadsheets/d/..."
              className="bg-secondary border-border"
            />
            <p className="text-xs text-muted-foreground">
              Copia la URL completa desde la barra de direcciones de Google Sheets
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sheetName">Nombre de la hoja (opcional)</Label>
            <Input
              id="sheetName"
              value={sheetName}
              onChange={(e) => setSheetName(e.target.value)}
              placeholder="Sheet1"
              className="bg-secondary border-border"
            />
            <p className="text-xs text-muted-foreground">
              Nombre de la pestaña dentro del documento. Por defecto: Sheet1
            </p>
          </div>

          <div className="p-3 bg-secondary rounded-lg text-sm">
            <p className="font-medium mb-2">Formato esperado del documento:</p>
            <ul className="text-muted-foreground space-y-1 text-xs">
              <li>• Columna A: Proyecto/Versión</li>
              <li>• Columna B: Descripción</li>
              <li>• Columna C: Designator</li>
              <li>• Columna D: MFG PN</li>
              <li>• Columna H: Lab Stock</li>
            </ul>
          </div>

          <div className="flex justify-between items-center pt-4">
            <a
              href="https://docs.google.com/spreadsheets"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              Abrir Google Sheets
              <ExternalLink className="h-3 w-3" />
            </a>
            <div className="flex gap-3">
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90">
                Conectar
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
