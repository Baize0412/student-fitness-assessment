import { Link, useLocation } from 'react-router-dom';

const MobileNav = () => {
  const location = useLocation();

  const menuItems = [
    { path: '/', icon: 'fa-dashboard', label: '仪表盘' },
    { path: '/data-entry', icon: 'fa-pencil-square-o', label: '录入' },
    { path: '/data-analysis', icon: 'fa-bar-chart', label: '分析' },
    { path: '/report-generation', icon: 'fa-file-text-o', label: '报告' },
    { path: '/settings', icon: 'fa-cog', label: '设置' },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <ul className="flex justify-around items-center h-16">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <li key={item.path} className="flex-1">
              <Link
                to={item.path}
                className={`flex flex-col items-center justify-center h-full space-y-1 ${
                  isActive ? 'text-primary' : 'text-gray-600'
                }`}
              >
                <i className={`fa ${item.icon} text-xl`}></i>
                <span className="text-xs">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default MobileNav;
