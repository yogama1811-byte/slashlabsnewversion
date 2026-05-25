import React, { useState, type JSX } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { 
  FaHome, FaBox, FaCog, 
  FaSignOutAlt, FaBars, FaTimes, FaCrown,
  FaBriefcase
} from 'react-icons/fa';
import '../../Style/Adminlayout.css';

// 1. Define the interface for menu items
interface MenuItem {
  path: string;
  name: string;
  icon: JSX.Element;
}

const AdminLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const navigate = useNavigate();
  const location = useLocation();

  // 2. Apply the interface to the menuItems array
  const menuItems: MenuItem[] = [
    { path: '/admin/dashboard', name: 'Dashboard', icon: <FaHome /> },
    { path: '/admin/products', name: 'Products', icon: <FaBox /> },
    { path: '/admin/jobs', name: 'Jobs', icon: <FaBriefcase /> },
    { path: '/admin/settings', name: 'Settings', icon: <FaCog /> },
  ];

  const handleLogout = (): void => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/admin/login');
  };

  const isActive = (path: string): boolean => location.pathname === path;

  return (
    <div className="admin-layout">
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <div className="logo">
            <FaCrown className="logo-icon" />
            {sidebarOpen && <span>Slash<span>Labs</span></span>}
          </div>
          <button className="toggle-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
        
        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <a
              key={item.path}
              href="#"
              className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
              onClick={(e: React.MouseEvent<HTMLAnchorElement>) => {
                e.preventDefault();
                navigate(item.path);
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              {sidebarOpen && <span className="nav-text">{item.name}</span>}
            </a>
          ))}
          
          <div className="nav-divider"></div>
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <FaSignOutAlt />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-header">
          <h1>{menuItems.find(item => isActive(item.path))?.name || 'Dashboard'}</h1>
          <div className="admin-user">
            {/* Dynamic UI Avatar using matching neon lime branding fill */}
            <img src="https://ui-avatars.com/api/?name=Admin+User&background=8be314&color=050b08" alt="Admin" />
            <div className="user-info">
              <strong>Admin User</strong>
              <span>Super Admin</span>
            </div>
          </div>
        </div>
        <div className="admin-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;