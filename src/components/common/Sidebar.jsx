import { Link, useLocation } from 'react-router-dom';
import { FiHome, FiBox, FiAlertTriangle, FiSettings, FiUsers } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
  const location = useLocation();
  const { isAdmin } = useAuth();

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: FiHome },
    { path: '/assets', label: 'Assets', icon: FiBox },
    { path: '/issues', label: 'Issues', icon: FiAlertTriangle },
  ];

  if (isAdmin) {
    menuItems.push(
      { path: '/users', label: 'Users', icon: FiUsers },
      { path: '/settings', label: 'Settings', icon: FiSettings }
    );
  }

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen p-4 hidden md:block">
      <nav className="space-y-1">
        {menuItems.map(({ path, label, icon: Icon }) => (
          <Link
            key={path}
            to={path}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              isActive(path)
                ? 'bg-blue-50 text-blue-600 font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <Icon size={20} />
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;