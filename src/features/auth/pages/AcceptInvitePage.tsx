import React, { useState } from 'react';
import { authAPI } from '../../../services/api';
import { toast, Toaster } from 'react-hot-toast';
import { Loader, CheckCircle, ShieldCheck } from 'lucide-react';

const AcceptInvitePage: React.FC = () => {
    // Use native URLSearchParams
    const query = new URLSearchParams(window.location.search);
    const emailParam = query.get('email') || '';

    const [formData, setFormData] = useState({
        name: '',
        email: emailParam,
        password: '',
        confirmPassword: ''
    });

    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        setLoading(true);
        try {
            await authAPI.completeInvite({
                email: formData.email,
                name: formData.name,
                password: formData.password
            });

            toast.success("Account activated! Logging you in...");

            // Remove query params to clean URL
            window.history.replaceState({}, '', '/');

            // Reload to trigger App.tsx session check
            setTimeout(() => {
                window.location.reload();
            }, 1500);
        } catch (err: any) {
            toast.error(err.response?.data?.detail || "Registration failed");
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-6 relative overflow-hidden">
            {/* Background Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-emerald-900/10 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-blue-900/10 rounded-full blur-[120px]"></div>
                <div className="absolute top-0 w-full h-px bg-gradient-to-r from-transparent via-slate-800 to-transparent"></div>
                <div className="absolute bottom-0 w-full h-px bg-gradient-to-r from-transparent via-slate-800 to-transparent"></div>
            </div>

            <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-2xl relative z-10 p-8">
                <div className="flex flex-col items-center mb-8">
                    <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center mb-4 border border-emerald-500/20">
                        <ShieldCheck className="text-emerald-500" size={24} />
                    </div>
                    <h1 className="text-2xl font-bold text-white mb-2">Join Henovate Insight</h1>
                    <p className="text-slate-400 text-sm text-center">
                        Create your account to accept the invitation for <br />
                        <span className="text-emerald-400 font-medium">{formData.email}</span>
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Full Name</label>
                        <input
                            type="text"
                            required
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all outline-none"
                            placeholder="John Doe"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Set Password</label>
                        <input
                            type="password"
                            required
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all outline-none"
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={e => setFormData({ ...formData, password: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Confirm Password</label>
                        <input
                            type="password"
                            required
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all outline-none"
                            placeholder="••••••••"
                            value={formData.confirmPassword}
                            onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-lg transition-all shadow-lg shadow-emerald-900/20 flex items-center justify-center gap-2 mt-2"
                    >
                        {loading ? <Loader className="animate-spin" size={20} /> : <span className="flex items-center gap-2">Activate Account <CheckCircle size={18} /></span>}
                    </button>
                </form>

                <div className="mt-6 pt-6 border-t border-slate-800 text-center">
                    <p className="text-xs text-slate-500">
                        By joining, you agree to our Terms of Service and Privacy Policy.
                    </p>
                </div>
            </div>
            <Toaster position="bottom-center" />
        </div>
    );
};

export default AcceptInvitePage;
