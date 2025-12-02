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

interface BMIClassificationChartProps {
  data: {
    male: {
      underweight: number;
      normal: number;
      overweight: number;
      obese: number;
    };
    female: {
      underweight: number;
      normal: number;
      overweight: number;
      obese: number;
    };
  };
}

const BMIClassificationChart = ({ data }: BMIClassificationChartProps) => {
  const chartData = {
    labels: ['偏瘦', '正常', '超重', '肥胖'],
    datasets: [
      {
        label: '男生',
        data: [data.male.underweight, data.male.normal, data.male.overweight, data.male.obese],
        backgroundColor: '#1e88e5',
        borderRadius: 4,
      },
      {
        label: '女生',
        data: [data.female.underweight, data.female.normal, data.female.overweight, data.female.obese],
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

export default BMIClassificationChart;
