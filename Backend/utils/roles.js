export const normalizeRoleName = (role) => {
  if (!role) return "";
  const name = typeof role === "string" ? role : role.name;
  return String(name || "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
};

export const isSuperAdmin = (role) =>
  normalizeRoleName(role) === "super admin" ||
  normalizeRoleName(role) === "superadmin" ||
  (typeof role === "object" && role?.isAdmin === true);
