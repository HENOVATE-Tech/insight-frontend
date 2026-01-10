import { useAuth } from '../features/auth/useAuth';
import { Permission, getPermissionsForRole } from './roles';

export function usePermission(requiredPermission: Permission) {
    const { user } = useAuth();

    if (!user) return false;

    const userPermissions = getPermissionsForRole(user.role);
    return userPermissions.includes(requiredPermission);
}

export function useRole(requiredRole: string) {
    const { user } = useAuth();
    if (!user) return false;
    return user.role === requiredRole;
}
