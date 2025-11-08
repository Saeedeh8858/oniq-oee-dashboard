import React, { useState, useEffect } from 'react';
import { ProductionData } from '../types/production';
import { 
  calculateDayOEE, 
  getOEEDisplay, 
  formatPercentage,
  getTop3DowntimeReasons,
  calculatePeriodComparison,
  calculateDowntimeByCategory
} from '../utils/oeeCalculations';
import { prepareExportData, downloadJSON, downloadCSV } from '../utils/exportUtils';
import ParetoChart from './ParetoChart';
import MiniChart from './MiniChart';
import './OEEDashboard.css';

const OEEDashboard: React.FC = () => {
  const [productionData, setProductionData] = useState<ProductionData | null>(null);
  const [selectedShift, setSelectedShift] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/production-data.json');
        if (!response.ok) {
          throw new Error('Failed to fetch production data');
        }
        const data: ProductionData = await response.json();
        setProductionData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div className="dashboard-loading">Loading production data...</div>;
  }

  if (error) {
    return <div className="dashboard-error">Error: {error}</div>;
  }

  if (!productionData) {
    return <div className="dashboard-error">No production data available</div>;
  }

  const dayOEE = calculateDayOEE(
    productionData.shifts, 
    productionData.downtimeEvents, 
    productionData.productionLine.targetCycleTime
  );

  const currentOEE = selectedShift === 'all' 
    ? dayOEE 
    : dayOEE.shifts.find(s => s.shift.id === selectedShift);

  if (!currentOEE) {
    return <div className="dashboard-error">Invalid shift selection</div>;
  }

  const oeeDisplay = getOEEDisplay(currentOEE.oee);
  const top3Downtime = getTop3DowntimeReasons(
    selectedShift === 'all' 
      ? productionData.downtimeEvents 
      : productionData.downtimeEvents.filter(d => d.shiftId === selectedShift)
  );

  const periodComparison = calculatePeriodComparison(
    currentOEE.oee,
    productionData.previousPeriod.totalOEE
  );

  const allDowntimeCategories = calculateDowntimeByCategory(
    selectedShift === 'all' 
      ? productionData.downtimeEvents 
      : productionData.downtimeEvents.filter(d => d.shiftId === selectedShift)
  );

  const handleExportJSON = () => {
    const exportData = prepareExportData(productionData, dayOEE, allDowntimeCategories, periodComparison);
    downloadJSON(exportData, 'oee-dashboard-report');
  };

  const handleExportCSV = () => {
    const exportData = prepareExportData(productionData, dayOEE, allDowntimeCategories, periodComparison);
    downloadCSV(exportData, 'oee-dashboard-report');
  };

  return (
    <div className="oee-dashboard">
      <header className="dashboard-header">
        <h1>Production Line OEE Dashboard</h1>
        <div className="site-info">
          <span>{productionData.metadata.site} - {productionData.metadata.department}</span>
          <span>{productionData.metadata.reportDate}</span>
        </div>
      </header>

      <div className="dashboard-controls">
        <div className="shift-filter">
          <label htmlFor="shift-select">View: </label>
          <select 
            id="shift-select" 
            value={selectedShift} 
            onChange={(e) => setSelectedShift(e.target.value)}
          >
            <option value="all">Full Day (All Shifts)</option>
            {productionData.shifts.map(shift => (
              <option key={shift.id} value={shift.id}>
                {shift.name}
              </option>
            ))}
          </select>
        </div>

        <div className="export-buttons">
          <button 
            className="export-btn export-json"
            onClick={handleExportJSON}
            title="Download report as JSON"
          >
            📄 Export JSON
          </button>
          <button 
            className="export-btn export-csv"
            onClick={handleExportCSV}
            title="Download report as CSV"
          >
            📊 Export CSV
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Main OEE Display */}
        <div className="oee-main-card">
          <h2>Overall Equipment Effectiveness</h2>
          <div 
            className="oee-main-display" 
            style={{ borderColor: oeeDisplay.color }}
          >
            <div 
              className="oee-value"
              style={{ color: oeeDisplay.color }}
            >
              {formatPercentage(oeeDisplay.value)}
            </div>
            <div className={`oee-status ${oeeDisplay.status}`}>
              {oeeDisplay.status === 'world-class' && '🌟 World-Class'}
              {oeeDisplay.status === 'acceptable' && '⚠️ Acceptable'}
              {oeeDisplay.status === 'needs-attention' && '🚨 Needs Attention'}
            </div>
          </div>

          {/* Enhanced Period Comparison */}
          <div className="period-comparison">
            <div className="comparison-header">
              <span>vs. Previous Period:</span>
              <span className={`trend-badge trend-${periodComparison.trend}`}>
                {periodComparison.trend === 'up' && '↗️ Improving'}
                {periodComparison.trend === 'down' && '↘️ Declining'}
                {periodComparison.trend === 'flat' && '→ Stable'}
              </span>
            </div>
            <div className="comparison-details">
              <span className="comparison-value">
                {periodComparison.delta > 0 ? '+' : ''}{formatPercentage(periodComparison.delta)}
              </span>
              <span className="comparison-percentage">
                ({periodComparison.deltaPercentage > 0 ? '+' : ''}{(periodComparison.deltaPercentage * 100).toFixed(1)}%)
              </span>
            </div>
          </div>
        </div>

        {/* Component Breakdown */}
        <div className="oee-components">
          <h3>OEE Components</h3>
          <div className="component-grid">
            <div className="component-card availability">
              <h4>Availability</h4>
              <div className="component-value">{formatPercentage(currentOEE.availability)}</div>
              <div className="component-description">Uptime Performance</div>
            </div>
            
            <div className="component-card performance">
              <h4>Performance</h4>
              <div className="component-value">{formatPercentage(currentOEE.performance)}</div>
              <div className="component-description">Speed Performance</div>
            </div>
            
            <div className="component-card quality">
              <h4>Quality</h4>
              <div className="component-value">{formatPercentage(currentOEE.quality)}</div>
              <div className="component-description">Quality Rate</div>
            </div>
          </div>
        </div>

        {/* Top 3 Downtime Reasons */}
        <div className="downtime-analysis">
          <h3>Top 3 Downtime Reasons</h3>
          <div className="downtime-list">
            {top3Downtime.map((category, index) => (
              <div key={category.category} className="downtime-item">
                <div className="downtime-rank">#{index + 1}</div>
                <div className="downtime-details">
                  <div className="downtime-category">{category.category}</div>
                  <div className="downtime-duration">
                    {category.totalDuration} min ({formatPercentage(category.percentage)})
                  </div>
                  <div className="downtime-events">
                    {category.events.length} event{category.events.length !== 1 ? 's' : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pareto Analysis Chart */}
        <div className="pareto-analysis">
          <ParetoChart 
            downtimeCategories={allDowntimeCategories}
            title={selectedShift === 'all' ? "Daily Downtime Pareto Analysis" : `${'shift' in currentOEE ? currentOEE.shift.name : 'Shift'} Downtime Analysis`}
          />
        </div>

        {/* Mini Charts for OEE Components */}
        {selectedShift === 'all' && (
          <>
            <div className="mini-chart-oee">
              <MiniChart 
                shifts={dayOEE.shifts}
                title="Shift OEE Performance"
                type="oee"
              />
            </div>
            <div className="mini-chart-availability">
              <MiniChart 
                shifts={dayOEE.shifts}
                title="Availability by Shift"
                type="availability"
              />
            </div>
            <div className="mini-chart-performance">
              <MiniChart 
                shifts={dayOEE.shifts}
                title="Performance by Shift"
                type="performance"
              />
            </div>
            <div className="mini-chart-quality">
              <MiniChart 
                shifts={dayOEE.shifts}
                title="Quality by Shift"
                type="quality"
              />
            </div>
          </>
        )}

        {/* Production Summary */}
        <div className="production-summary">
          <h3>{selectedShift === 'all' ? 'Daily Production Summary' : `${'shift' in currentOEE ? currentOEE.shift.name : 'Shift'} Summary`}</h3>
          <div className="summary-grid">
            {selectedShift === 'all' ? (
              <>
                <div className="summary-item">
                  <span className="summary-label">Target Quantity:</span>
                  <span className="summary-value">
                    {productionData.shifts.reduce((sum, s) => sum + s.targetQuantity, 0).toLocaleString()}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Actual Quantity:</span>
                  <span className="summary-value">
                    {productionData.shifts.reduce((sum, s) => sum + s.actualQuantity, 0).toLocaleString()}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Good Quantity:</span>
                  <span className="summary-value">
                    {productionData.shifts.reduce((sum, s) => sum + s.goodQuantity, 0).toLocaleString()}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Total Downtime:</span>
                  <span className="summary-value">
                    {productionData.downtimeEvents.reduce((sum, d) => sum + d.durationMinutes, 0)} min
                  </span>
                </div>
              </>
            ) : 'shift' in currentOEE ? (
              <>
                <div className="summary-item">
                  <span className="summary-label">Target Quantity:</span>
                  <span className="summary-value">
                    {currentOEE.shift.targetQuantity.toLocaleString()}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Actual Quantity:</span>
                  <span className="summary-value">
                    {currentOEE.shift.actualQuantity.toLocaleString()}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Good Quantity:</span>
                  <span className="summary-value">
                    {currentOEE.shift.goodQuantity.toLocaleString()}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Downtime:</span>
                  <span className="summary-value">
                    {productionData.downtimeEvents
                      .filter(d => d.shiftId === selectedShift)
                      .reduce((sum, d) => sum + d.durationMinutes, 0)} min
                  </span>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OEEDashboard;