import { useState, useEffect } from "react";
import { getUsers } from "@/api/users";
import { getRoles } from "@/api/roles";
import { handleApiError } from "@/api/client";
import type { User, Role } from "@/types";

export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsersAndRoles = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch both users and roles in parallel
        const [usersData, rolesResponse] = await Promise.all([
          getUsers(),
          getRoles(),
        ]);

        // FR7: Filter users to show only those with required roles:
        // 1 (Entity Administrator), 3 (Client side Stakeholder),
        // 4 (Customer Support Supervisor), 5 (Customer Support Agent),
        // 6 (Quality Control Analyst)
        const requiredRoleIds = [1, 3, 4, 5, 6];
        const filteredUsers = usersData.filter((user) =>
          requiredRoleIds.includes(user.roleId)
        );

        setUsers(filteredUsers);
        setRoles(rolesResponse.data);
      } catch (err) {
        const apiError = handleApiError(err);
        setError(apiError.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUsersAndRoles();
  }, []);

  // Helper function to get role name by ID
  const getRoleName = (roleId: number): string => {
    const role = roles.find((r) => r.id === String(roleId));
    return role?.name || `Role ${roleId}`;
  };

  return { users, roles, loading, error, getRoleName };
}
