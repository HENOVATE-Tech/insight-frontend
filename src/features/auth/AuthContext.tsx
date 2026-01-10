import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../../types/domain';
import { authAPI } from '../../services/api';
import { supabase } from '../../lib/supabase';

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (token: string, user: User) => void;
    logout: () => void;
    updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // 1. Initialize from localStorage (Legacy Fallback)
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('auth_token');

        if (token && storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (e) {
                console.error("Failed to parse stored user", e);
            }
        }

        // 2. Check Supabase Session
        const checkSupabaseSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                // If we have a Supabase session but no local user object, 
                // we might need to fetch the profile from our backend
                if (!user) {
                    try {
                        const response = await authAPI.getProfile();
                        setUser(response);
                        localStorage.setItem('user', JSON.stringify(response));
                        localStorage.setItem('auth_token', session.access_token);
                    } catch (err) {
                        console.error("Failed to sync Supabase session with backend profile", err);
                    }
                }
            }
            setIsLoading(false);
        };

        checkSupabaseSession();

        // 3. Listen for Supabase Auth Changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            console.log("Supabase Auth Event:", event);
            if (event === 'SIGNED_IN' && session) {
                localStorage.setItem('auth_token', session.access_token);
                // Profile sync usually happens in the login component, but we handle it here as well
            } else if (event === 'SIGNED_OUT') {
                handleLogoutLogic();
            }
        });

        // 4. Listen for unauthorized events from api.ts
        const handleUnauthorized = () => logout();
        window.addEventListener('auth:unauthorized', handleUnauthorized);

        return () => {
            window.removeEventListener('auth:unauthorized', handleUnauthorized);
            subscription.unsubscribe();
        };
    }, []);

    const login = (token: string, userData: User) => {
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('auth_token', token);
        setUser(userData);
    };

    const handleLogoutLogic = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('auth_token');
        setUser(null);
    };

    const logout = async () => {
        await supabase.auth.signOut();
        authAPI.logout(); // Clears localStorage and hits backend if needed
        handleLogoutLogic();
    };

    const updateUser = (userData: User) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    return (
        <AuthContext.Provider value={{
            user,
            isAuthenticated: !!user,
            isLoading,
            login,
            logout,
            updateUser
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuthContext = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuthContext must be used within an AuthProvider');
    }
    return context;
};
