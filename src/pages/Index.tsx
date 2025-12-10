import { useState, useMemo } from 'react';
import { Header } from '@/components/layout/Header';
import { ProjectSelector } from '@/components/inventory/ProjectSelector';
import { SearchBar } from '@/components/inventory/SearchBar';
import { GlobalSearchBar } from '@/components/inventory/GlobalSearchBar';
import { ComponentTable } from '@/components/inventory/ComponentTable';
import { AddComponentDialog } from '@/components/inventory/AddComponentDialog';
import { QuantityDialog } from '@/components/inventory/QuantityDialog';
import { StatsCards } from '@/components/inventory/StatsCards';
import { DesignatorFilter } from '@/components/inventory/DesignatorFilter';
import { ConnectSheetsDialog } from '@/components/inventory/ConnectSheetsDialog';
import { ImportExcelDialog } from '@/components/inventory/ImportExcelDialog';
import { useInventoryStore } from '@/store/inventoryStore';
import { useBackupStore } from '@/store/backupStore';
import { Component } from '@/types/inventory';
import { FileSpreadsheet, Database } from 'lucide-react';
import { toast } from 'sonner';

const Index = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [designatorFilter, setDesignatorFilter] = useState('');
  const [quantityDialogOpen, setQuantityDialogOpen] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState<Component | null>(null);
  const [quantityType, setQuantityType] = useState<'add' | 'deduct'>('deduct');

  const { getSelectedVersion, getSelectedProject, projects } = useInventoryStore();
  const { createBackup } = useBackupStore();
  const selectedVersion = getSelectedVersion();
  const selectedProject = getSelectedProject();

  const filteredComponents = useMemo(() => {
    if (!selectedVersion) return [];

    const query = searchQuery.toLowerCase().trim();
    if (!query) return selectedVersion.components;

    return selectedVersion.components.filter(component =>
      component.description.toLowerCase().includes(query) ||
      component.designator.toLowerCase().includes(query) ||
      component.mfgPn.toLowerCase().includes(query)
    );
  }, [selectedVersion, searchQuery]);

  const handleDeduct = (component: Component) => {
    setSelectedComponent(component);
    setQuantityType('deduct');
    setQuantityDialogOpen(true);
  };

  const handleAdd = (component: Component) => {
    setSelectedComponent(component);
    setQuantityType('add');
    setQuantityDialogOpen(true);
  };

  const handleSheetsConnect = (spreadsheetId: string, sheetName: string) => {
    createBackup(projects, 'Antes de conectar Google Sheets');
    console.log('Connected to Google Sheets:', { spreadsheetId, sheetName });
    toast.success('Google Sheet vinculado', {
      description: 'Los datos se sincronizarán localmente'
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-6 py-8">
        {/* Global Search */}
        <div className="mb-6">
          <GlobalSearchBar />
        </div>

        {/* Top Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          <ProjectSelector />

          <div className="flex items-center gap-3 flex-wrap">
            <ConnectSheetsDialog onConnect={handleSheetsConnect} />
            <ImportExcelDialog />
            <AddComponentDialog />
          </div>
        </div>

        {selectedVersion ? (
          <>
            {/* Current Selection Info */}
            <div className="mb-6 animate-slide-up">
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <FileSpreadsheet className="h-4 w-4" />
                <span>Proyecto activo:</span>
                <span className="flex items-center gap-1 text-xs px-2 py-0.5 bg-success/10 text-success rounded">
                  <Database className="h-3 w-3" />
                  Guardado localmente
                </span>
              </div>
              <h2 className="text-2xl font-semibold">
                {selectedProject?.name}
                <span className="text-primary ml-2">/ {selectedVersion.name}</span>
              </h2>
            </div>

            {/* Stats */}
            <StatsCards />

            {/* Search & Filter Row */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6">
              <div className="flex-1 w-full sm:w-auto">
                <SearchBar value={searchQuery} onChange={setSearchQuery} />
              </div>
              <DesignatorFilter value={designatorFilter} onChange={setDesignatorFilter} />
            </div>

            {/* Results count */}
            {(searchQuery || designatorFilter) && (
              <p className="text-sm text-muted-foreground mb-4 animate-fade-in">
                {filteredComponents.length} resultado(s)
                {searchQuery && ` para "${searchQuery}"`}
                {designatorFilter && ` con designator "${designatorFilter}"`}
              </p>
            )}

            {/* Table */}
            <div className="glass-card rounded-xl p-6 animate-slide-up">
              <ComponentTable
                components={filteredComponents}
                onDeduct={handleDeduct}
                onAdd={handleAdd}
                designatorFilter={designatorFilter}
              />
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="p-4 rounded-full bg-muted mb-4">
              <FileSpreadsheet className="h-12 w-12 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold mb-2">No hay proyecto seleccionado</h2>
            <p className="text-muted-foreground max-w-md">
              Crea un nuevo proyecto, selecciona uno existente, o importa un archivo Excel para comenzar.
            </p>
          </div>
        )}

        {/* Quantity Dialog */}
        <QuantityDialog
          component={selectedComponent}
          type={quantityType}
          open={quantityDialogOpen}
          onOpenChange={setQuantityDialogOpen}
        />
      </main>
    </div>
  );
};

export default Index;
