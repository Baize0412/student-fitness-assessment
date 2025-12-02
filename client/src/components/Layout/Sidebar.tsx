import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    { path: '/', icon: 'fa-dashboard', label: '数据仪表盘' },
    { path: '/data-entry', icon: 'fa-pencil-square-o', label: '数据录入' },
    { path: '/data-analysis', icon: 'fa-bar-chart', label: '数据分析' },
    { path: '/report-generation', icon: 'fa-file-text-o', label: '报告生成' },
    { path: '/settings', icon: 'fa-cog', label: '系统设置' },
  ];

  return (
    <aside className="hidden md:flex md:flex-col w-64 bg-gradient-to-br from-primary to-secondary h-screen fixed left-0 top-0">
      {/* Logo */}
      <div className="p-6 border-b border-white/20">
        <h1 className="text-white text-xl font-bold">体质健康评测系统</h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <i className={`fa ${item.icon} text-lg`}></i>
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-white/20">
        <p className="text-white/60 text-sm text-center">© 2025 体质健康评测系统</p>
      </div>
    </aside>
  );
};

export default Sidebar;
