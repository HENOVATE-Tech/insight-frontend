import React, { useState, useEffect } from 'react';
import {
    Sparkles,
    Activity,
    AlertTriangle
} from 'lucide-react';
import { dashboardAPI } from '../../../services/api';
import { toast } from 'sonner';

export const PredictiveIntelligence: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<any>(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const result = await dashboardAPI.getPredictiveInsights();
                setData(result);
            } catch (e) {
                console.error(e);
                toast.error("Failed to fetch predictive insights");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <Activity className="w-12 h-12 text-emerald-500 animate-spin" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Synthesizing Future Vectors...</p>
                </div>
            </div>
        );
    }

    const { stats, horizon, upcoming_vectors } = data || {
        stats: [],
        horizon: { status: 'N/A', confidence: 0, chart_data: [] },
        upcoming_vectors: []
    };

    return (
        <div className="h-full flex flex-col gap-6 p-1 overflow-y-auto">
            <div className="flex items-center justify-end mb-4">
                <button className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-lg text-sm font-medium shadow-sm hover:text-emerald-600 transition-colors">
                    Export Report
                </button>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat: any, i: number) => (
                    <div key={i} className="theme-card p-4 rounded-xl border shadow-sm relative overflow-hidden group hover:border-emerald-500/30 transition-colors">
                        <div className="absolute top-0 right-0 w-16 h-16 rounded-bl-full -mr-2 -mt-2 transition-transform group-hover:scale-110 bg-emerald-50 dark:bg-emerald-900/10"></div>
                        <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider relative">{stat.label}</p>
                        <div className="flex items-end justify-between mt-2 relative">
                            <h3 className="text-2xl font-black font-mono text-slate-900 dark:text-white">{stat.value}</h3>
                            <span className={`text-xs font-bold flex items-center ${stat.trend === 'up' ? 'text-emerald-500' : stat.trend === 'down' ? 'text-red-500' : 'text-slate-400'}`}>
                                {stat.trend === 'up' ? '↑' : stat.trend === 'down' ? '↓' : '•'} {stat.change}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex flex-col gap-6">
                <div className="w-full h-64 theme-card rounded-xl p-6 relative overflow-hidden text-white shadow-2xl">
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/50 to-slate-900/50"></div>
                    <div className="relative z-10 flex justify-between items-start">
                        <div>
                            <h3 className="text-emerald-400 font-bold tracking-widest uppercase text-xs mb-1">Threat Horizon</h3>
                            <h2 className="text-3xl font-bold">{horizon.status}</h2>
                        </div>
                        <div className="text-right">
                            <p className="text-5xl font-black text-emerald-500">{horizon.confidence}%</p>
                            <p className="text-sm text-emerald-300">Confidence</p>
                        </div>
                    </div>
                    <div className="mt-8 h-32 flex items-end gap-1 opacity-80">
                        {horizon.chart_data.map((h: number, i: number) => (
                            <div key={i} className="flex-1 bg-emerald-500/50 hover:bg-emerald-400 transition-colors rounded-t-sm" style={{ height: `${h}%` }}></div>
                        ))}
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {upcoming_vectors.map((vector: any) => (
                        <div key={vector.id} className="theme-card p-6 rounded-xl border shadow-sm hover:translate-y-1 transition-transform cursor-pointer">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
                                    {vector.confidence > 80 ? (
                                        <AlertTriangle className="w-5 h-5 text-rose-500" />
                                    ) : (
                                        <Sparkles className="w-5 h-5 text-slate-600" />
                                    )}
                                </div>
                                <span className={`px-2 py-1 text-xs font-bold rounded ${vector.confidence > 80 ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-600'}`}>
                                    {vector.confidence}% Prob.
                                </span>
                            </div>
                            <h4 className="font-bold text-slate-900 dark:text-white mb-2">{vector.name}</h4>
                            <p className="text-xs text-slate-500 mb-4">{vector.desc}</p>
                            <div className="w-full bg-slate-100 rounded-full h-1.5">
                                <div className={`h-full rounded-full ${vector.confidence > 80 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${vector.confidence}%` }}></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default PredictiveIntelligence;
