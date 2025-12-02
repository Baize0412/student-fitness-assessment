import { type ReactNode } from 'react';

interface ChartCardProps {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}

const ChartCard = ({ title, children, action }: ChartCardProps) => {
  return (
    <div className="card h-80">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        {action && <div>{action}</div>}
      </div>
      <div className="h-64">{children}</div>
    </div>
  );
};

export default ChartCard;
