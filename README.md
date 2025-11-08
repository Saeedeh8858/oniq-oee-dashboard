# Production Line OEE Dashboard

A React/TypeScript dashboard application that visualizes Overall Equipment Effectiveness (OEE) metrics for manufacturing production lines. Built as part of the ONIQ Frontend Coding Challenge.

## 🚀 Features

### Core Features (Implemented)
- **OEE Calculations**: Accurate calculation of Availability, Performance, Quality, and overall OEE according to Lean Manufacturing standards
- **Color-coded OEE Display**: 
  - 🟢 Green: ≥ 85% (World-Class)
  - 🟡 Yellow: 65-85% (Acceptable)  
  - 🔴 Red: < 65% (Needs Attention)
- **Component Breakdown**: Visual display of all three OEE factors as percentages
- **Period Comparison**: Shows delta vs. previous period with trend indicators (↗️↘️→)
- **Top 3 Downtime Analysis**: Displays the biggest downtime reasons with duration and percentage
- **Shift Filtering**: Toggle between individual shift views and full day overview
- **Production Summary**: Comprehensive daily production statistics

### Technical Implementation
- **React 19** with functional components and hooks
- **TypeScript** with strict type checking
- **Responsive Design** that works on desktop and mobile
- **Real-time Data Loading** from JSON API endpoint
- **Error Handling** for data loading and edge cases

## 📊 OEE Calculation Methodology

The dashboard implements standard Lean Manufacturing OEE formulas:

```
OEE = Availability × Performance × Quality

Where:
- Availability = (Planned Production Time - Downtime) / Planned Production Time
- Performance = (Actual Quantity × Target Cycle Time) / Available Time  
- Quality = Good Quantity / Actual Quantity
```

## 🛠 Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository** (or extract ZIP file)
```bash
git clone <repository-url>
cd oniq
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npm start
```

4. **Open your browser**
   - Navigate to [http://localhost:3000](http://localhost:3000)
   - The dashboard should load automatically

### Production Build
```bash
npm run build
```

## 📁 Project Structure

```
src/
├── components/
│   ├── OEEDashboard.tsx    # Main dashboard component
│   └── OEEDashboard.css    # Dashboard styles
├── types/
│   └── production.ts       # TypeScript type definitions
├── utils/
│   └── oeeCalculations.ts  # OEE calculation utilities
├── App.tsx                 # Main app component
└── index.tsx              # React app entry point

public/
└── api/
    └── production-data.json # Sample production data
```

## 🏗 Architecture Decisions

### Component Design
- **Single Page Application**: Focused dashboard view for quick insights
- **Functional Components**: Using React hooks for state management
- **Separation of Concerns**: Business logic separated into utility functions
- **Type Safety**: Comprehensive TypeScript interfaces for all data structures

### Data Structure
- **Centralized Data Model**: Single JSON endpoint containing all required data
- **Normalized Structure**: Separate entities for shifts, downtime events, and metadata
- **Flexible Design**: Easy to extend with additional metrics or time periods

### Styling Approach
- **CSS Grid Layout**: Responsive grid system for optimal space utilization
- **CSS Custom Properties**: Consistent color scheme and spacing
- **Mobile-First Design**: Responsive breakpoints for all screen sizes
- **Accessibility**: High contrast colors and semantic HTML structure

### Performance Considerations
- **Local Data**: JSON file served statically for fast loading
- **Efficient Calculations**: Memoized calculations to prevent unnecessary recalculation
- **Lightweight Dependencies**: Minimal external libraries to reduce bundle size

## 🔍 Data Analysis & Recommendations

Based on the current production data, here are the **3 biggest problems** with this production line:

### 1. **Machine Reliability Issues** 🚨
- **Problem**: Machine failures account for 225 minutes of unplanned downtime (2 major incidents)
- **Impact**: Directly reduces Availability component of OEE
- **Recommendation**: Implement predictive maintenance program with sensor monitoring for hydraulics and conveyor systems

### 2. **Night Shift Performance Gap** 📉
- **Problem**: Night shift consistently underperforms with lower actual quantity (512 vs 582/612 for other shifts)
- **Impact**: Significantly drags down overall daily OEE performance
- **Recommendation**: Investigate staffing levels, training needs, and equipment condition during night hours

### 3. **Material Supply Chain Disruptions** 📦
- **Problem**: Material shortages causing multiple unplanned stops across shifts
- **Impact**: Creates cascading delays and quality issues
- **Recommendation**: Implement just-in-time inventory management with better supplier communication and buffer stock strategies

### Overall OEE Performance
- **Current OEE**: ~68% (Acceptable range but below world-class)
- **Target**: 85%+ for world-class performance
- **Immediate Focus**: Address availability losses through better maintenance and material planning

## 🤝 Assumptions Made

1. **Cycle Time**: Target cycle time of 45 seconds per part is consistent across all shifts
2. **Planned Downtime**: Maintenance and tool changes are necessary and factored into availability calculations  
3. **Data Accuracy**: Production counts and timestamps are accurate and represent actual production
4. **Shift Boundaries**: 8-hour shifts with no overlap or gap time between shifts
5. **Quality Metrics**: Defect quantity represents all rejected parts requiring rework or scrap

## 🔧 Available Scripts

- `npm start` - Start development server
- `npm run build` - Create production build


## 📈 Future Enhancements

### Potential Extended Features
- **Historical Trend Charts**: Multi-day/week OEE trending
- **Pareto Analysis Visualization**: Interactive charts for downtime categories  
- **Export Functionality**: CSV/JSON download of calculations
- **Real-time Data Integration**: Live data feeds from manufacturing systems
- **Alert System**: Notifications when OEE drops below thresholds
- **Shift Comparison Tools**: Side-by-side shift performance analysis

---

Built with ❤️ for ONIQ - Production Excellence Software
