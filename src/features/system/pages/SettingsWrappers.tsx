import React from 'react';
import { SystemConfig } from './SystemConfig';

export const TenantSettings = (props: any) => <SystemConfig {...props} initialSection="tenant" />;
export const ModuleAccessSettings = (props: any) => <SystemConfig {...props} initialSection="users" />;
export const PricingSettings = (props: any) => <SystemConfig {...props} initialSection="tenant" />;
export const GlobalConfigSettings = (props: any) => <SystemConfig {...props} initialSection="system" />;
export const FeatureToggleSettings = (props: any) => <SystemConfig {...props} initialSection="system" />;
