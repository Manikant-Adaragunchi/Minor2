import { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Plane, BookOpen, Compass, MessageSquare, User, LogOut } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  if (!user) return null;

  const navItems = [
    { path: '/dashboard', label: 'Plan Trip', icon: Plane },
    { path: '/trips', label: 'My Trips', icon: BookOpen },
    { path: '/explore', label: 'Explore', icon: Compass },
    { path: '/chat', label: 'Chat Assistant', icon: MessageSquare },
    { path: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <nav className="glass-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 2rem', marginBottom: '2rem', borderRadius: '16px', position: 'sticky', top: '1rem', zIndex: 100 }}>
      <div style={{ fontWeight: '700', fontSize: '1.25rem', color: 'var(--text-primary)' }}>
        Smart Trip Planner
      </div>
      
      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.path} 
              to={item.path}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.5rem', 
                color: isActive ? 'var(--accent-color)' : 'var(--text-secondary)',
                fontWeight: isActive ? '600' : '400',
                transition: 'all 0.3s'
              }}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button onClick={logout} className="glass-button" style={{ margin: 0, padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', width: 'auto', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)' }}>
          <LogOut size={16} /> Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
