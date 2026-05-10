import React from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { AdminNavigationProvider, useAdminNavigationContext } from './AdminNavigationContext';

/**
 * Build minimal fallback navigation when DB navigation is empty.
 * Only provides a Dashboard link — all other navigation is fully
 * driven by the database (EngineModule / EngineSubmodule / EngineActivity).
 */
const buildFallbackNavigation = () => {
  return [
    {
      id: 'static-dashboard',
      name: 'Dashboard',
      path: '/admin/dashboard',
      icon: 'LayoutDashboard',
      type: 'static',
      children: [],
    },
  ];
};

/**
 * Inner component that uses the navigation context
 */
function AdminLayoutInner({ children }) {
  const { navigation, loading } = useAdminNavigationContext();

  if (loading) {
    return (
      <DashboardLayout navigation={[]} userType="admin" isHierarchical={true}>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  // Use DB navigation if available, otherwise show minimal fallback
  const effectiveNavigation = (navigation && navigation.length > 0) 
    ? navigation 
    : buildFallbackNavigation();

  return (
    <DashboardLayout 
      navigation={effectiveNavigation} 
      userType="admin"
      isHierarchical={true}
    >
      {children}
    </DashboardLayout>
  );
}

/**
 * AdminLayout - A wrapper component that provides fully DB-driven hierarchical navigation
 * All navigation items are fetched from the database via the Engine Module System
 * No hardcoded navigation items - completely dynamic and manageable from admin panel
 */
export default function AdminLayout({ children }) {
  return (
    <AdminNavigationProvider>
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </AdminNavigationProvider>
  );
}
