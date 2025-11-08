import React from 'react';
import { DowntimeCategory } from '../types/production';
import './ParetoChart.css';

interface ParetoChartProps {
  downtimeCategories: DowntimeCategory[];
  title?: string;
}

const ParetoChart: React.FC<ParetoChartProps> = ({ 
  downtimeCategories, 
  title = "Downtime Pareto Analysis" 
}) => {
  if (downtimeCategories.length === 0) {
    return (
      <div className="pareto-chart">
        <h3>{title}</h3>
        <div className="no-data">No downtime data available</div>
      </div>
    );
  }

  const maxDuration = Math.max(...downtimeCategories.map(cat => cat.totalDuration));
  let cumulativePercentage = 0;

  return (
    <div className="pareto-chart">
      <h3>{title}</h3>
      <div className="chart-container">
        <div className="chart-bars">
          {downtimeCategories.map((category, index) => {
            const barHeight = (category.totalDuration / maxDuration) * 100;
            cumulativePercentage += category.percentage;
            
            return (
              <div key={category.category} className="bar-container">
                <div className="bar-wrapper">
                  <div 
                    className="pareto-bar"
                    style={{ height: `${barHeight}%` }}
                    title={`${category.category}: ${category.totalDuration} min (${(category.percentage * 100).toFixed(1)}%)`}
                  >
                    <div className="bar-value">
                      {category.totalDuration}m
                    </div>
                  </div>
                  <div className="cumulative-line-point" 
                       style={{ bottom: `${cumulativePercentage}%` }}
                       title={`Cumulative: ${(cumulativePercentage * 100).toFixed(1)}%`}>
                  </div>
                </div>
                <div className="bar-label">
                  <div className="category-name">{category.category}</div>
                  <div className="category-percentage">{(category.percentage * 100).toFixed(1)}%</div>
                  <div className="event-count">{category.events.length} events</div>
                </div>
              </div>
            );
          })}
        </div>
        
        {/* Y-axis labels */}
        <div className="y-axis">
          <div className="y-axis-label y-top">Duration (min)</div>
          <div className="y-axis-label y-middle">{Math.round(maxDuration / 2)}</div>
          <div className="y-axis-label y-bottom">0</div>
        </div>

        {/* Cumulative percentage axis */}
        <div className="cumulative-axis">
          <div className="cumulative-label cumulative-100">100%</div>
          <div className="cumulative-label cumulative-80">80%</div>
          <div className="cumulative-label cumulative-50">50%</div>
          <div className="cumulative-label cumulative-0">0%</div>
        </div>
      </div>

      {/* 80/20 Rule Indicator */}
      <div className="pareto-insight">
        <div className="insight-item">
          <span className="insight-label">80/20 Rule:</span>
          <span className="insight-value">
            Top {Math.min(2, downtimeCategories.length)} categories represent{' '}
            {(downtimeCategories.slice(0, 2).reduce((sum, cat) => sum + cat.percentage, 0) * 100).toFixed(0)}% 
            of total downtime
          </span>
        </div>
        <div className="insight-item">
          <span className="insight-label">Focus Area:</span>
          <span className="insight-value">
            {downtimeCategories[0]?.category || 'N/A'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ParetoChart;