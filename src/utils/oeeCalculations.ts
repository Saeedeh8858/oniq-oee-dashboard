import { 
  Shift, 
  DowntimeEvent, 
  ShiftOEE, 
  DayOEE, 
  OEEStatus,
  OEEDisplay,
  DowntimeCategory 
} from '../types/production';

/**
 * Calculate OEE and its three components according to Lean Manufacturing standards
 * 
 * OEE = Availability × Performance × Quality
 * 
 * Availability = (Planned Production Time - Downtime) / Planned Production Time
 * Performance = (Actual Quantity × Target Cycle Time) / (Available Time)
 * Quality = Good Quantity / Actual Quantity
 */

export function calculateAvailability(
  plannedProductionTime: number, // minutes
  totalDowntime: number // minutes
): number {
  if (plannedProductionTime <= 0) return 0;
  const availability = (plannedProductionTime - totalDowntime) / plannedProductionTime;
  return Math.max(0, Math.min(1, availability));
}

export function calculatePerformance(
  actualQuantity: number,
  targetCycleTime: number, // seconds per part
  availableTime: number // minutes
): number {
  if (availableTime <= 0 || actualQuantity <= 0) return 0;
  
  const idealCycleTimeMinutes = targetCycleTime / 60; // convert to minutes
  const theoreticalMaxQuantity = availableTime / idealCycleTimeMinutes;
  
  const performance = actualQuantity / theoreticalMaxQuantity;
  return Math.max(0, Math.min(1, performance));
}

export function calculateQuality(
  goodQuantity: number,
  actualQuantity: number
): number {
  if (actualQuantity <= 0) return 0;
  const quality = goodQuantity / actualQuantity;
  return Math.max(0, Math.min(1, quality));
}

export function calculateOEE(
  availability: number,
  performance: number,
  quality: number
): number {
  return availability * performance * quality;
}

export function calculateShiftOEE(
  shift: Shift,
  downtimeEvents: DowntimeEvent[],
  targetCycleTime: number
): ShiftOEE {
  // Filter downtime events for this shift
  const shiftDowntime = downtimeEvents.filter(event => event.shiftId === shift.id);
  
  // Calculate total downtime for this shift
  const totalDowntime = shiftDowntime.reduce((sum, event) => sum + event.durationMinutes, 0);
  
  // Calculate OEE components
  const availability = calculateAvailability(shift.plannedProductionTime, totalDowntime);
  const availableTime = shift.plannedProductionTime - totalDowntime;
  const performance = calculatePerformance(shift.actualQuantity, targetCycleTime, availableTime);
  const quality = calculateQuality(shift.goodQuantity, shift.actualQuantity);
  const oee = calculateOEE(availability, performance, quality);

  return {
    shift,
    downtime: shiftDowntime,
    availability,
    performance,
    quality,
    oee
  };
}

export function calculateDayOEE(
  shifts: Shift[],
  downtimeEvents: DowntimeEvent[],
  targetCycleTime: number
): DayOEE {
  // Calculate OEE for each shift
  const shiftOEEs = shifts.map(shift => 
    calculateShiftOEE(shift, downtimeEvents, targetCycleTime)
  );

  // Aggregate totals for the entire day
  const totalPlannedTime = shifts.reduce((sum, shift) => sum + shift.plannedProductionTime, 0);
  const totalDowntime = downtimeEvents.reduce((sum, event) => sum + event.durationMinutes, 0);
  const totalActualQuantity = shifts.reduce((sum, shift) => sum + shift.actualQuantity, 0);
  const totalGoodQuantity = shifts.reduce((sum, shift) => sum + shift.goodQuantity, 0);

  // Calculate day-level OEE components
  const availability = calculateAvailability(totalPlannedTime, totalDowntime);
  const availableTime = totalPlannedTime - totalDowntime;
  const performance = calculatePerformance(totalActualQuantity, targetCycleTime, availableTime);
  const quality = calculateQuality(totalGoodQuantity, totalActualQuantity);
  const oee = calculateOEE(availability, performance, quality);

  return {
    shifts: shiftOEEs,
    totalDowntime: downtimeEvents,
    availability,
    performance,
    quality,
    oee
  };
}

export function getOEEStatus(oee: number): OEEStatus {
  if (oee >= 0.85) return 'world-class';
  if (oee >= 0.65) return 'acceptable';
  return 'needs-attention';
}

export function getOEEDisplay(oee: number): OEEDisplay {
  const status = getOEEStatus(oee);
  
  const colors = {
    'world-class': '#22C55E', // Green
    'acceptable': '#EAB308',   // Yellow
    'needs-attention': '#EF4444' // Red
  };

  return {
    value: oee,
    status,
    color: colors[status]
  };
}

export function formatPercentage(value: number, decimals: number = 1): string {
  return `${(value * 100).toFixed(decimals)}%`;
}

export function calculateDowntimeByCategory(downtimeEvents: DowntimeEvent[]): DowntimeCategory[] {
  const categoryMap = new Map<string, DowntimeEvent[]>();
  
  // Group downtime events by category
  downtimeEvents.forEach(event => {
    if (!categoryMap.has(event.category)) {
      categoryMap.set(event.category, []);
    }
    categoryMap.get(event.category)!.push(event);
  });

  const totalDowntime = downtimeEvents.reduce((sum, event) => sum + event.durationMinutes, 0);

  // Calculate category totals
  const categories: DowntimeCategory[] = Array.from(categoryMap.entries()).map(([category, events]) => {
    const totalDuration = events.reduce((sum, event) => sum + event.durationMinutes, 0);
    const percentage = totalDowntime > 0 ? totalDuration / totalDowntime : 0;
    
    return {
      category,
      totalDuration,
      events,
      percentage
    };
  });

  // Sort by total duration (descending)
  return categories.sort((a, b) => b.totalDuration - a.totalDuration);
}

export function getTop3DowntimeReasons(downtimeEvents: DowntimeEvent[]): DowntimeCategory[] {
  const categories = calculateDowntimeByCategory(downtimeEvents);
  return categories.slice(0, 3);
}

export function calculatePeriodComparison(
  currentOEE: number,
  previousOEE: number
): { delta: number; deltaPercentage: number; trend: 'up' | 'down' | 'flat' } {
  const delta = currentOEE - previousOEE;
  const deltaPercentage = previousOEE > 0 ? (delta / previousOEE) : 0;
  
  let trend: 'up' | 'down' | 'flat' = 'flat';
  if (Math.abs(delta) > 0.005) { // 0.5% threshold for flat
    trend = delta > 0 ? 'up' : 'down';
  }

  return {
    delta,
    deltaPercentage,
    trend
  };
}