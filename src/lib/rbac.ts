import type { ActionName, ModuleName, UserRole } from '../types';

const ROLE_PERMISSIONS: Record<UserRole, Partial<Record<ModuleName, ActionName[]>>> = {
  admin: {
    dashboard: ['*'],
    patients: ['*'],
    samples: ['*'],
    processing: ['*'],
    reports: ['*'],
    quality: ['*'],
    inventory: ['*'],
    equipment: ['*'],
    academic: ['*'],
    research: ['*'],
  },
  receptionist: {
    dashboard: ['read'],
    patients: ['create', 'read', 'update'],
    samples: ['create', 'read'],
  },
  lab_technician: {
    dashboard: ['read'],
    samples: ['read', 'update'],
    processing: ['create', 'read', 'update'],
    inventory: ['read', 'update'],
    equipment: ['read'],
  },
  microbiologist: {
    dashboard: ['read'],
    samples: ['read'],
    processing: ['create', 'read', 'update'],
    reports: ['create', 'read', 'update'],
    academic: ['read', 'update'],
    quality: ['read'],
  },
  pathologist: {
    dashboard: ['read'],
    samples: ['read'],
    processing: ['read'],
    reports: ['read', 'sign', 'update'],
  },
  student: {
    dashboard: ['read'],
    academic: ['read', 'create'],
    samples: ['read'],
  },
  researcher: {
    dashboard: ['read'],
    research: ['create', 'read', 'update'],
    samples: ['read'],
    reports: ['read'],
  },
  inventory_manager: {
    dashboard: ['read'],
    inventory: ['create', 'read', 'update', 'delete'],
  },
  quality_officer: {
    dashboard: ['read'],
    quality: ['create', 'read', 'update'],
    equipment: ['read', 'update'],
  },
};

export function hasPermission(role: UserRole, module: ModuleName, action: ActionName): boolean {
  const perms = ROLE_PERMISSIONS[role];
  if (!perms) return false;

  const modulePerms = perms[module];
  if (!modulePerms) return false;

  return modulePerms.includes('*') || modulePerms.includes(action);
}

export function getAccessibleModules(role: UserRole): ModuleName[] {
  const perms = ROLE_PERMISSIONS[role];
  if (!perms) return [];
  return Object.keys(perms) as ModuleName[];
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrator',
  lab_technician: 'Lab Technician',
  microbiologist: 'Microbiologist / Faculty',
  pathologist: 'Pathologist',
  receptionist: 'Receptionist',
  student: 'Student',
  researcher: 'Researcher',
  inventory_manager: 'Inventory Manager',
  quality_officer: 'Quality Officer',
};
