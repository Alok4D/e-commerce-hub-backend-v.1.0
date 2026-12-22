export const USER_ROLE = {
  user: 'user',
  vendor: 'vendor',
  admin: 'admin',
} as const;

export const USER_STATUS = ['active', 'blocked'] as const;

export const AUTH_PROVIDER = ['local', 'google'] as const;

export const UserSearchableFields = ['name', 'email', 'phone'];
