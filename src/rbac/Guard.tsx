import React, { ReactNode } from 'react';
import { Permission } from './roles';
import { usePermission } from './usePermission';

interface GuardProps {
    permission: Permission;
    children: ReactNode;
    fallback?: ReactNode;
}

export const Guard: React.FC<GuardProps> = ({ permission, children, fallback = null }) => {
    const hasPermission = usePermission(permission);

    if (hasPermission) {
        return <>{children}</>;
    }

    return <>{fallback}</>;
};
