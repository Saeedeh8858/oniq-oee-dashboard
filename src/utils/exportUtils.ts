import { DayOEE, ProductionData, DowntimeCategory } from '../types/production';

export interface ExportData {
  metadata: {
    site: string;
    department: string;
    reportDate: string;
    exportDate: string;
    exportType: 'JSON' | 'CSV';
  };
  summary: {
    overallOEE: number;
    availability: number;
    performance: number;
    quality: number;
    totalDowntime: number;
    totalProduction: number;
    totalGoodParts: number;
    totalDefects: number;
  };
  shifts: Array<{
    shiftId: string;
    shiftName: string;
    oee: number;
    availability: number;
    performance: number;
    quality: number;
    targetQuantity: number;
    actualQuantity: number;
    goodQuantity: number;
    defectQuantity: number;
    downtime: number;
  }>;
  downtimeAnalysis: Array<{
    category: string;
    totalDuration: number;
    percentage: number;
    eventCount: number;
  }>;
  periodComparison: {
    currentOEE: number;
    previousOEE: number;
    delta: number;
    deltaPercentage: number;
    trend: string;
  };
}

export const prepareExportData = (
  productionData: ProductionData,
  dayOEE: DayOEE,
  downtimeCategories: DowntimeCategory[],
  periodComparison: { delta: number; deltaPercentage: number; trend: string }
): ExportData => {
  return {
    metadata: {
      site: productionData.metadata.site,
      department: productionData.metadata.department,
      reportDate: productionData.metadata.reportDate,
      exportDate: new Date().toISOString().split('T')[0],
      exportType: 'JSON'
    },
    summary: {
      overallOEE: dayOEE.oee,
      availability: dayOEE.availability,
      performance: dayOEE.performance,
      quality: dayOEE.quality,
      totalDowntime: productionData.downtimeEvents.reduce((sum, d) => sum + d.durationMinutes, 0),
      totalProduction: productionData.shifts.reduce((sum, s) => sum + s.actualQuantity, 0),
      totalGoodParts: productionData.shifts.reduce((sum, s) => sum + s.goodQuantity, 0),
      totalDefects: productionData.shifts.reduce((sum, s) => sum + s.defectQuantity, 0)
    },
    shifts: dayOEE.shifts.map(shiftOEE => ({
      shiftId: shiftOEE.shift.id,
      shiftName: shiftOEE.shift.name,
      oee: shiftOEE.oee,
      availability: shiftOEE.availability,
      performance: shiftOEE.performance,
      quality: shiftOEE.quality,
      targetQuantity: shiftOEE.shift.targetQuantity,
      actualQuantity: shiftOEE.shift.actualQuantity,
      goodQuantity: shiftOEE.shift.goodQuantity,
      defectQuantity: shiftOEE.shift.defectQuantity,
      downtime: shiftOEE.downtime.reduce((sum, d) => sum + d.durationMinutes, 0)
    })),
    downtimeAnalysis: downtimeCategories.map(category => ({
      category: category.category,
      totalDuration: category.totalDuration,
      percentage: category.percentage,
      eventCount: category.events.length
    })),
    periodComparison: {
      currentOEE: dayOEE.oee,
      previousOEE: productionData.previousPeriod.totalOEE,
      delta: periodComparison.delta,
      deltaPercentage: periodComparison.deltaPercentage,
      trend: periodComparison.trend
    }
  };
};

export const downloadJSON = (data: ExportData, filename: string = 'oee-report') => {
  const exportData = { ...data, metadata: { ...data.metadata, exportType: 'JSON' as const } };
  const jsonString = JSON.stringify(exportData, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}-${exportData.metadata.reportDate}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const downloadCSV = (data: ExportData, filename: string = 'oee-report') => {
  const exportData = { ...data, metadata: { ...data.metadata, exportType: 'CSV' as const } };
  
  // Create CSV content
  let csvContent = '';
  
  // Header information
  csvContent += `OEE Report - ${exportData.metadata.site}\n`;
  csvContent += `Department,${exportData.metadata.department}\n`;
  csvContent += `Report Date,${exportData.metadata.reportDate}\n`;
  csvContent += `Export Date,${exportData.metadata.exportDate}\n\n`;
  
  // Summary section
  csvContent += 'SUMMARY METRICS\n';
  csvContent += 'Metric,Value\n';
  csvContent += `Overall OEE,${(exportData.summary.overallOEE * 100).toFixed(2)}%\n`;
  csvContent += `Availability,${(exportData.summary.availability * 100).toFixed(2)}%\n`;
  csvContent += `Performance,${(exportData.summary.performance * 100).toFixed(2)}%\n`;
  csvContent += `Quality,${(exportData.summary.quality * 100).toFixed(2)}%\n`;
  csvContent += `Total Downtime,${exportData.summary.totalDowntime} minutes\n`;
  csvContent += `Total Production,${exportData.summary.totalProduction} parts\n`;
  csvContent += `Good Parts,${exportData.summary.totalGoodParts} parts\n`;
  csvContent += `Defects,${exportData.summary.totalDefects} parts\n\n`;
  
  // Period comparison
  csvContent += 'PERIOD COMPARISON\n';
  csvContent += 'Metric,Value\n';
  csvContent += `Current OEE,${(exportData.periodComparison.currentOEE * 100).toFixed(2)}%\n`;
  csvContent += `Previous OEE,${(exportData.periodComparison.previousOEE * 100).toFixed(2)}%\n`;
  csvContent += `Delta,${(exportData.periodComparison.delta * 100).toFixed(2)}%\n`;
  csvContent += `Delta Percentage,${(exportData.periodComparison.deltaPercentage * 100).toFixed(2)}%\n`;
  csvContent += `Trend,${exportData.periodComparison.trend}\n\n`;
  
  // Shifts section
  csvContent += 'SHIFT PERFORMANCE\n';
  csvContent += 'Shift ID,Shift Name,OEE,Availability,Performance,Quality,Target Qty,Actual Qty,Good Qty,Defects,Downtime (min)\n';
  exportData.shifts.forEach(shift => {
    csvContent += `${shift.shiftId},${shift.shiftName},${(shift.oee * 100).toFixed(2)}%,${(shift.availability * 100).toFixed(2)}%,${(shift.performance * 100).toFixed(2)}%,${(shift.quality * 100).toFixed(2)}%,${shift.targetQuantity},${shift.actualQuantity},${shift.goodQuantity},${shift.defectQuantity},${shift.downtime}\n`;
  });
  
  csvContent += '\n';
  
  // Downtime analysis section
  csvContent += 'DOWNTIME ANALYSIS\n';
  csvContent += 'Category,Total Duration (min),Percentage,Event Count\n';
  exportData.downtimeAnalysis.forEach(category => {
    csvContent += `${category.category},${category.totalDuration},${(category.percentage * 100).toFixed(2)}%,${category.eventCount}\n`;
  });
  
  // Create and download file
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}-${exportData.metadata.reportDate}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};