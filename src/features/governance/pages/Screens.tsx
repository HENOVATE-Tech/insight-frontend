import React from 'react';
import { Dashboard } from '../../../app/Dashboard';

import RolesPermissions from './RolesPermissions';
import AccessLogs from './AccessLogs';
import { SecurityAML } from './SecurityAML';

export { RolesPermissions, AccessLogs, SecurityAML };
export const ExternalAccess = (props: any) => <SecurityAML {...props} />;
