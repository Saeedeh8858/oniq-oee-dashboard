export interface ProductionLine {
  id: string;
  name: string;
  targetCycleTime: number; // seconds per part
  description: string;
}

export interface Shift {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  plannedProductionTime: number; // minutes
  targetQuantity: number;
  actualQuantity: number;
  goodQuantity: number;
  defectQuantity: number;
}

export interface DowntimeEvent {
  id: string;
  shiftId: string;
  category: string;
  reason: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  type: 'planned' | 'unplanned';
}

export interface PreviousPeriod {
  description: string;
  totalOEE: number;
  availability: number;
  performance: number;
  quality: number;
}

export interface Metadata {
  site: string;
  department: string;
  reportDate: string;
  worldClassOEETarget: number;
  minimumAcceptableOEE: number;
}

export interface ProductionData {
  productionLine: ProductionLine;
  shifts: Shift[];
  downtimeEvents: DowntimeEvent[];
  previousPeriod: PreviousPeriod;
  metadata: Metadata;
}

// OEE Calculation Results
export interface OEEMetrics {
  availability: number;
  performance: number;
  quality: number;
  oee: number;
}

export interface ShiftOEE extends OEEMetrics {
  shift: Shift;
  downtime: DowntimeEvent[];
}

export interface DayOEE extends OEEMetrics {
  shifts: ShiftOEE[];
  totalDowntime: DowntimeEvent[];
}

// Color coding types
export type OEEStatus = 'world-class' | 'acceptable' | 'needs-attention';

export interface OEEDisplay {
  value: number;
  status: OEEStatus;
  color: string;
}

// Downtime analysis
export interface DowntimeCategory {
  category: string;
  totalDuration: number;
  events: DowntimeEvent[];
  percentage: number;
}