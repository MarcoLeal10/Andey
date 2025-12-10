import { useState } from 'react';
import { Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface DesignatorFilterProps {
  value: string;
  onChange: (value: string) => void;
}

export function DesignatorFilter({ value, onChange }: DesignatorFilterProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleClear = () => {
    onChange('');
    setIsOpen(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={value ? "default" : "outline"}
          size="sm"
          className="h-8 gap-2"
        >
          <Filter className="h-4 w-4" />
          {value ? `Designator: ${value}` : 'Filtrar Designator'}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-3" align="start">
        <div className="space-y-3">
          <div className="text-sm font-medium">Filtrar por Designator</div>
          <Input
            placeholder="Ej: R1, C1, U2..."
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="h-8"
          />
          <div className="flex justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClear}
              disabled={!value}
            >
              <X className="h-3 w-3 mr-1" />
              Limpiar
            </Button>
            <Button
              size="sm"
              onClick={() => setIsOpen(false)}
            >
              Aplicar
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
