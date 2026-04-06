export const buildSafeUser = (user) => {
  const source = user.toObject ? user.toObject() : user;

  return {
    id: source._id.toString(),
    email: source.email,
    role: source.role,
    status: source.status,
    schoolId: source.schoolId,
    permissions: source.permissions ?? [],
    profile: source.profile ?? {},
    lastLoginAt: source.lastLoginAt,
    createdAt: source.createdAt,
    updatedAt: source.updatedAt,
  };
};

