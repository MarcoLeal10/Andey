import { Cpu } from 'lucide-react';

export function Header() {
  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 glow-border">
            <Cpu className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">
              <span className="text-gradient">ElectroParts</span>
              <span className="text-muted-foreground font-normal ml-2">Inventory</span>
            </h1>
          </div>
        </div>
      </div>
    </header>
  );
}
