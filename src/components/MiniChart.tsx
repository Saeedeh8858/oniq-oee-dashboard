import React from 'react';
import { ShiftOEE } from '../types/production';
import './MiniChart.css';

interface MiniChartProps {
  shifts: ShiftOEE[];
  title?: string;
  type?: 'oee' | 'availability' | 'performance' | 'quality';
}

const MiniChart: React.FC<MiniChartProps> = ({ 
  shifts, 
  title = "Shift Performance", 
  type = 'oee' 
}) => {
  if (shifts.length === 0) {
    return (
      <div className="mini-chart">
        <h4>{title}</h4>
        <div className="no-data">No data available</div>
      </div>
    );
  }

  const getValue = (shift: ShiftOEE) => {
    switch (type) {
      case 'availability': return shift.availability;
      case 'performance': return shift.performance;
      case 'quality': return shift.quality;
      default: return shift.oee;
    }
  };

  const values = shifts.map(getValue);
  const maxValue = Math.max(...values);
  const minValue = Math.min(...values);
  const avgValue = values.reduce((sum, val) => sum + val, 0) / values.length;

  const getBarColor = (value: number) => {
    if (value >= 0.85) return '#22c55e'; // Green
    if (value >= 0.65) return '#eab308'; // Yellow
    return '#ef4444'; // Red
  };

  return (
    <div className="mini-chart">
      <div className="chart-header">
        <h4>{title}</h4>
        <div className="chart-stats">
          <span className="stat-item">
            <span className="stat-label">Avg:</span>
            <span className="stat-value">{(avgValue * 100).toFixed(1)}%</span>
          </span>
          <span className="stat-item">
            <span className="stat-label">Range:</span>
            <span className="stat-value">
              {(minValue * 100).toFixed(1)}-{(maxValue * 100).toFixed(1)}%
            </span>
          </span>
        </div>
      </div>

      <div className="chart-container">
        <div className="chart-bars">
          {shifts.map((shift, index) => {
            const value = getValue(shift);
            const barHeight = maxValue > 0 ? (value / maxValue) * 100 : 0;
            
            return (
              <div key={shift.shift.id} className="chart-bar-container">
                <div 
                  className="chart-bar"
                  style={{ 
                    height: `${barHeight}%`,
                    backgroundColor: getBarColor(value)
                  }}
                  title={`${shift.shift.name}: ${(value * 100).toFixed(1)}%`}
                >
                  <div className="bar-value">
                    {(value * 100).toFixed(0)}%
                  </div>
                </div>
                <div className="bar-label">
                  {shift.shift.name.split(' ')[0]}
                </div>
              </div>
            );
          })}
        </div>

        {/* Target line for OEE */}
        {type === 'oee' && (
          <>
            <div className="target-line world-class" style={{ bottom: '85%' }}>
              <span className="target-label">World Class (85%)</span>
            </div>
            <div className="target-line acceptable" style={{ bottom: '65%' }}>
              <span className="target-label">Acceptable (65%)</span>
            </div>
          </>
        )}
      </div>

      {/* Performance indicators */}
      <div className="performance-indicators">
        {shifts.map((shift, index) => {
          const value = getValue(shift);
          const prevValue = index > 0 ? getValue(shifts[index - 1]) : value;
          const trend = value > prevValue ? 'up' : value < prevValue ? 'down' : 'flat';
          
          return (
            <div key={shift.shift.id} className="performance-indicator">
              <span className="shift-name">{shift.shift.name.split(' ')[0]}</span>
              <span className={`trend-arrow trend-${trend}`}>
                {trend === 'up' && '↗️'}
                {trend === 'down' && '↘️'}
                {trend === 'flat' && '→'}
              </span>
              <span className="performance-value">
                {(value * 100).toFixed(1)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MiniChart;