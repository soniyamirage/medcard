import React, { createContext, useContext } from 'react';
import { useAdminNavigation } from '../../hooks/useAdminNavigation';

const AdminNavigationContext = createContext(null);

export const useAdminNavigationContext = () => {
  const context = useContext(AdminNavigationContext);
  // Return safe defaults if used outside provider (for components that wrap themselves in AdminLayout)
  if (!context) {
    return { 
      navigation: [], 
      loading: false, 
      error: null, 
      refreshNavigation: () => {} 
    };
  }
  return context;
};

export const AdminNavigationProvider = ({ children }) => {
  const { navigation, loading, error, refreshNavigation } = useAdminNavigation();

  return (
    <AdminNavigationContext.Provider value={{ navigation, loading, error, refreshNavigation }}>
      {children}
    </AdminNavigationContext.Provider>
  );
};
