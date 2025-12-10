export interface Component {
  id: string;
  description: string;
  designator: string;
  mfgPn: string;
  labStock: number;
  sheetRow?: number;
}

export interface Version {
  id: string;
  name: string;
  components: Component[];
  sheetName?: string;
}

export interface Project {
  id: string;
  name: string;
  versions: Version[];
  spreadsheetId?: string;
}

export interface InventoryMovement {
  id: string;
  componentId: string;
  projectId: string;
  versionId: string;
  type: 'add' | 'deduct';
  quantity: number;
  timestamp: Date;
  notes?: string;
}

export interface GoogleSheetsConfig {
  spreadsheetId: string;
  sheetName: string;
  columns: {
    projectVersion: number;
    description: number;
    designator: number;
    mfgPn: number;
    labStock: number;
  };
  startRow: number;
}
