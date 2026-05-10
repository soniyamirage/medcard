import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, LogOut, Bell, ChevronDown, ChevronRight } from 'lucide-react';
import Button from '../ui/Button';
import { useAuth } from '../../auth/AuthContext';
import * as LucideIcons from 'lucide-react';

export default function DashboardLayout({
  children,
  navigation,
  userType,
  isHierarchical = false, // New prop to enable hierarchical mode
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState(() => {
    try {
      const saved = localStorage.getItem(`sidebarExpandedItems_${userType}`);
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });
  const location = useLocation();
  const { logout, user } = useAuth();

  // Persist expanded state
  useEffect(() => {
    localStorage.setItem(`sidebarExpandedItems_${userType}`, JSON.stringify(expandedItems));
  }, [expandedItems, userType]);

  // Auto-expand parents of active item
  useEffect(() => {
    if (isHierarchical && navigation && navigation.length > 0) {
      const findActivePathParents = (items, currentPath) => {
        const expanded = {};
        const traverse = (list, pathStack) => {
          for (const item of list) {
            const isActive = item.path !== '#' && (
              currentPath === item.path || 
              (item.path !== '/' && currentPath.startsWith(item.path + '/'))
            );

            if (isActive) {
              pathStack.forEach(id => { expanded[id] = true; });
              return true;
            }
            if (item.children && item.children.length > 0) {
              if (traverse(item.children, [...pathStack, item.id])) {
                return true;
              }
            }
          }
          return false;
        };
        traverse(items, []);
        return expanded;
      };

      const newExpandedFromPath = findActivePathParents(navigation, location.pathname);
      if (Object.keys(newExpandedFromPath).length > 0) {
        setExpandedItems(prev => {
          const needsUpdate = Object.keys(newExpandedFromPath).some(id => !prev[id]);
          if (needsUpdate) {
            return { ...prev, ...newExpandedFromPath };
          }
          return prev;
        });
      }
    }
  }, [location.pathname, navigation, isHierarchical]);

  const userTypeLabels = {
    subscriber: 'Subscriber',
    provider: 'Provider',
    admin: 'Admin',
  };

  const handleLogout = () => {
    if (logout) {
      logout();
    }
  };

  const toggleExpand = (itemId) => {
    setExpandedItems(prev => ({
      ...prev,
      [itemId]: !prev[itemId]
    }));
  };

  const getIcon = (iconName) => {
    if (!iconName) return LucideIcons.Box;
    
    // If iconName is already a component, return it
    if (typeof iconName === 'function') return iconName;
    
    // If iconName is a string, look it up in LucideIcons
    if (typeof iconName === 'string') {
      const Icon = LucideIcons[iconName];
      return Icon || LucideIcons.Box;
    }
    
    return LucideIcons.Box;
  };

  const renderNavigationItem = (item, level = 0) => {
    const isActive = location.pathname === item.path && item.path !== '#';
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems[item.id];
    const Icon = getIcon(item.icon);
    const paddingLeft = `${(level + 1) * 0.75}rem`;

    return (
      <div key={item.id} className="select-none">
        <div
          className={`
            flex items-center justify-between py-2.5 rounded-lg transition-all duration-200
            ${hasChildren ? 'cursor-pointer' : ''}
            ${isActive 
              ? 'bg-primary-50 text-primary-700 font-medium shadow-sm' 
              : 'text-secondary-700 hover:bg-secondary-50'
            }
          `}
          style={{ paddingLeft }}
          onClick={() => hasChildren && toggleExpand(item.id)}
        >
          {hasChildren ? (
            <div className="flex items-center space-x-3 flex-1 px-3">
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm font-medium">{item.name}</span>
              <div className="ml-auto">
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </div>
            </div>
          ) : (
            <Link
              to={item.path}
              className="flex items-center space-x-3 flex-1 px-3 no-underline"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm">{item.name}</span>
            </Link>
          )}
        </div>
        {hasChildren && isExpanded && (
          <div className="mt-0.5 space-y-0.5 ml-2">
            {item.children.map(child => renderNavigationItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  const renderFlatNavigation = () => {
    if (!Array.isArray(navigation)) return null;
    return navigation.map((item) => {
      const isActive = location.pathname === item.path;
      const Icon = item.icon;

      return (
        <Link
          key={item.path}
          to={item.path}
          className={`
            flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 no-underline
            ${
              isActive
                ? 'bg-primary-50 text-primary-700 font-medium shadow-sm'
                : 'text-secondary-700 hover:bg-secondary-50'
            }
          `}
          style={{ textDecoration: 'none' }}
        >
          <Icon className="w-5 h-5" />
          <span>{item.name}</span>
        </Link>
      );
    });
  };

  return (
    <div className="min-h-screen bg-secondary-50">
      <header className="fixed top-0 left-0 right-0 z-30 bg-white border-b border-secondary-200">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <button
                className="lg:hidden text-secondary-700"
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              >
                {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>

              <Link to="/" className="flex items-center space-x-2">
                <span className="text-xl font-bold text-secondary-900">MEDCARD</span>
              </Link>
            </div>

            <div className="flex items-center space-x-4">
              {user && (
                <span className="text-sm text-secondary-600 hidden sm:block">
                  Welcome, {user}
                </span>
              )}
              <button className="relative text-secondary-700 hover:text-primary-600 transition-colors">
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-error-500 rounded-full text-xs text-white flex items-center justify-center">
                  3
                </span>
              </button>

              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button> 
            </div>
          </div>
        </div>
      </header>

      <div className="pt-16 flex">
        <aside
          className={`
            fixed top-16 bottom-0 left-0 z-20 w-64 bg-white border-r border-secondary-200
            transform transition-transform duration-300 ease-in-out lg:translate-x-0 overflow-y-auto
            ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          `}
        >
          <div className="p-4 pb-6">
            <div className="px-4 py-3 bg-primary-50 rounded-lg border border-primary-200 mb-6">
              <p className="text-xs font-medium text-primary-700 uppercase tracking-wider">
                {userTypeLabels[userType]} Portal
              </p>
            </div>

            <nav className="space-y-1">
              {isHierarchical ? (
                navigation?.map(item => renderNavigationItem(item))
              ) : (
                renderFlatNavigation()
              )}
            </nav>
          </div>
        </aside>

        <main className="flex-1 min-w-0 lg:ml-64 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          {children}
        </main>
      </div>

      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-10 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
}
