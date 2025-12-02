const Header = () => {
  return (
    <header className="bg-white shadow-sm h-16 flex items-center justify-between px-6">
      {/* Search Bar */}
      <div className="flex-1 max-w-xl">
        <div className="relative">
          <input
            type="text"
            placeholder="搜索学生、班级..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
          <i className="fa fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center space-x-6 ml-6">
        {/* Notifications */}
        <button className="relative text-gray-600 hover:text-primary transition-colors">
          <i className="fa fa-bell text-xl"></i>
          <span className="absolute -top-1 -right-1 bg-danger text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
            3
          </span>
        </button>

        {/* User Info */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
            <i className="fa fa-user text-white"></i>
          </div>
          <div className="hidden lg:block">
            <p className="text-sm font-medium text-gray-700">管理员</p>
            <p className="text-xs text-gray-500">admin@school.com</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
