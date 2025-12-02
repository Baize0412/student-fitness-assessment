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

interface GradeDistributionChartProps {
  data: {
    male: {
      excellent: number;
      good: number;
      pass: number;
      fail: number;
    };
    female: {
      excellent: number;
      good: number;
      pass: number;
      fail: number;
    };
  };
}

const GradeDistributionChart = ({ data }: GradeDistributionChartProps) => {
  const chartData = {
    labels: ['优秀', '良好', '及格', '不及格'],
    datasets: [
      {
        label: '男生',
        data: [data.male.excellent, data.male.good, data.male.pass, data.male.fail],
        backgroundColor: '#1e88e5',
        borderRadius: 4,
      },
      {
        label: '女生',
        data: [data.female.excellent, data.female.good, data.female.pass, data.female.fail],
        backgroundColor: '#f48fb1',
        borderRadius: 4,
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
            return `${context.dataset.label}: ${context.parsed.y} 人`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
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

export default GradeDistributionChart;
