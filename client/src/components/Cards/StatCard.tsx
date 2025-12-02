interface StatCardProps {
  icon: string;
  title: string;
  value: string | number;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color: 'blue' | 'green' | 'orange' | 'red';
}

const colorClasses = {
  blue: 'bg-blue-100 text-primary',
  green: 'bg-green-100 text-accent',
  orange: 'bg-orange-100 text-warning',
  red: 'bg-red-100 text-danger',
};

const StatCard = ({ icon, title, value, trend, color }: StatCardProps) => {
  return (
    <div className="card hover:shadow-lg transition-all">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className={`w-12 h-12 rounded-full ${colorClasses[color]} flex items-center justify-center mb-4`}>
            <i className={`fa ${icon} text-xl`}></i>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-2">{title}</h3>
          <p className="text-3xl font-bold text-gray-800">{value}</p>
        </div>
        {trend && (
          <div className={`flex items-center space-x-1 ${trend.isPositive ? 'text-accent' : 'text-danger'}`}>
            <i className={`fa fa-arrow-${trend.isPositive ? 'up' : 'down'}`}></i>
            <span className="text-sm font-medium">{Math.abs(trend.value)}%</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
