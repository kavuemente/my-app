import { useState, useEffect, useCallback } from 'react';
import authService from '../services/Auth/authService';

/**
 * Hook to check user permissions
 * @returns Object with permission checking methods and current user role
 */
export const usePermissions = () => {
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userPermissions, setUserPermissions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load user role and permissions on hook initialization
  useEffect(() => {
    const loadUserData = async () => {
      try {
        setIsLoading(true);
        const userData = await authService.getCurrentUser();
        
        if (userData) {
          setUserRole(userData.role);
          
          // Load permissions
          if (userData.permissions) {
            setUserPermissions(userData.permissions);
          } else if (userData.role) {
            const permissions = await authService.getUserPermissions(userData.role);
            setUserPermissions(permissions);
          }
        }
      } catch (error) {
        console.error('Failed to load user permissions:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadUserData();
  }, []);

  // Check if user has a specific permission
  const hasPermission = useCallback(
    (permission: string): boolean => {
      return userPermissions.includes(permission);
    },
    [userPermissions]
  );

  // Check if user has any of the specified permissions
  const hasAnyPermission = useCallback(
    (permissions: string[]): boolean => {
      return permissions.some(permission => userPermissions.includes(permission));
    },
    [userPermissions]
  );

  // Check if user has all of the specified permissions
  const hasAllPermissions = useCallback(
    (permissions: string[]): boolean => {
      return permissions.every(permission => userPermissions.includes(permission));
    },
    [userPermissions]
  );

  // Check if user is an admin
  const isAdmin = useCallback((): boolean => {
    return userRole === 'role_admin';
  }, [userRole]);

  // Check if user is a staff member
  const isStaff = useCallback((): boolean => {
    return userRole === 'role_staff';
  }, [userRole]);

  return {
    userRole,
    userPermissions,
    isLoading,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    isAdmin,
    isStaff,
  };
};

export default usePermissions;
