type UserWithRole = {
  role: {
    permissions: { permission: { key: string } }[];
  };
};

export function can(user: UserWithRole | null | undefined, permissionKey: string): boolean {
  if (!user) return false;
  return user.role.permissions.some((rp) => rp.permission.key === permissionKey);
}
