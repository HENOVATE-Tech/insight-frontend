import React from 'react';
import { Dashboard } from '../../../app/Dashboard';
import SecurityMonitoring from './SecurityMonitoring';
import AuthEvents from './AuthEvents';
import SuspiciousActivity from './SuspiciousActivity';

export const SecurityStatus = (props: any) => <SecurityMonitoring {...props} />;
export const AmlIndicators = (props: any) => <SuspiciousActivity {...props} />;
export const KeyCredentialStatus = (props: any) => <AuthEvents {...props} />;

export { SecurityMonitoring, AuthEvents, SuspiciousActivity };
