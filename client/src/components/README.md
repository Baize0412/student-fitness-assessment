# Component Library

This document describes the reusable components in the Student Fitness Assessment System.

## Layout Components

### MainLayout
Main application layout with sidebar, header, and mobile navigation.

**Usage:**
```tsx
<MainLayout>
  <Outlet />
</MainLayout>
```

### Sidebar
Desktop sidebar navigation (256px width, blue gradient background).
- Hidden on mobile (< 768px)
- Fixed position on desktop

### Header
Top navigation bar with search, notifications, and user info.

### MobileNav
Bottom navigation bar for mobile devices.
- Visible only on mobile (< 768px)
- Fixed position at bottom
- 5 icon navigation items

## Card Components

### StatCard
Statistical display card with icon, title, value, and trend indicator.

**Props:**
- `icon`: React node (Font Awesome icon)
- `title`: string
- `value`: string | number
- `trend`: { value: number, isPositive: boolean }
- `color`: 'blue' | 'green' | 'orange' | 'red'

**Usage:**
```tsx
<StatCard
  icon={<i className="fa fa-users" />}
  title="总学生数"
  value={1234}
  trend={{ value: 5.2, isPositive: true }}
  color="blue"
/>
```

### ChartCard
Container for charts with title and optional actions.

**Props:**
- `title`: string
- `children`: React node (chart component)
- `actions?`: React node

## Form Components

### Button
Styled button component following design system.

**Variants:**
- `primary`: Blue background, white text
- `secondary`: White background, gray border
- `outline`: White background, blue border
- `danger`: Red background, white text

### Input
Styled input field with validation support.

**Props:**
- `label`: string
- `error?`: string
- `...inputProps`: HTML input attributes

### Select
Styled select dropdown.

**Props:**
- `label`: string
- `options`: Array<{ value: string, label: string }>
- `error?`: string

## Chart Components

All chart components use Chart.js and follow these conventions:
- Height: 320px (h-80)
- Responsive: true
- Animation duration: 750ms
- Color scheme: Excellent (green), Good (blue), Pass (orange), Fail (red)

### Available Charts:
- `ScoreDistributionChart`: Bar chart for score distribution
- `IndicatorRadarChart`: Radar chart for indicator completion
- `TrendLineChart`: Line chart for multi-semester trends
- `BMIPieChart`: Pie chart for BMI distribution
- `GenderDistributionChart`: Doughnut chart for gender distribution
- `BMIClassificationChart`: Grouped bar chart for BMI by gender
- `GradeDistributionChart`: Grouped bar chart for grades by gender
- `IndicatorAveragesChart`: Bar chart for indicator averages

## Design System

All components follow the centralized design system defined in `src/styles/designSystem.ts`.

### Color Palette:
- Primary: #1e88e5 (Blue)
- Accent: #4caf50 (Green)
- Warning: #ff9800 (Orange)
- Danger: #f44336 (Red)

### Spacing:
- Uses Tailwind's 4px base spacing system
- Common values: p-4, p-6, gap-4, gap-6

### Typography:
- Font family: Inter, system-ui, sans-serif
- Base size: 16px
- Scale: xs (12px), sm (14px), base (16px), lg (18px), xl (20px), 2xl (24px)

### Responsive Breakpoints:
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

## Best Practices

1. **Use memoization**: Wrap expensive components with `React.memo()`
2. **Optimize re-renders**: Use `useMemo` and `useCallback` for chart data
3. **Lazy loading**: Use `React.lazy()` for route-level code splitting
4. **Accessibility**: Include proper ARIA labels and keyboard navigation
5. **Responsive design**: Test on mobile, tablet, and desktop viewports
6. **Performance**: Limit chart animation duration to 750ms
7. **Consistency**: Use design system constants instead of hardcoded values
