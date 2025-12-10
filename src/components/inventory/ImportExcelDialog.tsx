import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Upload, FileSpreadsheet, AlertCircle, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useInventoryStore } from '@/store/inventoryStore';
import * as XLSX from 'xlsx';
import { cn } from '@/lib/utils';

interface ParsedComponent {
  description: string;
  designator: string;
  mfgPn: string;
  labStock: number;
  isValid: boolean;
  errors: string[];
}

export function ImportExcelDialog() {
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedComponent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addComponent, getSelectedVersion } = useInventoryStore();
  const selectedVersion = getSelectedVersion();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv'
    ];

    if (!validTypes.includes(selectedFile.type) &&
        !selectedFile.name.endsWith('.xlsx') &&
        !selectedFile.name.endsWith('.xls') &&
        !selectedFile.name.endsWith('.csv')) {
      toast.error('Formato no soportado. Usa archivos .xlsx, .xls o .csv');
      return;
    }

    setFile(selectedFile);
    setIsLoading(true);

    try {
      const data = await readExcelFile(selectedFile);
      setParsedData(data);

      const validCount = data.filter(d => d.isValid).length;
      const invalidCount = data.length - validCount;

      if (invalidCount > 0) {
        toast.warning(`${validCount} componentes válidos, ${invalidCount} con errores`);
      } else {
        toast.success(`${validCount} componentes listos para importar`);
      }
    } catch (error) {
      console.error('Error reading file:', error);
      toast.error('Error al leer el archivo. Verifica el formato.');
      setParsedData([]);
    } finally {
      setIsLoading(false);
    }
  };

  const readExcelFile = (file: File): Promise<ParsedComponent[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];

          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as unknown[][];

          const components: ParsedComponent[] = [];

          for (let i = 1; i < jsonData.length; i++) {
            const row = jsonData[i];
            if (!row || row.length === 0) continue;

            const errors: string[] = [];

            let description = '';
            let designator = '';
            let mfgPn = '';
            let labStock = 0;

            if (row.length >= 4) {
              const firstCol = String(row[0] || '').trim();
              const hasProjectFormat = firstCol.includes('_') || firstCol.includes('/');

              if (hasProjectFormat && row.length >= 5) {
                description = String(row[1] || '').trim();
                designator = String(row[2] || '').trim();
                mfgPn = String(row[3] || '').trim();
                labStock = parseInt(String(row[7] || row[4] || 0)) || 0;
              } else {
                description = String(row[0] || '').trim();
                designator = String(row[1] || '').trim();
                mfgPn = String(row[2] || '').trim();
                labStock = parseInt(String(row[3] || 0)) || 0;
              }
            }

            if (!description) errors.push('Falta descripción');
            if (!designator) errors.push('Falta designator');
            if (!mfgPn) errors.push('Falta MFG PN');
            if (labStock < 0) errors.push('Stock inválido');

            if (description || designator || mfgPn) {
              components.push({
                description,
                designator,
                mfgPn,
                labStock: Math.max(0, labStock),
                isValid: errors.length === 0,
                errors
              });
            }
          }

          resolve(components);
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => reject(new Error('Error reading file'));
      reader.readAsBinaryString(file);
    });
  };

  const handleImport = () => {
    const validComponents = parsedData.filter(c => c.isValid);

    if (validComponents.length === 0) {
      toast.error('No hay componentes válidos para importar');
      return;
    }

    validComponents.forEach(comp => {
      addComponent({
        description: comp.description,
        designator: comp.designator,
        mfgPn: comp.mfgPn,
        labStock: comp.labStock
      });
    });

    toast.success(`${validComponents.length} componentes importados exitosamente`);

    setFile(null);
    setParsedData([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setOpen(false);
  };

  const handleReset = () => {
    setFile(null);
    setParsedData([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validCount = parsedData.filter(d => d.isValid).length;
  const invalidCount = parsedData.length - validCount;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" disabled={!selectedVersion}>
          <Upload className="h-4 w-4 mr-2" />
          Importar Excel
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] bg-card border-border max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-primary" />
            Importar desde Excel
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-4 flex-1 overflow-hidden flex flex-col">
          <div className="space-y-2">
            <Label>Seleccionar archivo</Label>
            <div
              className={cn(
                "border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors",
                "hover:border-primary/50 hover:bg-primary/5",
                file ? "border-primary bg-primary/5" : "border-border"
              )}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileChange}
                className="hidden"
              />
              {file ? (
                <div className="flex items-center justify-center gap-2">
                  <FileSpreadsheet className="h-8 w-8 text-primary" />
                  <div className="text-left">
                    <p className="font-medium">{file.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Arrastra un archivo o haz clic para seleccionar
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Formatos: .xlsx, .xls, .csv
                  </p>
                </>
              )}
            </div>
          </div>

          {!file && (
            <Alert className="bg-secondary border-border">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-sm">
                <p className="font-medium mb-1">Formato esperado del Excel:</p>
                <p className="text-muted-foreground">
                  Fila 1: Encabezados (Description, Designator, MFG PN, Lab Stock)
                </p>
                <p className="text-muted-foreground">
                  Filas 2+: Datos de componentes
                </p>
              </AlertDescription>
            </Alert>
          )}

          {parsedData.length > 0 && (
            <div className="flex-1 overflow-hidden flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1 text-success">
                    <Check className="h-4 w-4" />
                    {validCount} válidos
                  </span>
                  {invalidCount > 0 && (
                    <span className="flex items-center gap-1 text-destructive">
                      <X className="h-4 w-4" />
                      {invalidCount} con errores
                    </span>
                  )}
                </div>
                <Button variant="ghost" size="sm" onClick={handleReset}>
                  Limpiar
                </Button>
              </div>

              <div className="border border-border rounded-lg overflow-auto flex-1 max-h-[250px]">
                <table className="w-full text-sm">
                  <thead className="bg-secondary sticky top-0">
                    <tr>
                      <th className="text-left p-2">Estado</th>
                      <th className="text-left p-2">Description</th>
                      <th className="text-left p-2">Designator</th>
                      <th className="text-left p-2">MFG PN</th>
                      <th className="text-left p-2">Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedData.slice(0, 50).map((comp, idx) => (
                      <tr key={idx} className={cn(
                        "border-t border-border",
                        !comp.isValid && "bg-destructive/5"
                      )}>
                        <td className="p-2">
                          {comp.isValid ? (
                            <Check className="h-4 w-4 text-success" />
                          ) : (
                            <span title={comp.errors.join(', ')}>
                              <AlertCircle className="h-4 w-4 text-destructive" />
                            </span>
                          )}
                        </td>
                        <td className="p-2 truncate max-w-[150px]">{comp.description || '-'}</td>
                        <td className="p-2 font-mono text-primary">{comp.designator || '-'}</td>
                        <td className="p-2 font-mono">{comp.mfgPn || '-'}</td>
                        <td className="p-2 font-mono">{comp.labStock}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {parsedData.length > 50 && (
                  <p className="text-center text-sm text-muted-foreground py-2">
                    ... y {parsedData.length - 50} más
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleImport}
              disabled={validCount === 0 || isLoading}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {isLoading ? 'Procesando...' : `Importar ${validCount} componentes`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
