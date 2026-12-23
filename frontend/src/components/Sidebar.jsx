import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Droplets, 
  Users, 
  FileText, 
  Bell, 
  Settings, 
  LogOut, 
  PlusCircle,
  Truck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { logout, user } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Blood Inventory', path: '/dashboard/inventory', icon: <Droplets size={20} /> },
    { name: 'Donors', path: '/dashboard/donors', icon: <Users size={20} /> },
    { name: 'Requests', path: '/dashboard/requests', icon: <FileText size={20} /> },
    { name: 'Distribute', path: '/dashboard/distribute', icon: <Truck size={20} /> },
  ];

  return (
    <div className="w-64 bg-white border-r border-gray-100 flex flex-col h-screen fixed left-0 top-0 z-20">
      <div className="p-8 flex items-center gap-3">
        <div className="bg-primary p-2 rounded-lg shrink-0">
          <Droplets className="text-white" size={24} />
        </div>
        <h1 className="text-lg font-bold tracking-tight text-gray-800 leading-tight">
          Blood Bank <span className="text-primary block text-xs tracking-widest">MANAGEMENT SYSTEM</span>
        </h1>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {item.icon}
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-50">
        <div className="bg-gray-50 rounded-2xl p-4 mb-4">
          <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-2">User</p>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-100 text-primary flex items-center justify-center font-bold">
              {user?.name?.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800">{user?.name}</p>
              <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>
        <button 
          onClick={logout}
          className="flex items-center gap-3 w-full px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-all font-medium"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
