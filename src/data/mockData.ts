import { Project } from '@/types/inventory';

export const mockProjects: Project[] = [
  {
    id: 'proj-1',
    name: 'Quoia_HliteMeter_MainBoard',
    spreadsheetId: 'mock-spreadsheet-1',
    versions: [
      {
        id: 'v1r1-1',
        name: 'V1R1',
        sheetName: 'Quoia_HliteMeter_MainBoard_1.1',
        components: [
          { id: 'c1', description: 'Capacitor electrolítico 100uF 25V', designator: 'C1, C2, C5', mfgPn: 'CAP-100UF-25V-NICH', labStock: 45, sheetRow: 2 },
          { id: 'c2', description: 'Resistencia SMD 10K 0805', designator: 'R1, R2, R3, R4, R5', mfgPn: 'RES-10K-0805-YAG', labStock: 230, sheetRow: 3 },
          { id: 'c3', description: 'Driver puente H L298N', designator: 'U1', mfgPn: 'IC-L298N-STM', labStock: 8, sheetRow: 4 },
          { id: 'c4', description: 'Diodo rectificador 1N4007', designator: 'D1, D2, D3, D4', mfgPn: 'DIODE-1N4007-ON', labStock: 120, sheetRow: 5 },
          { id: 'c5', description: 'LED rojo SMD 0805', designator: 'LED1, LED2', mfgPn: 'LED-RED-0805-KB', labStock: 85, sheetRow: 6 },
          { id: 'c6', description: 'Conector JST 2 pines', designator: 'J1', mfgPn: 'CONN-JST-2P', labStock: 3, sheetRow: 7 },
        ],
      },
      {
        id: 'v2r1-1',
        name: 'V2R1',
        sheetName: 'Quoia_HliteMeter_MainBoard_2.1',
        components: [
          { id: 'c7', description: 'Capacitor electrolítico 100uF 25V', designator: 'C1, C2', mfgPn: 'CAP-100UF-25V-NICH', labStock: 38, sheetRow: 2 },
          { id: 'c8', description: 'Resistencia SMD 10K 0805', designator: 'R1, R2, R3', mfgPn: 'RES-10K-0805-YAG', labStock: 180, sheetRow: 3 },
          { id: 'c9', description: 'Driver motor DRV8833', designator: 'U1', mfgPn: 'IC-DRV8833-TI', labStock: 12, sheetRow: 4 },
          { id: 'c10', description: 'Capacitor cerámico 10uF 16V', designator: 'C3, C4, C5, C6', mfgPn: 'CAP-10UF-16V-MUR', labStock: 95, sheetRow: 5 },
        ],
      },
    ],
  },
  {
    id: 'proj-2',
    name: 'Sensor_Temperatura_Board',
    spreadsheetId: 'mock-spreadsheet-2',
    versions: [
      {
        id: 'v1r1-2',
        name: 'V1R1',
        sheetName: 'Sensor_Temperatura_Board_1.1',
        components: [
          { id: 'c11', description: 'Sensor temperatura DS18B20', designator: 'U1', mfgPn: 'IC-DS18B20-MAX', labStock: 25, sheetRow: 2 },
          { id: 'c12', description: 'Resistencia SMD 4.7K 0603', designator: 'R1', mfgPn: 'RES-4K7-0603-YAG', labStock: 150, sheetRow: 3 },
          { id: 'c13', description: 'Capacitor 100nF 0603', designator: 'C1, C2', mfgPn: 'CAP-100NF-0603-SAM', labStock: 200, sheetRow: 4 },
          { id: 'c14', description: 'Microcontrolador ATtiny85', designator: 'U2', mfgPn: 'MCU-ATTINY85-MC', labStock: 5, sheetRow: 5 },
        ],
      },
    ],
  },
  {
    id: 'proj-3',
    name: 'Fuente_Switching_5V',
    spreadsheetId: 'mock-spreadsheet-3',
    versions: [
      {
        id: 'v1r1-3',
        name: 'V1R1',
        sheetName: 'Fuente_Switching_5V_1.1',
        components: [
          { id: 'c15', description: 'Regulador switching LM2596', designator: 'U1', mfgPn: 'IC-LM2596-TI', labStock: 18, sheetRow: 2 },
          { id: 'c16', description: 'Inductor 47uH', designator: 'L1', mfgPn: 'IND-47UH-BOURNS', labStock: 22, sheetRow: 3 },
          { id: 'c17', description: 'Capacitor electrolítico 470uF 35V', designator: 'C1, C2', mfgPn: 'CAP-470UF-35V-PAN', labStock: 35, sheetRow: 4 },
          { id: 'c18', description: 'Diodo Schottky SS34', designator: 'D1', mfgPn: 'DIODE-SS34-ON', labStock: 40, sheetRow: 5 },
        ],
      },
      {
        id: 'v2r1-3',
        name: 'V2R1',
        sheetName: 'Fuente_Switching_5V_2.1',
        components: [
          { id: 'c19', description: 'Regulador DC-DC MP1584', designator: 'U1', mfgPn: 'IC-MP1584-MPS', labStock: 30, sheetRow: 2 },
          { id: 'c20', description: 'Inductor 22uH', designator: 'L1', mfgPn: 'IND-22UH-BOURNS', labStock: 28, sheetRow: 3 },
          { id: 'c21', description: 'Capacitor electrolítico 220uF 25V', designator: 'C1, C2, C3', mfgPn: 'CAP-220UF-25V-NICH', labStock: 50, sheetRow: 4 },
        ],
      },
      {
        id: 'v3r1-3',
        name: 'V3R1',
        sheetName: 'Fuente_Switching_5V_3.1',
        components: [
          { id: 'c22', description: 'Regulador buck TPS54331', designator: 'U1', mfgPn: 'IC-TPS54331-TI', labStock: 15, sheetRow: 2 },
          { id: 'c23', description: 'Inductor blindado 10uH', designator: 'L1', mfgPn: 'IND-10UH-SHLD-WURT', labStock: 20, sheetRow: 3 },
        ],
      },
    ],
  },
];
