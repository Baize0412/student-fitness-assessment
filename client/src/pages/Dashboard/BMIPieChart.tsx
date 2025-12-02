import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

interface BMIPieChartProps {
  data: {
    underweight: number;
    normal: number;
    overweight: number;
    obese: number;
  };
}

const BMIPieChart = ({ data }: BMIPieChartProps) => {
  const chartData = {
    labels: ['偏瘦', '正常', '超重', '肥胖'],
    datasets: [
      {
        data: [data.underweight, data.normal, data.overweight, data.obese],
        backgroundColor: ['#64b5f6', '#4caf50', '#ff9800', '#f44336'],
        borderWidth: 2,
        borderColor: '#fff',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = context.parsed || 0;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0';
            return `${label}: ${value} 人 (${percentage}%)`;
          },
        },
      },
    },
  };

  return <Pie data={chartData} options={options} />;
};

export default BMIPieChart;
