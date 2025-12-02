import { memo, useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';

interface ScoreDistributionChartProps {
  data: {
    excellent: number;
    good: number;
    pass: number;
    fail: number;
  };
}

const ScoreDistributionChart = memo(({ data }: ScoreDistributionChartProps) => {
  const chartData = useMemo(() => ({
    labels: ['优秀', '良好', '及格', '不及格'],
    datasets: [
      {
        label: '学生人数',
        data: [data.excellent, data.good, data.pass, data.fail],
        backgroundColor: ['#4caf50', '#1e88e5', '#ff9800', '#f44336'],
        borderRadius: 4,
      },
    ],
  }), [data.excellent, data.good, data.pass, data.fail]);

  const options = useMemo<ChartOptions<'bar'>>(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 750,
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => `${context.parsed.y} 人`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
      },
    },
  }), []);

  return <Bar data={chartData} options={options} />;
});

export default ScoreDistributionChart;
