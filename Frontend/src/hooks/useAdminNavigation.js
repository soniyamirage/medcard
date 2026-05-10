import { useState, useEffect } from 'react';
import api from '../utils/domain';

export const useAdminNavigation = () => {
  const [navigation, setNavigation] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNavigationData = async () => {
    try {
      setLoading(true);
      
      // Fetch complete navigation hierarchy from new API endpoint
      const response = await api.get('navigation/hierarchy/');
      
      if (response.data && response.data.success) {
        // Transform the backend data to frontend format
        const hierarchicalNav = transformNavigationData(response.data.navigation);
        setNavigation(hierarchicalNav);
        setError(null);
      } else {
        console.error('Navigation API returned unsuccessful response');
        setError('Failed to load navigation');
        setNavigation([]);
      }
    } catch (err) {
      console.error('Failed to load navigation:', err);
      setError(err.message);
      setNavigation([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNavigationData();
  }, []);

  return { navigation, loading, error, refreshNavigation: fetchNavigationData };
};

/**
 * Transform backend navigation data to frontend format
 * Backend format: { module_code, module_name, url, icon, status, submodules: [...] }
 * Frontend format: { id, name, path, icon, type, code, children: [...] }
 * 
 * URLs are stored dynamically in the database via the Module/Submodule/Activity system.
 * The sidebar renders entirely from these stored URLs — no hardcoding required.
 */
const transformNavigationData = (modules) => {
  if (!Array.isArray(modules)) {
    return [];
  }

  return modules.map(module => {
    const hasChildren = module.submodules && Array.isArray(module.submodules) && module.submodules.length > 0;

    const moduleItem = {
      id: `module-${module.module_code}`,
      name: module.module_name,
      // If module has children, use '#' so it acts as a collapsible parent;
      // otherwise use the stored URL or fall back to a generated path.
      path: hasChildren ? (module.url || '#') : (module.url || `/admin/module/${module.module_code}`),
      icon: module.icon || 'Box',
      type: 'module',
      code: module.module_code,
      children: []
    };

    // Transform submodules if they exist
    if (hasChildren) {
      moduleItem.children = module.submodules.map(submodule => {
        const hasActivities = submodule.activities && Array.isArray(submodule.activities) && submodule.activities.length > 0;

        const submoduleItem = {
          id: `submodule-${submodule.submodule_code}`,
          name: submodule.submodule_name,
          path: hasActivities ? (submodule.url || '#') : (submodule.url || `/admin/submodule/${submodule.submodule_code}`),
          icon: submodule.icon || 'Layers',
          type: 'submodule',
          code: submodule.submodule_code,
          children: []
        };

        // Transform activities if they exist
        if (hasActivities) {
          submoduleItem.children = submodule.activities.map(activity => ({
            id: `activity-${activity.activity_code}`,
            name: activity.activity_name,
            path: activity.url || `/admin/activity/${activity.activity_code}`,
            icon: activity.icon || 'Activity',
            type: 'activity',
            code: activity.activity_code
          }));
        }

        return submoduleItem;
      });
    }

    return moduleItem;
  });
};

