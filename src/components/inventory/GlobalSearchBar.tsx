import { useState, useMemo } from 'react';
import { Search, X, ExternalLink } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useInventoryStore } from '@/store/inventoryStore';
import { useSettingsStore } from '@/store/settingsStore';
import { cn } from '@/lib/utils';

interface GlobalSearchBarProps {
  onNavigate?: (projectId: string, versionId: string) => void;
}

export function GlobalSearchBar({ onNavigate }: GlobalSearchBarProps) {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const { getAllComponents, setSelectedProject, setSelectedVersion } = useInventoryStore();
  const { settings } = useSettingsStore();

  const allComponents = getAllComponents();

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];

    const q = query.toLowerCase().trim();
    return allComponents.filter(({ component }) =>
      component.description.toLowerCase().includes(q) ||
      component.designator.toLowerCase().includes(q) ||
      component.mfgPn.toLowerCase().includes(q)
    ).slice(0, 10);
  }, [query, allComponents]);

  const handleNavigate = (projectId: string, versionId: string) => {
    setSelectedProject(projectId);
    setTimeout(() => setSelectedVersion(versionId), 0);
    setQuery('');
    setIsFocused(false);
    onNavigate?.(projectId, versionId);
  };

  const getQuantityStatus = (quantity: number) => {
    if (quantity <= settings.lowStockThreshold) return 'low';
    if (quantity <= settings.warningStockThreshold) return 'warning';
    return 'ok';
  };

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Buscar en todos los proyectos..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          className="pl-10 pr-10 bg-secondary border-border"
        />
        {query && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
            onClick={() => setQuery('')}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {isFocused && query && searchResults.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-popover border border-border rounded-lg shadow-lg z-50 max-h-80 overflow-y-auto">
          {searchResults.map(({ component, projectName, versionName, projectId, versionId }) => {
            const status = getQuantityStatus(component.labStock);
            return (
              <button
                key={`${projectId}-${versionId}-${component.id}`}
                className="w-full px-4 py-3 text-left hover:bg-accent/50 transition-colors border-b border-border last:border-b-0 flex items-center justify-between gap-2"
                onClick={() => handleNavigate(projectId, versionId)}
              >
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{component.description}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                    <code className="text-primary bg-primary/10 px-1 rounded">{component.designator}</code>
                    <span>•</span>
                    <span>{projectName} / {versionName}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn(
                    "font-mono text-sm",
                    status === 'low' && 'status-low',
                    status === 'warning' && 'status-warning',
                    status === 'ok' && 'status-ok'
                  )}>
                    {component.labStock}
                  </span>
                  <ExternalLink className="h-3 w-3 text-muted-foreground" />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {isFocused && query && searchResults.length === 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-popover border border-border rounded-lg shadow-lg z-50 p-4 text-center text-muted-foreground text-sm">
          No se encontraron resultados para "{query}"
        </div>
      )}
    </div>
  );
}
