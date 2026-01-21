export const PERMISSIONS_LIST = [
  {
    key: 'finances.view',
    title: 'View Finances list',
  },
] as const;

export const PERMISSIONS = PERMISSIONS_LIST;

export type T_PermissionKey = (typeof PERMISSIONS_LIST)[number]['key'];
