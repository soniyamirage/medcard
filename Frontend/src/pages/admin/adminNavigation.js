import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Settings,
  Globe,
  Layers,
  Box,
  Activity,
  CreditCard,
  FolderTree,
  Map,
  MapPin,
  Building2,
  ShieldCheck,
  Tag,
  Tags,
  ListTree,
  ClipboardCheck,
  UserCheck,
  UserPlus,
} from 'lucide-react';

// Static navigation items (always visible)
export const staticAdminNavigation = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Subscribers', path: '/admin/subscribers', icon: Users },
  { name: 'Providers', path: '/admin/providers', icon: Stethoscope },
  { name: 'Plans', path: '/admin/subscription-plans', icon: CreditCard },
  { name: 'Provider Plans', path: '/admin/provider-plans', icon: CreditCard },
  { name: 'Countries', path: '/admin/countries', icon: Globe },
  { name: 'States', path: '/admin/states', icon: Map },
  { name: 'Districts', path: '/admin/districts', icon: MapPin },
  { name: 'Cities', path: '/admin/cities', icon: Building2 },
  { name: 'Settings', path: '/admin/settings', icon: Settings },
];

// Verification navigation group
export const verificationNavigation = [
  { name: 'Provider Verification', path: '/admin/verify-providers', icon: Stethoscope },
  { name: 'Subscriber Verification', path: '/admin/verify-subscribers', icon: Users },
];

// Master data navigation (for managing the engine structure)
export const masterAdminNavigation = [
  { name: 'Modules', path: '/admin/modules', icon: Box },
  { name: 'Submodules', path: '/admin/submodules', icon: Layers },
  { name: 'Activities', path: '/admin/activities', icon: Activity },
];

// Provider Management navigation group
export const providerManagementNavigation = [
  { name: 'Provider Types', path: '/admin/provider-types', icon: ShieldCheck },
  { name: 'Provider Categories', path: '/admin/provider-categories', icon: Tag },
  { name: 'Provider Subcategories', path: '/admin/provider-subcategories', icon: Tags },
  { name: 'Super Subcategories', path: '/admin/provider-super-subcategories', icon: ListTree },
];

// Legacy flat navigation (for backward compatibility)
export const adminNavigation = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Provider Verification', path: '/admin/verify-providers', icon: Stethoscope },
  { name: 'Subscriber Verification', path: '/admin/verify-subscribers', icon: Users },
  { name: 'Subscribers', path: '/admin/subscribers', icon: Users },
  { name: 'Providers', path: '/admin/providers', icon: Stethoscope },
  { name: 'Plans', path: '/admin/subscription-plans', icon: CreditCard },
  { name: 'Provider Plans', path: '/admin/provider-plans', icon: CreditCard },
  { name: 'Modules', path: '/admin/modules', icon: Box },
  { name: 'Submodules', path: '/admin/submodules', icon: Layers },
  { name: 'Activities', path: '/admin/activities', icon: Activity },
  { name: 'Countries', path: '/admin/countries', icon: Globe },
  { name: 'States', path: '/admin/states', icon: Map },
  { name: 'Districts', path: '/admin/districts', icon: MapPin },
  { name: 'Cities', path: '/admin/cities', icon: Building2 },
  { name: 'Provider Types', path: '/admin/provider-types', icon: ShieldCheck },
  { name: 'Provider Categories', path: '/admin/provider-categories', icon: Tag },
  { name: 'Provider Subcategories', path: '/admin/provider-subcategories', icon: Tags },
  { name: 'Super Subcategories', path: '/admin/provider-super-subcategories', icon: ListTree },
  { name: 'Settings', path: '/admin/settings', icon: Settings },
  { name: 'Provider Qualifications', path: '/admin/provider-qualifications', icon: ClipboardCheck },
];
