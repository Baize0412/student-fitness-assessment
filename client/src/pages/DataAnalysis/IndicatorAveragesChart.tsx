import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface IndicatorAveragesChartProps {
  data: {
    height: number;
    weight: number;
    vitalCapacity: number;
    standingJump: number;
    run50m: number;
    sitAndReach: number;
    enduranceRun: number;
  };
}

const IndicatorAveragesChart = ({ data }: IndicatorAveragesChartProps) => {
  const chartData = {
    labels: ['身高(cm)', '体重(kg)', '肺活量(ml)', '立定跳远(cm)', '50米跑(秒)', '坐位体前屈(cm)', '耐力跑(秒)'],
    datasets: [
      {
        label: '平均值',
        data: [
          data.height,
          data.weight,
          data.vitalCapacity,
          data.standingJump,
          data.run50m,
          data.sitAndReach,
          data.enduranceRun,
        ],
        backgroundColor: '#1e88e5',
        borderRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            return `${context.label}: ${context.parsed.y.toFixed(2)}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  return <Bar data={chartData} options={options} />;
};

export default IndicatorAveragesChart;
