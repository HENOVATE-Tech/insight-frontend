import React, { useState, useEffect } from 'react';
import {
   ArrowRight, Shield, Activity, Lock, Globe, Check, PlayCircle, Server, Database, FileText, CheckCircle2,
   LayoutDashboard, Users, Brain, Building2, Zap, BarChart3, PieChart, Coins, Truck,
   ShoppingBag, Stethoscope, ChevronDown, Menu, X, ArrowUpRight, Cpu, Network, Search,
   Layers, Eye, Terminal, Workflow, Cloud, Settings, Headphones, Code2, HeartHandshake, Map, Sparkles,
   Microscope, LineChart, Binary, Filter, Globe2, Boxes, ChevronRight, Upload, ShieldCheck, CheckSquare,
   TrendingUp, AlertTriangle
} from 'lucide-react';
import { Dashboard, DashboardType } from '../../../app/Dashboard';
import { ContentPageType } from '../../../app/ContentPage';

import { PricingPlan } from '../../../types/domain';

interface LandingPageProps {
   onLogin: (type?: DashboardType) => void;
   onSignUp: (plan?: PricingPlan) => void;
   onContentPage: (page: ContentPageType) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onLogin, onSignUp, onContentPage }) => {
   const [showDemo, setShowDemo] = useState(false);
   const [demoType, setDemoType] = useState<DashboardType>('overview');
   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
   const [scrolled, setScrolled] = useState(false);
   const [activeStackLayer, setActiveStackLayer] = useState(0);
   const [currentSlide, setCurrentSlide] = useState(0);
   const [selectedScenario, setSelectedScenario] = useState<{ title: string, desc: string, detail: string, icon: React.ReactNode, type: DashboardType } | null>(null);

   const scenarios = [
      {
         title: 'Treasury & Cross-Border',
         desc: 'Unified view of multi-currency liquidity and FX exposure.',
         icon: <Coins />,
         type: 'intelligence' as DashboardType,
         detail: "Reconciling $200M in daily cross-border flows. Insight's deterministic engine matched SWIFT MT940 statements against internal ledgers with 100% precision, identifying $50k in hidden FX spread leakage."
      },
      {
         title: 'Supply Chain Finance',
         desc: 'Automate invoice factoring and payables reconciliation.',
         icon: <Truck />,
         type: 'detection' as DashboardType,
         detail: "Recovering $1.2M in duplicate payments. The system correlated POs, GRNs, and Invoices across SAP and Oracle, instantly flagging 45 duplicate supplier invoices that bypassed standard ERP controls."
      },
      {
         title: 'Revenue Assurance',
         desc: 'Audit-proof reconciliation for high-volume toll and tax collection.',
         icon: <Building2 />,
         type: 'ingestion' as DashboardType,
         detail: "Securing public funds. For a state toll concession, Insight ingested 15M vehicle passage events vs. bank deposits, detecting a 4% revenue gap caused by 'offline' POS terminals."
      }
   ];

   useEffect(() => {
      const timer = setInterval(() => {
         setCurrentSlide(prev => (prev + 1) % 7);
      }, 10000);
      return () => clearInterval(timer);
   }, []);

   useEffect(() => {
      const handleScroll = () => setScrolled(window.scrollY > 20);
      window.addEventListener('scroll', handleScroll);
      return () => window.removeEventListener('scroll', handleScroll);
   }, []);

   const scrollToSection = (id: string) => {
      const element = document.getElementById(id);
      if (element) {
         element.scrollIntoView({ behavior: "smooth" });
         setMobileMenuOpen(false);
      }
   };

   const openDemo = (type: DashboardType = 'overview') => {
      setDemoType(type);
      setShowDemo(true);
      setTimeout(() => {
         document.getElementById('demo-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
   };

   // Advanced 3D Stack Data
   const stackLayers = [
      {
         title: "Phase 01: Forensic Ingestion",
         desc: "Secure, high-bandwidth gateways capable of ingesting millions of structured and unstructured telemetry points.",
         icon: <Database />,
         color: "bg-emerald-600",
         content: "Protocol-agnostic adapters performing real-time data sanitization and deterministic schema mapping."
      },
      {
         title: "Phase 02: Neural Baselines",
         desc: "Statistical neural engines that build dynamic behavioral profiles for every entity within your ecosystem.",
         icon: <Brain />,
         color: "bg-emerald-500",
         content: "Automated peer-group grouping and multi-vector baseline generation to identify the 'normal' state."
      },
      {
         title: "Phase 03: Cognitive Detection",
         desc: "The final intelligence layer that surfaces high-fidelity anomalies and correlates them into forensic events.",
         icon: <Shield />,
         color: "bg-slate-900",
         content: "Neural risk scoring and automated event reconstruction, reducing false positives by 85%."
      }
   ];

   return (
      <div className="min-h-screen bg-white font-sans text-slate-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden relative">
         {/* 24/7 MOVING BACKGROUND LAYERS */}
         <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
            {/* Matrix Data Rain (Dynamic Matrix Background) */}
            <div className={`absolute inset-x-0 top-0 h-full transition-colors duration-1000 opacity-[0.08] pointer-events-none flex justify-around overflow-hidden ${[0, 1, 3, 4, 6].includes(currentSlide) ? 'text-emerald-600' : 'text-orange-500'
               }`}>
               {[...Array(40)].map((_, i) => (
                  <div key={i} className="flex flex-col gap-2 animate-matrix-rain" style={{ animationDuration: `${5 + Math.random() * 15}s`, animationDelay: `${Math.random() * 10}s` }}>
                     {[...Array(50)].map((_, j) => {
                        const tokens = ['0', '1', 'X', 'F', 'A', '7', '8', 'Δ', 'Σ', 'Ω', '0x', '101', '>>'];
                        const token = tokens[Math.floor(Math.random() * tokens.length)];
                        return (
                           <span key={j} className="font-mono text-[10px] block leading-none font-black opacity-80">
                              {token}
                           </span>
                        );
                     })}
                  </div>
               ))}
            </div>

            {/* Moving Grid */}
            <div className={`absolute inset-0 opacity-[0.03] bg-[size:50px_50px] bg-[linear-gradient(to_right,#000_1px,transparent_1px),linear-gradient(to_bottom,#000_1px,transparent_1px)] animate-grid-flow transition-colors duration-1000 ${[0, 1, 3, 4, 6].includes(currentSlide) ? 'bg-emerald-500/5' : 'bg-orange-500/5'
               }`}></div>

            {/* PROCESSING OVERLAYS: Technical Telemetry */}
            <div className="absolute inset-0 z-10 opacity-10 pointer-events-none select-none font-mono text-[9px] text-emerald-600 p-10 overflow-hidden">
               <div className="absolute top-24 left-10 space-y-1">
                  <div>SYS_STATUS: LEDGER_ACTIVE</div>
                  <div>NEURAL_SYNC: 99.999%</div>
                  <div>RECON_RATE: 1M/SEC</div>
               </div>
               <div className="absolute bottom-24 right-10 text-right space-y-1">
                  <div>REGION: MULTI_CLOUD</div>
                  <div>AUDIT_MODE: ENFORCED</div>
                  <div>DIMENSION: FIN_COMPLIANT</div>
               </div>
            </div>

            {/* Subtle Scanning Beam */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-500/10 to-transparent h-2 w-full animate-scan"></div>

            {/* HORIZONTAL DATA PROCESSING STREAMS */}
            <div className="absolute inset-0 pointer-events-none opacity-20 overflow-hidden">
               {[...Array(5)].map((_, i) => (
                  <div
                     key={i}
                     className={`absolute h-[1px] w-full animate-data-scroll-x whitespace-nowrap font-mono text-[8px] flex items-center gap-10 ${currentSlide % 2 === 0 ? 'text-emerald-500/30' : 'text-orange-500/30'
                        }`}
                     style={{
                        top: `${20 + i * 15}%`,
                        animationDuration: `${10 + Math.random() * 20}s`,
                        animationDelay: `-${Math.random() * 10}s`
                     }}
                  >
                     {[...Array(10)].map((_, j) => (
                        <span key={j}>
                           {`TX_ID_${i}${j} :: LEDGER_HASH_${Math.random().toString(16).substring(2, 8).toUpperCase()} :: RECON_MATCH`}
                        </span>
                     ))}
                  </div>
               ))}
            </div>
         </div>

         {/* TECHNICAL NAVBAR */}
         <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white/80 backdrop-blur-xl border-b border-slate-200 py-3 shadow-sm' : 'bg-transparent py-6'}`}>
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
               <div className="flex justify-between items-center">
                  <div className="flex items-center gap-10">
                     <div className="flex items-center gap-4 cursor-pointer group" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                        <div className="w-12 h-12 flex items-center justify-center group-hover:scale-105 transition-all">
                           <img src="/assets/logos/logo-blue.png" alt="INSIGHT" className="w-full h-full object-contain" />
                        </div>
                        <div className="flex flex-col">
                           <span className="text-2xl font-black tracking-tighter text-slate-900 leading-[0.8]">INSIGHT</span>
                           <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest mt-1">by Henovate</span>
                        </div>
                     </div>
                     <div className="hidden lg:flex items-center gap-4">
                        <button onClick={() => scrollToSection('problem')} className="px-2 py-1 text-[11px] font-bold text-slate-500 hover:text-emerald-600 transition-all uppercase tracking-tighter">Problem</button>
                        <button onClick={() => scrollToSection('solution')} className="px-2 py-1 text-[11px] font-bold text-slate-500 hover:text-emerald-600 transition-all uppercase tracking-tighter">Solution</button>
                        <button onClick={() => scrollToSection('capabilities')} className="px-2 py-1 text-[11px] font-bold text-slate-500 hover:text-emerald-600 transition-all uppercase tracking-tighter">Features</button>
                        <button onClick={() => scrollToSection('use-cases')} className="px-2 py-1 text-[11px] font-bold text-slate-500 hover:text-emerald-600 transition-all uppercase tracking-tighter">Scenarios</button>
                        <button onClick={() => scrollToSection('architecture')} className="px-2 py-1 text-[11px] font-bold text-slate-500 hover:text-emerald-600 transition-all uppercase tracking-tighter">Logic</button>
                        <button onClick={() => scrollToSection('security')} className="px-2 py-1 text-[11px] font-bold text-slate-500 hover:text-emerald-600 transition-all uppercase tracking-tighter">Security</button>
                        <button onClick={() => scrollToSection('why-us')} className="px-2 py-1 text-[11px] font-bold text-slate-500 hover:text-emerald-600 transition-all uppercase tracking-tighter">Advantage</button>
                        <button onClick={() => scrollToSection('ecosystem')} className="px-2 py-1 text-[11px] font-bold text-slate-500 hover:text-emerald-600 transition-all uppercase tracking-tighter">Network</button>
                        <button onClick={() => scrollToSection('pricing')} className="px-2 py-1 text-[11px] font-bold text-slate-500 hover:text-emerald-600 transition-all uppercase tracking-tighter">Pricing</button>
                     </div>
                  </div>
                  <div className="flex items-center gap-4">
                     <button onClick={() => onLogin()} className="px-5 py-2 text-sm font-bold text-slate-600 hover:text-emerald-600">Sign In</button>
                     <button onClick={() => onSignUp()} className="px-6 py-2.5 bg-slate-900 text-white text-sm font-bold rounded-full hover:bg-emerald-600 transition-all shadow-xl shadow-slate-200">Request Access</button>
                  </div>
               </div>
            </div>
         </nav>

         {/* HERO SECTION SLIDESHOW */}
         <section className="relative pt-24 pb-32 min-h-[800px] flex items-center overflow-hidden">
            <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-20 w-full min-h-[550px] flex items-center">

               {/* SLIDE 0: LANDING (INSIGHT OVERVIEW) */}
               <div className={`w-full flex flex-col lg:flex-row items-center justify-between gap-16 lg:gap-24 transition-all duration-1000 absolute inset-0 mx-auto px-6 lg:px-8 ${currentSlide === 0 ? 'opacity-100 translate-x-0 pointer-events-auto scale-100' : 'opacity-0 -translate-x-40 pointer-events-none scale-95'}`}>
                  <div className="text-left lg:w-3/5">
                     <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-slate-900 shadow-2xl shadow-emerald-900/20 text-emerald-400 text-[10px] font-mono font-bold uppercase tracking-[0.5em] mb-10 border border-emerald-500/30">
                        <Sparkles size={12} className="animate-pulse" />
                        Universal Intelligence Layer
                     </div>
                     <h1 className="text-7xl lg:text-[90px] font-black tracking-[-0.06em] text-slate-900 mb-8 leading-[0.9] uppercase">
                        INSIGHT <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-400">Financial Intelligence Platform</span>
                     </h1>
                     <p className="text-xl text-slate-500 font-medium max-w-xl leading-relaxed mb-10">
                        Deterministic reconciliation, settlement integrity, and decision intelligence for regulated financial environments.
                     </p>
                     <div className="flex flex-wrap gap-4">
                        <button onClick={() => scrollToSection('solution')} className="px-10 py-5 bg-slate-950 text-white text-xs font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-emerald-600 transition-all shadow-2xl flex items-center gap-3">
                           <Activity size={16} />
                           Start Reconciliation
                        </button>
                        <button onClick={() => scrollToSection('architecture')} className="px-10 py-5 bg-white border-2 border-slate-100 text-slate-900 text-xs font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-slate-50 transition-all shadow-lg flex items-center gap-3">
                           View Architecture
                        </button>
                     </div>
                  </div>
                  <div className="lg:w-2/5 flex items-center justify-center relative">
                     <div className="w-full h-[350px] perspective-2000 flex items-center justify-center">
                        <div className="relative w-48 h-48 transform-style-3d animate-cube-float">
                           {/* BOLD 5D HYPER-CUBE FOR INSIGHT CORE */}
                           <div className="absolute inset-0 transform-style-3d animate-hyper-rotate" style={{ animationDuration: '40s' }}>
                              {[0, 90, 180, 270, 'X90', 'X-90'].map((rot, i) => (
                                 <div key={i} className="absolute inset-0 border-[2px] border-emerald-500/80 bg-emerald-500/10 shadow-[0_0_20px_rgba(16,185,129,0.3)]" style={{ transform: typeof rot === 'number' ? `rotateY(${rot}deg) translateZ(96px)` : `rotateX(${rot.slice(1)}deg) translateZ(96px)` }}></div>
                              ))}
                           </div>
                           {/* THE INSIGHT LOGO AS THE CORE */}
                           <div className="absolute inset-0 m-auto w-32 h-32 flex items-center justify-center animate-pulse">
                              <div className="absolute inset-0 bg-emerald-500/40 blur-[80px] rounded-full"></div>
                              <img src="/assets/logos/logo-blue.png" alt="INSIGHT" className="w-24 h-24 object-contain drop-shadow-[0_0_30px_rgba(16,185,129,1)]" />
                              <div className="absolute -inset-6 border-[4px] border-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.6)] rounded-full animate-spin-slow opacity-80"></div>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>

               {/* SLIDE 1: INGESTION (API & UPLOAD GATEWAY) */}
               <div className={`w-full flex flex-col lg:flex-row items-center justify-between gap-16 lg:gap-24 transition-all duration-1000 absolute inset-0 mx-auto px-6 lg:px-8 ${currentSlide === 1 ? 'opacity-100 translate-x-0 pointer-events-auto scale-100' : 'opacity-0 translate-x-40 pointer-events-none scale-95'}`}>
                  <div className="text-left lg:w-1/2">
                     <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-emerald-950 text-emerald-400 text-[10px] font-mono font-bold uppercase tracking-[0.4em] mb-6 border border-emerald-500/20 shadow-lg">
                        <Upload size={12} className="animate-pulse" />
                        PHASE 01: INGESTION
                     </div>
                     <h1 className="text-6xl lg:text-8xl font-black tracking-[-0.04em] text-slate-900 mb-6 leading-[0.85] uppercase">
                        Universal <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-emerald-400">Ledger</span>
                     </h1>
                     <p className="text-base text-slate-500 font-medium max-w-sm leading-relaxed mb-8">
                        Direct API integration with SWIFT, NIBSS, and 50+ Payment Gateways. Ingest millions of financial events with zero data loss.
                     </p>
                     <button onClick={() => openDemo()} className="px-8 py-4 bg-emerald-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 flex items-center gap-3">
                        <Search size={14} />
                        <span>Explore Connectors</span>
                     </button>
                  </div>
                  <div className="lg:w-1/2 flex items-center justify-center relative scale-90 lg:scale-100">
                     <div className="w-full h-[350px] perspective-2000 flex items-center justify-center">
                        <div className="relative w-40 h-40 transform-style-3d animate-cube-float">
                           {/* BOLD 5D HYPER-CUBE (OUTER) */}
                           <div className="absolute inset-0 transform-style-3d animate-hyper-rotate" style={{ animationDuration: '50s' }}>
                              {[0, 90, 180, 270, 'X90', 'X-90'].map((rot, i) => (
                                 <div key={i} className="absolute inset-0 border-[2px] border-emerald-500/60 bg-emerald-500/5 shadow-[0_0_10px_rgba(16,185,129,0.2)]" style={{ transform: typeof rot === 'number' ? `rotateY(${rot}deg) translateZ(80px)` : `rotateX(${rot.slice(1)}deg) translateZ(80px)` }}></div>
                              ))}
                              {/* INNER HYPER-CUBE FRAME */}
                              {[0, 90, 180, 270, 'X90', 'X-90'].map((rot, i) => (
                                 <div key={`inner-${i}`} className="absolute inset-10 border border-emerald-500/30" style={{ transform: typeof rot === 'number' ? `rotateY(${rot}deg) translateZ(40px)` : `rotateX(${rot.slice(1)}deg) translateZ(40px)` }}></div>
                              ))}
                           </div>
                           {/* BOLDER INNER OBJECT: EMERALD CONE (INGESTION) */}
                           <div className="absolute inset-0 m-auto w-24 h-24 transform-style-3d animate-spin-slow flex items-center justify-center" style={{ animationDirection: 'reverse', animationDuration: '3s' }}>
                              <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_20px_rgba(16,185,129,1)]">
                                 <polygon points="50,15 85,85 15,85" fill="#10b981" fillOpacity="0.8" stroke="#10b981" strokeWidth="6" />
                                 <ellipse cx="50" cy="85" rx="35" ry="8" fill="#10b981" fillOpacity="1" stroke="#10b981" strokeWidth="4" />
                              </svg>
                              <div className="absolute inset-0 m-auto w-12 h-12 bg-emerald-400 blur-[40px] animate-pulse"></div>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>

               {/* SLIDE 2: CLEANSE (REALTIME SANITIZATION) */}
               <div className={`w-full flex flex-col lg:flex-row items-center justify-between gap-16 lg:gap-24 transition-all duration-1000 absolute inset-0 mx-auto px-6 lg:px-8 ${currentSlide === 2 ? 'opacity-100 translate-x-0 pointer-events-auto scale-100' : 'opacity-0 -translate-x-40 pointer-events-none scale-95'}`}>
                  <div className="lg:w-1/2 flex items-center justify-center relative order-2 lg:order-1">
                     <div className="w-full h-[350px] flex items-center justify-center relative perspective-2000">
                        <div className="w-48 h-48 relative flex items-center justify-center animate-cube-float transform-style-3d">
                           {/* BOLD 5D HYPER-CUBE (OUTER) */}
                           <div className="absolute inset-0 transform-style-3d animate-hyper-rotate" style={{ animationDuration: '50s' }}>
                              {[0, 90, 180, 270, 'X90', 'X-90'].map((rot, i) => (
                                 <div key={i} className="absolute inset-0 border-[2px] border-orange-500/70 bg-orange-500/5 shadow-[0_0_10px_rgba(249,115,22,0.2)]" style={{ transform: typeof rot === 'number' ? `rotateY(${rot}deg) translateZ(96px)` : `rotateX(${rot.slice(1)}deg) translateZ(96px)` }}></div>
                              ))}
                              {[0, 90, 180, 270, 'X90', 'X-90'].map((rot, i) => (
                                 <div key={`inner-${i}`} className="absolute inset-10 border border-orange-500/40" style={{ transform: typeof rot === 'number' ? `rotateY(${rot}deg) translateZ(48px)` : `rotateX(${rot.slice(1)}deg) translateZ(48px)` }}></div>
                              ))}
                           </div>

                           {/* BOLDER INNER OBJECT: AMBER HEXAGON (CLEANSE) */}
                           <div className="absolute inset-0 m-auto w-32 h-32 transform-style-3d animate-bounce flex items-center justify-center" style={{ animationDuration: '4s' }}>
                              <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_30px_rgba(249,115,22,1)] filter">
                                 <polygon points="50,10 90,30 90,70 50,90 10,70 10,30" fill="#f97316" fillOpacity="0.8" stroke="#f97316" strokeWidth="6" />
                              </svg>
                              <Sparkles size={24} className="text-orange-100 absolute inset-0 m-auto animate-pulse" />
                           </div>

                           {[...Array(6)].map((_, i) => (
                              <div key={i} className="absolute w-1.5 h-1.5 bg-orange-500 rounded-full animate-ping" style={{ transform: `rotate(${i * 60}deg) translateY(-130px)`, animationDelay: `${i * 0.2}s` }}></div>
                           ))}
                        </div>
                     </div>
                  </div>
                  <div className="text-left lg:w-1/2 order-1 lg:order-2">
                     <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-orange-950 text-orange-400 text-[10px] font-mono font-bold uppercase tracking-[0.4em] mb-10 border border-orange-500/20 shadow-lg">
                        <Sparkles size={12} className="animate-pulse" />
                        PHASE 02: CLEANSE
                     </div>
                     <h1 className="text-6xl lg:text-8xl font-black tracking-[-0.04em] text-slate-900 mb-6 leading-[0.85] uppercase">
                        Schema <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-orange-400">Enforcement</span>
                     </h1>
                     <p className="text-base text-slate-500 font-medium max-w-sm leading-relaxed mb-8">
                        Automatically normalize messy bank statement narratives and fix date formats in real-time to ensure 100% matching precision.
                     </p>
                     <button onClick={() => openDemo()} className="px-8 py-4 bg-emerald-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 flex items-center gap-3">
                        <Check size={14} />
                        <span>Verify Data Quality</span>
                     </button>
                  </div>
               </div>

               {/* SLIDE 3: NEURAL (TEMPORAL BASELINING) */}
               <div className={`w-full flex flex-col lg:flex-row items-center justify-between gap-16 lg:gap-24 transition-all duration-1000 absolute inset-0 mx-auto px-6 lg:px-8 ${currentSlide === 3 ? 'opacity-100 translate-x-0 pointer-events-auto scale-100' : 'opacity-0 translate-y-40 pointer-events-none scale-95'}`}>
                  <div className="lg:w-1/2 flex items-center justify-center relative">
                     <div className="w-full h-[350px] flex items-center justify-center relative perspective-2000">
                        <div className="w-48 h-48 relative flex items-center justify-center animate-cube-float transform-style-3d">
                           {/* BOLD 5D HYPER-CUBE (OUTER) */}
                           <div className="absolute inset-0 transform-style-3d animate-hyper-rotate" style={{ animationDuration: '50s' }}>
                              {[0, 90, 180, 270, 'X90', 'X-90'].map((rot, i) => (
                                 <div key={i} className="absolute inset-0 border-[2px] border-emerald-500/60 shadow-[0_0_10px_rgba(16,185,129,0.3)]" style={{ transform: typeof rot === 'number' ? `rotateY(${rot}deg) translateZ(96px)` : `rotateX(${rot.slice(1)}deg) translateZ(96px)` }}></div>
                              ))}
                              {[0, 90, 180, 270, 'X90', 'X-90'].map((rot, i) => (
                                 <div key={`inner-${i}`} className="absolute inset-10 border border-emerald-500/30" style={{ transform: typeof rot === 'number' ? `rotateY(${rot}deg) translateZ(48px)` : `rotateX(${rot.slice(1)}deg) translateZ(48px)` }}></div>
                              ))}
                           </div>
                           {/* BOLDER INNER OBJECT: EMERALD BRAIN (NEURAL) */}
                           <div className="relative w-36 h-36 flex items-center justify-center animate-pulse">
                              <div className="absolute inset-0 bg-emerald-500/40 rounded-full blur-[60px]"></div>
                              <Brain size={80} className="text-emerald-400 drop-shadow-[0_0_30px_rgba(16,185,129,1)] animate-bounce" style={{ animationDuration: '3s' }} />
                              <div className="absolute inset-0 flex items-center justify-center">
                                 <div className="w-24 h-24 border-[2px] border-emerald-400 shadow-[0_0_15px_#10b981] rounded-full animate-ping"></div>
                              </div>
                           </div>
                        </div>
                        {[...Array(10)].map((_, i) => (
                           <div key={i} className="absolute font-mono text-[7px] text-emerald-400/50 font-bold uppercase" style={{ transform: `rotate(${i * 36}deg) translateY(-130px)` }}>
                              SYNP_V7::{Math.floor(Math.random() * 99)}
                           </div>
                        ))}
                     </div>
                  </div>
                  <div className="text-left lg:w-1/2">
                     <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-emerald-950 text-emerald-400 text-[10px] font-mono font-bold uppercase tracking-[0.4em] mb-10 border border-emerald-500/20 shadow-lg">
                        <Brain size={12} className="animate-bounce" />
                        PHASE 03: NEURAL
                     </div>
                     <h1 className="text-6xl lg:text-8xl font-black tracking-[-0.04em] text-slate-900 mb-6 leading-[0.85] uppercase">
                        Predictive <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-emerald-400">Context</span>
                     </h1>
                     <p className="text-base text-slate-500 font-medium max-w-sm leading-relaxed mb-8">
                        Using AI to understand transaction context. Insight learns that "AMZN MKTPLC" is the same vendor as "AMAZON PAYMENTS" automatically.
                     </p>
                     <button onClick={() => openDemo()} className="px-8 py-4 bg-emerald-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 flex items-center gap-3">
                        <Zap size={14} />
                        <span>Sync Brain</span>
                     </button>
                  </div>
               </div>

               {/* SLIDE 4: SIMULATIONS */}
               <div className={`w-full flex flex-col lg:flex-row items-center justify-between gap-16 lg:gap-24 transition-all duration-1000 absolute inset-0 mx-auto px-6 lg:px-8 ${currentSlide === 4 ? 'opacity-100 translate-x-0 pointer-events-auto scale-100' : 'opacity-0 translate-x-40 pointer-events-none scale-95'}`}>
                  <div className="lg:w-1/2 flex items-center justify-center relative order-2 lg:order-1 scale-90 lg:scale-100">
                     <div className="w-full h-[350px] perspective-2000 flex items-center justify-center">
                        <div className="relative w-40 h-40 transform-style-3d animate-cube-float">
                           {/* BOLD 5D HYPER-CUBE (OUTER) */}
                           <div className="absolute inset-0 transform-style-3d animate-hyper-rotate" style={{ animationDuration: '50s' }}>
                              {[0, 90, 180, 270, 'X90', 'X-90'].map((rot, i) => (
                                 <div key={i} className="absolute inset-0 border-[2px] border-emerald-500/60 shadow-[0_0_10px_rgba(16,185,129,0.3)]" style={{ transform: typeof rot === 'number' ? `rotateY(${rot}deg) translateZ(80px)` : `rotateX(${rot.slice(1)}deg) translateZ(80px)` }}></div>
                              ))}
                              {[0, 90, 180, 270, 'X90', 'X-90'].map((rot, i) => (
                                 <div key={`hyper-${i}`} className="absolute inset-8 border border-emerald-500/20" style={{ transform: typeof rot === 'number' ? `rotateY(${rot}deg) translateZ(40px)` : `rotateX(${rot.slice(1)}deg) translateZ(40px)` }}></div>
                              ))}
                           </div>
                           {/* BOLDER INNER OBJECT: EMERALD PENTAGON (SIMULATIONS) */}
                           <div className="absolute inset-0 m-auto w-24 h-24 transform-style-3d animate-spin-slow flex items-center justify-center" style={{ animationDuration: '5s' }}>
                              <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_30px_rgba(16,185,129,1)]">
                                 <polygon points="50,15 85,40 75,80 25,80 15,40" fill="#10b981" fillOpacity="0.8" stroke="#10b981" strokeWidth="6" />
                              </svg>
                              <Activity size={18} className="text-emerald-100 absolute inset-0 m-auto animate-pulse" />
                           </div>
                        </div>
                     </div>
                  </div>
                  <div className="text-left lg:w-1/2 order-1 lg:order-2">
                     <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-emerald-950 text-emerald-400 text-[10px] font-mono font-bold uppercase tracking-[0.4em] mb-10 border border-emerald-500/20 shadow-lg">
                        <PlayCircle size={12} className="animate-spin" style={{ animationDuration: '3s' }} />
                        PHASE 04: SIMULATIONS
                     </div>
                     <h1 className="text-6xl lg:text-8xl font-black tracking-[-0.04em] text-slate-900 mb-6 leading-[0.85] uppercase">
                        Shadow <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-emerald-400">Replay</span>
                     </h1>
                     <p className="text-base text-slate-500 font-medium max-w-sm leading-relaxed mb-8">
                        Backtest new fee structures or reconciliation rules against 5 years of historical financial data in seconds.
                     </p>
                     <button onClick={() => openDemo()} className="px-8 py-4 bg-emerald-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 flex items-center gap-3">
                        <PlayCircle size={14} />
                        <span>Run Simulation</span>
                     </button>
                  </div>
               </div>

               {/* SLIDE 5: ANALYSIS (ANOMALY & RISK LOGIC) */}
               <div className={`w-full flex flex-col lg:flex-row items-center justify-between gap-16 lg:gap-24 transition-all duration-1000 absolute inset-0 mx-auto px-6 lg:px-8 ${currentSlide === 5 ? 'opacity-100 translate-x-0 pointer-events-auto scale-100' : 'opacity-0 translate-y-40 pointer-events-none scale-95'}`}>
                  <div className="text-left lg:w-1/2">
                     <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-orange-950 text-orange-400 text-[10px] font-mono font-bold uppercase tracking-[0.4em] mb-10 border border-orange-500/20 shadow-lg">
                        <AlertTriangle size={12} className="animate-pulse" />
                        PHASE 05: ANALYSIS
                     </div>
                     <h1 className="text-6xl lg:text-8xl font-black tracking-[-0.04em] text-slate-900 mb-6 leading-[0.85] uppercase">
                        Fraud <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-orange-400">Vectoring</span>
                     </h1>
                     <p className="text-base text-slate-500 font-medium max-w-sm leading-relaxed mb-8">
                        Detect structured fraud patterns like layering, structuring, and round-tripping that rule-based systems miss.
                     </p>
                     <button onClick={() => openDemo()} className="px-8 py-4 bg-orange-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 flex items-center gap-3">
                        <Shield size={14} />
                        <span>Analyze Risks</span>
                     </button>
                  </div>
                  <div className="lg:w-1/2 flex items-center justify-center relative">
                     <div className="w-full h-[350px] flex items-center justify-center relative perspective-2000">
                        <div className="w-48 h-48 relative flex items-center justify-center animate-cube-float transform-style-3d">
                           {/* BOLD 5D HYPER-CUBE (OUTER) */}
                           <div className="absolute inset-0 transform-style-3d animate-hyper-rotate" style={{ animationDuration: '50s' }}>
                              {[0, 90, 180, 270, 'X90', 'X-90'].map((rot, i) => (
                                 <div key={i} className="absolute inset-0 border-[2px] border-orange-500/60 shadow-[0_0_20px_rgba(249,115,22,0.3)]" style={{ transform: typeof rot === 'number' ? `rotateY(${rot}deg) translateZ(96px)` : `rotateX(${rot.slice(1)}deg) translateZ(96px)` }}></div>
                              ))}
                              {[0, 90, 180, 270, 'X90', 'X-90'].map((rot, i) => (
                                 <div key={`inner-${i}`} className="absolute inset-10 border border-orange-500/30" style={{ transform: typeof rot === 'number' ? `rotateY(${rot}deg) translateZ(48px)` : `rotateX(${rot.slice(1)}deg) translateZ(48px)` }}></div>
                              ))}
                           </div>

                           {/* BOLDER INNER OBJECT: AMBER CIRCLE (ANALYSIS) */}
                           <div className="relative w-36 h-36 bg-orange-600/40 rounded-full border-[4px] border-orange-500 shadow-[0_0_40px_#f97316] overflow-hidden flex items-center justify-center animate-spin" style={{ animationDuration: '10s' }}>
                              <div className="absolute inset-0 bg-[conic-gradient(from_0deg,#f97316,transparent,#fb923c,transparent)] opacity-60 animate-spin-slow"></div>
                              <AlertTriangle size={48} className="text-white drop-shadow-[0_0_15px_#fff]" />
                              <div className="absolute inset-0 bg-orange-500/30 blur-[60px] animate-pulse"></div>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>

               {/* SLIDE 6: TRUTH (FORENSIC RECONCILIATION) */}
               <div className={`w-full flex flex-col lg:flex-row items-center justify-between gap-16 lg:gap-24 transition-all duration-1000 absolute inset-0 mx-auto px-6 lg:px-8 ${currentSlide === 6 ? 'opacity-100 translate-y-0 pointer-events-auto scale-100' : 'opacity-0 -translate-y-40 pointer-events-none scale-95'}`}>
                  <div className="lg:w-1/2 flex items-center justify-center relative scale-90 lg:scale-100">
                     <div className="w-full h-[350px] perspective-2000 flex items-center justify-center">
                        <div className="relative w-48 h-48 transform-style-3d animate-cube-float">
                           {/* BOLD 5D HYPER-CUBE (OUTER) */}
                           <div className="absolute inset-0 transform-style-3d animate-hyper-rotate" style={{ animationDuration: '50s' }}>
                              {[0, 90, 180, 270, 'X90', 'X-90'].map((rot, i) => (
                                 <div key={i} className="absolute inset-0 border-[2px] border-emerald-500/70 shadow-[0_0_20px_rgba(16,185,129,0.4)]" style={{ transform: typeof rot === 'number' ? `rotateY(${rot}deg) translateZ(96px)` : `rotateX(${rot.slice(1)}deg) translateZ(96px)` }}></div>
                              ))}
                              {[0, 90, 180, 270, 'X90', 'X-90'].map((rot, i) => (
                                 <div key={`inner-${i}`} className="absolute inset-10 border border-emerald-500/40" style={{ transform: typeof rot === 'number' ? `rotateY(${rot}deg) translateZ(48px)` : `rotateX(${rot.slice(1)}deg) translateZ(48px)` }}></div>
                              ))}
                           </div>
                           {/* BOLDER INNER OBJECT: EMERALD HUMAN HEAD (TRUTH) */}
                           <div className="absolute inset-0 m-auto w-36 h-36 flex items-center justify-center animate-pulse">
                              <div className="absolute inset-0 bg-emerald-500/50 blur-[60px] rounded-full"></div>
                              <Users size={100} className="text-emerald-400 drop-shadow-[0_0_40px_rgba(16,185,129,1)] animate-bounce" style={{ animationDuration: '4s' }} />
                              <div className="absolute -inset-4 border-[2px] border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.5)] rounded-full animate-spin-slow opacity-60"></div>
                           </div>
                        </div>
                     </div>
                  </div>
                  <div className="text-left lg:w-1/2">
                     <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-slate-900 text-slate-100 text-[10px] font-mono font-bold uppercase tracking-[0.4em] mb-10 border border-white/10 shadow-lg">
                        <CheckSquare size={12} className="text-emerald-400" />
                        PHASE 06: TRUTH
                     </div>
                     <h1 className="text-5xl lg:text-7xl font-black tracking-[-0.04em] text-slate-900 mb-6 leading-[0.85] uppercase">
                        Forensic <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-emerald-800 to-slate-900">Reconciliation</span>
                     </h1>
                     <p className="text-base text-slate-500 font-medium max-w-sm leading-relaxed mb-8">
                        The final layer of deterministic truth. Every record is verified through autonomous forensic auditing to ensure 100% data integrity.
                     </p>
                     <button onClick={() => openDemo()} className="px-10 py-5 bg-slate-950 text-white text-xs font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-emerald-600 transition-all shadow-2xl flex items-center gap-3">
                        <CheckSquare size={16} />
                        Authorize Final Truth
                     </button>
                  </div>
               </div>

               {/* PROGRESS INDICATORS (SLIDE NAV) */}
               <div className="absolute bottom-[-48px] left-1/2 -translate-x-1/2 flex gap-6 z-30">
                  {[0, 1, 2, 3, 4, 5, 6].map(idx => (
                     <button
                        key={idx}
                        onClick={() => setCurrentSlide(idx)}
                        className={`group relative h-1.5 flex items-end transition-all duration-500 ${currentSlide === idx ? 'w-16' : 'w-4'}`}
                     >
                        <div className={`h-full w-full rounded-full transition-all duration-500 ${currentSlide === idx ? 'bg-slate-900' : 'bg-slate-200 group-hover:bg-slate-300'}`}></div>
                        {currentSlide === idx && <div className="absolute -top-6 left-0 right-0 text-center font-mono text-[8px] font-black text-slate-400">0{idx + 1}</div>}
                     </button>
                  ))}
               </div>
            </div>

            {/* LIVE DATA STREAM TICKER */}
            <div className="absolute bottom-0 w-full border-t border-slate-100 bg-white/30 backdrop-blur-sm py-4 overflow-hidden z-10">
               <div className="flex items-center gap-12 animate-data-scroll-x whitespace-nowrap">
                  {[...Array(20)].map((_, i) => (
                     <div key={i} className="flex items-center gap-3 font-mono text-[10px] text-slate-400">
                        <span className="text-blue-500 font-bold">STREAM_{i}:</span>
                        <span>ASYNC_PULSE_{90 + Math.floor(Math.random() * 9)}.{Math.floor(Math.random() * 9)}%</span>
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500/50 animate-pulse"></div>
                        <span className="text-orange-500">TAG_{Math.floor(Math.random() * 999)}</span>
                     </div>
                  ))}
               </div>
            </div>

            {/* Matrix Decorative Fragments */}
            <div className="absolute inset-0 pointer-events-none opacity-20">
               {[...Array(10)].map((_, i) => (
                  <div key={i} className="absolute font-mono text-[7px] text-blue-600/30 whitespace-nowrap animate-float-drift"
                     style={{ top: `${Math.random() * 100}%`, left: `${Math.random() * 100}%`, animationDuration: `${20 + Math.random() * 20}s`, animationDelay: `-${Math.random() * 10}s` }}>
                     DATA_BLOCK::{Math.random().toString(36).substring(7).toUpperCase()} &gt;&gt; VALID_ACK
                  </div>
               ))}
            </div>
         </section>

         {/* 02. PROBLEM FRAMING - THE COST OF BLIND DECISIONS */}
         <section id="problem" className="py-32 bg-slate-900 relative overflow-hidden">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,#f97316_1px,transparent_1px)] bg-[size:24px_24px]"></div>
            <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
               <div className="flex flex-col lg:flex-row gap-20 items-center">
                  <div className="lg:w-1/2">
                     <h2 className="text-xs font-bold text-orange-500 uppercase tracking-[0.3em] mb-6">The Real Problem</h2>
                     <h3 className="text-5xl font-bold text-white mb-10 tracking-tighter leading-[1.1]">The Cost of <br />Financial Blindness.</h3>
                     <p className="text-lg text-slate-400 font-medium mb-12 leading-relaxed">
                        CFOs lose millions because they can't verify revenue in real-time. When your ledger is disconnected, you make guesses instead of decisions.
                     </p>
                     <div className="space-y-6">
                        {[
                           { label: "Financial Leakage", val: "Unmatched transactions bleed revenue silently every day." },
                           { label: "Reconciliation Hell", val: "Finance teams waste 40% of their time fixing spreadsheet errors." },
                           { label: "Regulatory Risk", val: "Failed audits lead to massive fines and reputational damage." }
                        ].map(p => (
                           <div key={p.label} className="flex gap-4 p-5 rounded-2xl bg-white/5 border border-white/10">
                              <X className="text-orange-500 shrink-0" />
                              <div>
                                 <div className="font-bold text-white mb-1">{p.label}</div>
                                 <div className="text-sm text-slate-500 leading-relaxed text-[12px]">{p.val}</div>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>
                  <div className="lg:w-1/2 grid grid-cols-2 gap-4">
                     <div className="aspect-square bg-white/5 rounded-[2rem] border border-white/10 flex flex-col items-center justify-center p-8 gap-4">
                        <BarChart3 className="text-orange-500/50 w-12 h-12" />
                        <div className="text-2xl font-black text-white">$4.2M</div>
                        <div className="text-[10px] text-slate-500 uppercase tracking-widest text-center">Unreconciled Cash</div>
                     </div>
                     <div className="aspect-square bg-white/10 rounded-[2rem] border border-white/10 flex flex-col items-center justify-center p-8 gap-4 translate-y-12">
                        <Users className="text-blue-500/50 w-12 h-12" />
                        <div className="text-2xl font-black text-white">40%</div>
                        <div className="text-[10px] text-slate-500 uppercase tracking-widest text-center">Ops Time Wasted</div>
                     </div>
                  </div>
               </div>
            </div>
         </section>

         {/* 03. SOLUTION OVERVIEW - WHAT INSIGHT ACTUALLY DOES */}
         <section id="solution" className="py-32 bg-white relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
               <div className="text-center max-w-3xl mx-auto mb-20">
                  <h2 className="text-xs font-bold text-orange-500 uppercase tracking-[0.3em] mb-8">The Solution</h2>
                  <h3 className="text-5xl font-bold text-slate-900 mb-8 tracking-tighter">Automated Financial <br />Nerve Center.</h3>
                  <p className="text-lg text-slate-500 font-medium leading-relaxed">
                     Insight is a deterministic financial operating system that reconciles every penny, detects every anomaly, and proves your ledger's integrity in real-time.
                  </p>
               </div>
               <div className="grid md:grid-cols-3 gap-12">
                  {[
                     { title: "Universal Ingestion", desc: "Easily sync all your apps, databases, and sensors without technical stress.", icon: <Network />, type: 'ingestion' as DashboardType },
                     { title: "Deterministic Cleaning", desc: "Our system automatically fixes errors and removes duplicates for you.", icon: <Sparkles />, type: 'intelligence' as DashboardType },
                     { title: "Real-time Auditing", desc: "See your business performance update in real-time on a single screen.", icon: <Eye />, type: 'overview' as DashboardType }
                  ].map((item, i) => (
                     <button key={i} onClick={() => openDemo(item.type)} className="flex flex-col items-center text-center gap-6 group hover:-translate-y-2 transition-all">
                        <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-[0_10px_30px_rgba(37,99,235,0.1)] group-hover:bg-blue-600 group-hover:text-white transition-all">{item.icon}</div>
                        <div className="text-xl font-bold text-slate-900">{item.title}</div>
                        <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>
                     </button>
                  ))}
               </div>
            </div>
         </section>

         {/* 04. CORE CAPABILITIES - FUNCTIONAL DIFFERENTIATION */}
         <section id="capabilities" className="py-32 bg-slate-50">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
               <div className="flex flex-col lg:flex-row gap-16 items-end mb-20">
                  <div className="lg:w-2/3">
                     <h2 className="text-xs font-bold text-blue-600 uppercase tracking-[0.3em] mb-6">Capabilities</h2>
                     <h3 className="text-5xl font-bold text-slate-900 tracking-tighter leading-tight">Processing millions <br />of rows per second.</h3>
                  </div>
                  <div className="lg:w-1/3 text-lg text-slate-500 font-medium">
                     The only platform capable of reconciling high-velocity bank feeds against internal ledgers with zero latency.
                  </div>
               </div>
               <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                     { title: "Probabilistic Intelligence", desc: "Learns how your business works to find errors automatically.", icon: <Brain />, type: 'learning' as DashboardType },
                     { title: "Immutable Audit Trail", desc: "Find any specific record or change in seconds, not hours.", icon: <Search />, type: 'detection' as DashboardType },
                     { title: "Event-Driven Async", desc: "Send data between your tools with simple drag-and-drop.", icon: <Workflow />, type: 'ingestion' as DashboardType },
                     { title: "Regulatory Reporting", desc: "Generate professional reports for your board in one click.", icon: <FileText />, type: 'overview' as DashboardType }
                  ].map((c, i) => (
                     <button key={i} onClick={() => openDemo(c.type)} className="bg-white p-8 rounded-3xl border border-slate-200 hover:shadow-2xl hover:border-blue-500 hover:-translate-y-2 transition-all h-[240px] flex flex-col justify-between group text-left">
                        <div className="p-3 bg-slate-50 rounded-xl w-fit group-hover:bg-blue-600 group-hover:text-white transition-all">{c.icon}</div>
                        <div>
                           <div className="font-bold text-slate-900 mb-2">{c.title}</div>
                           <div className="text-xs text-slate-500 leading-relaxed text-[11px] font-medium">{c.desc}</div>
                        </div>
                     </button>
                  ))}
               </div>
            </div>
         </section>
         {/* 04.5 DATA MOVEMENT JOURNEY - 3D LIFECYCLE */}
         <section id="data-journey" className="py-32 bg-slate-900 border-y border-white/5 relative overflow-hidden">
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,#2563eb_1.5px,transparent_1.5px)] bg-[size:40px_40px]"></div>

            <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
               <div className="text-center max-w-3xl mx-auto mb-20">
                  <h2 className="text-xs font-bold text-orange-500 uppercase tracking-[0.4em] mb-8">The Intelligence Lifecycle</h2>
                  <h3 className="text-5xl font-bold text-white mb-8 tracking-tighter">How your data <br />becomes deterministic truth.</h3>
                  <p className="text-lg text-slate-400 font-medium">From raw ingestion to forensic reconciliation, watch the journey of a single data point.</p>
               </div>

               <div className="relative h-[600px] perspective-2000 mt-20">
                  {/* 3D Connective Path & Animated Flow */}
                  <div className="absolute inset-0 flex items-center justify-center">
                     <div className="w-[80%] h-[2px] bg-gradient-to-r from-emerald-600 via-orange-500 to-emerald-400 opacity-20 blur-sm"></div>
                     <svg className="absolute w-[85%] h-full overflow-visible pointer-events-none opacity-40">
                        <path d="M 0 300 Q 25% 250, 50% 300 T 100% 300" fill="none" stroke="url(#flow-grad)" strokeWidth="3" strokeDasharray="20 40" className="animate-stream-flow" />
                        <defs>
                           <linearGradient id="flow-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor="#10b981" />
                              <stop offset="50%" stopColor="#f97316" />
                              <stop offset="100%" stopColor="#10b981" />
                           </linearGradient>
                        </defs>
                     </svg>
                  </div>

                  {/* Journey Stations */}
                  <div className="absolute inset-0 flex justify-between items-center px-10">
                     {[
                        { step: "01", name: "Ingestion", icon: <Upload />, detail: "API & Upload Gateways", color: "emerald" },
                        { step: "02", name: "Normalize", icon: <Sparkles />, detail: "Schema Enforcement", color: "orange" },
                        { step: "03", name: "Neural", icon: <Brain />, detail: "Probabilistic Baselining", color: "emerald" },
                        { step: "04", name: "Analysis", icon: <Search />, detail: "Anomaly & Risk Logic", color: "orange" },
                        { step: "05", name: "Reconcile", icon: <CheckSquare />, detail: "Deterministic Matching", color: "emerald" }
                     ].map((station, i) => (
                        <div key={i} className="group relative z-20" style={{ transform: `translateZ(${Math.sin(i) * 100}px)` }}>
                           <div className={`w-20 h-20 rounded-3xl ${station.color === 'emerald' ? 'bg-emerald-600 shadow-[0_0_30px_rgba(16,185,129,0.4)]' : 'bg-orange-600 shadow-[0_0_30px_rgba(249,115,22,0.4)]'} flex items-center justify-center text-white mb-6 relative z-10 transition-all duration-500 group-hover:scale-125 group-hover:-translate-y-4`}>
                              {station.icon}
                              <div className="absolute -inset-2 bg-white/10 rounded-3xl -z-10 animate-pulse"></div>
                           </div>
                           <div className="text-center absolute w-40 left-1/2 -translate-x-1/2 mt-4 opacity-0 group-hover:opacity-100 transition-all duration-500 scale-90 group-hover:scale-100">
                              <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{station.step}</div>
                              <div className="text-lg font-bold text-white mb-1 uppercase tracking-tighter">{station.name}</div>
                              <div className="text-[10px] text-slate-400 font-medium px-4 leading-tight">{station.detail}</div>
                           </div>
                        </div>
                     ))}
                  </div>

                  {/* Moving Data Packets (Subtle Glow) */}
                  <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
                     {[...Array(6)].map((_, i) => (
                        <div key={i} className="absolute h-1 w-12 bg-gradient-to-r from-emerald-400/0 via-emerald-400 to-emerald-400/0 rounded-full animate-data-journey blur-[1px]"
                           style={{
                              top: `${48 + Math.random() * 4}%`,
                              animationDelay: `${i * 2}s`,
                              animationDuration: '8s',
                           }}
                        ></div>
                     ))}
                  </div>

                  {/* Flow Particles (Secondary) */}
                  <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
                     {[...Array(20)].map((_, i) => (
                        <div key={i} className="absolute h-1 w-1 bg-emerald-500/30 rounded-full animate-data-journey"
                           style={{
                              top: `${40 + Math.random() * 20}%`,
                              animationDelay: `${Math.random() * 10}s`,
                              animationDuration: `${10 + Math.random() * 5}s`,
                           }}
                        ></div>
                     ))}
                  </div>
               </div>

               <div className="bg-slate-900 rounded-[4rem] p-24 text-center border border-white/5 shadow-3xl relative overflow-hidden mt-20">
                  <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,#10b981_1px,transparent_1px)] bg-[size:30px_30px]"></div>
                  <h2 className="text-7xl font-black text-white tracking-tighter uppercase mb-10 relative z-10 leading-none">Ready to <br /><span className="text-emerald-500">Unify?</span></h2>
                  <p className="text-xl text-slate-400 font-medium mb-16 max-w-2xl mx-auto relative z-10">Join forward-thinking companies already using Insight to turn their complex data into deterministic truth.</p>
                  <button onClick={() => onSignUp()} className="px-12 py-6 bg-emerald-600 text-white text-xs font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-emerald-500 transition-all shadow-2xl shadow-emerald-950 relative z-10">Get Early Access</button>
               </div>
            </div>
         </section>

         {/* 05. USE CASES - WHO IT'S BUILT FOR */}
         <section id="use-cases" className="py-32 bg-white">
            <div className="max-w-7xl mx-auto px-6 lg:px-8 text-center mb-24">
               <h2 className="text-xs font-bold text-orange-500 uppercase tracking-[0.3em] mb-4">Focus Areas</h2>
               <h3 className="text-5xl font-bold text-slate-900 tracking-tighter">Tools for every type of business.</h3>
            </div>
            <div className="max-w-7xl mx-auto px-6 lg:px-8 grid md:grid-cols-3 gap-8">
               {scenarios.map((s, i) => (
                  <button key={i} onClick={() => setSelectedScenario(s)} className="group bg-slate-50 border border-slate-200 p-8 rounded-3xl hover:bg-white hover:shadow-2xl hover:border-emerald-500 hover:-translate-y-2 transition-all flex flex-col h-[320px] text-left">
                     <div className="w-12 h-12 bg-white text-emerald-600 border border-slate-200 rounded-xl flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-sm">{s.icon}</div>
                     <h4 className="text-xl font-bold text-slate-900 mb-4 tracking-tight">{s.title}</h4>
                     <p className="text-slate-500 text-[12px] font-medium leading-relaxed mb-auto">{s.desc}</p>
                     <div className="flex items-center gap-2 text-emerald-600 font-bold text-xs uppercase mt-6 group-hover:translate-x-2 transition-transform">Learn More <ArrowRight size={14} /></div>
                  </button>
               ))}
            </div>
         </section>

         {/* 06. ARCHITECTURE & SCALABILITY - ENTERPRISE CONFIDENCE */}
         <section id="architecture" className="py-32 bg-transparent relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
               <div className="flex flex-col lg:flex-row gap-24 items-center">
                  <div className="lg:w-1/2">
                     <h2 className="text-xs font-bold text-emerald-600 uppercase tracking-[0.3em] mb-6">Reliable Build</h2>
                     <h3 className="text-5xl font-bold text-slate-900 mb-10 tracking-tighter leading-[1.1]">Audit-Grade <br />Event Sourcing.</h3>
                     <p className="text-lg text-slate-500 font-medium mb-12 leading-relaxed">
                        Every transaction is cryptographically hashed and stored in an immutable ledger. We don't just "process" payments; we prove them.
                     </p>
                     <div className="space-y-4">
                        {[
                           { title: "Immutable Logs", icon: <Layers />, label: "Forensic Trail" },
                           { title: "High-Volume", icon: <Server />, label: "10M+ Rows/Hr" },
                           { title: "Zero Latency", icon: <Zap />, label: "Real-time Sync" }
                        ].map((m, idx) => (
                           <div key={idx} className="flex items-center gap-6 p-6 rounded-2xl bg-white border border-slate-100 shadow-sm">
                              <div className="p-3 bg-emerald-600 text-white rounded-xl">{m.icon}</div>
                              <div>
                                 <div className="text-sm font-bold text-slate-900">{m.title}</div>
                                 <div className="text-xs text-slate-400 font-bold">{m.label}</div>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>
                  <div className="lg:w-1/2 relative h-[500px] perspective-2000">
                     {/* 3D Stack visual - simplified */}
                     <div className="relative w-full h-full transform-style-3d">
                        {[0, 1, 2].map(idx => (
                           <div key={idx} className="absolute inset-0 bg-white rounded-[3rem] border border-slate-200 shadow-xl opacity-80"
                              style={{ transform: `translateZ(${-idx * 60}px) translateY(${idx * 20}px) scale(${1 - idx * 0.05})` }}>
                              <div className="p-8">
                                 <div className="w-10 h-10 bg-emerald-600 rounded-lg mb-4"></div>
                                 <div className="h-4 w-1/2 bg-slate-100 rounded mb-2"></div>
                                 <div className="h-4 w-1/3 bg-slate-50 rounded"></div>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>
               </div>
            </div>
         </section>

         {/* 07. SECURITY AND COMPLIANCE - RISK ELIMINATION */}
         <section id="security" className="py-32 bg-slate-950 text-white relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10 flex flex-col md:flex-row items-center gap-20">
               <div className="md:w-1/2">
                  <h2 className="text-xs font-bold text-blue-500 uppercase tracking-[0.3em] mb-6">Safe & Secure</h2>
                  <h3 className="text-5xl font-bold text-white mb-10 tracking-tighter">Your data is safe, <br />always protected.</h3>
                  <p className="text-lg text-slate-400 font-medium mb-12">
                     We use bank-level encryption and strict privacy rules to ensure your company records are never touched by anyone but you.
                  </p>
                  <div className="grid grid-cols-2 gap-8">
                     <div className="flex flex-col gap-4">
                        <Lock className="text-blue-500 w-8 h-8" />
                        <div className="font-bold">Bank-Grade Ops</div>
                        <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold font-mono">SOC2 & ISO 27001 Ready</div>
                     </div>
                     <div className="flex flex-col gap-4">
                        <Shield className="text-blue-500 w-8 h-8" />
                        <div className="font-bold">Role-Based Access</div>
                        <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold font-mono">Granular Permissions</div>
                     </div>
                  </div>
               </div>
               <div className="md:w-1/2 aspect-square relative flex items-center justify-center">
                  <div className="absolute inset-0 border-[0.5px] border-blue-500/20 rounded-full animate-spin-slow"></div>
                  <div className="relative z-10 w-64 h-64 bg-blue-600 rounded-full flex items-center justify-center shadow-[0_0_100px_rgba(37,99,235,0.4)]">
                     <Lock size={80} className="text-white animate-pulse" />
                  </div>
               </div>
            </div>
         </section>

         {/* 08. DIFFERENTIATION - WHY INSIGHT WINS */}
         <section id="why-us" className="py-32 bg-white">
            <div className="max-w-7xl mx-auto px-6 lg:px-8 text-center mb-24">
               <h2 className="text-xs font-bold text-orange-500 uppercase tracking-[0.3em] mb-4">Why Us</h2>
               <h3 className="text-5xl font-bold text-slate-900 tracking-tighter">Better than the old ways.</h3>
            </div>
            <div className="grid md:grid-cols-2 gap-16">
               <div className="p-10 bg-slate-50 rounded-[3rem] border border-slate-100">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-10">Traditional Software</div>
                  <ul className="space-y-6">
                     {[
                        "Implementation takes 6-12 months",
                        "Manual spreadsheets cause 88% of errors",
                        "No real-time visibility into cash flow",
                        "Audit failures cost millions"
                     ].map(t => (
                        <li key={t} className="flex items-center gap-4 text-slate-400 text-sm font-bold"><X size={16} className="text-red-400" /> {t}</li>
                     ))}
                  </ul>
               </div>
               <div className="p-10 bg-white rounded-[3rem] border-2 border-orange-500 shadow-2xl relative">
                  <div className="absolute top-8 right-10 px-4 py-1.5 bg-orange-600 text-white text-[10px] font-black rounded-full uppercase tracking-widest">Recommended</div>
                  <div className="text-xs font-bold text-orange-600 uppercase tracking-widest mb-10">Insight Data OS</div>
                  <ul className="space-y-6">
                     {[
                        "Live in < 2 weeks",
                        "100% Deterministic Reconciliation",
                        "Instant Anomaly Detection",
                        "Audit-Proof Ledger"
                     ].map(t => (
                        <li key={t} className="flex items-center gap-4 text-slate-900 text-sm font-bold"><CheckCircle2 size={16} className="text-orange-500" /> {t}</li>
                     ))}
                  </ul>
               </div>
            </div>
         </section>

         {/* 09. PRODUCT ECOSYSTEM - STRATEGIC EXPANSION */}
         <section id="ecosystem" className="py-32 bg-slate-50">
            <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
               <div className="flex flex-col lg:flex-row gap-16 items-center">
                  <div className="lg:w-1/2">
                     <h2 className="text-xs font-bold text-blue-600 uppercase tracking-[0.3em] mb-6">Connect Everything</h2>
                     <h3 className="text-5xl font-bold text-slate-900 mb-10 tracking-tighter">Unified Financial <br />Infrastructure.</h3>
                     <p className="text-lg text-slate-500 font-medium leading-relaxed mb-8">
                        Directly integrate with your banks, payment gateways, and ERPs. We speak ISO 20022, MT940, and REST API natively.
                     </p>
                     <div className="flex flex-wrap gap-4">
                        {['SWIFT MT940', 'Oracle ERP', 'SAP', 'Interswitch', 'Paystack', 'Flutterwave', 'Core Banking'].map(e => (
                           <div key={e} className="px-6 py-3 bg-white border border-slate-200 rounded-full text-xs font-black text-slate-600 uppercase tracking-widest">{e}</div>
                        ))}
                     </div>
                  </div>
                  <div className="lg:w-1/2 relative flex justify-center">
                     <div className="aspect-square w-full max-w-md bg-white border border-slate-200 rounded-[4rem] shadow-xl p-12 relative overflow-hidden">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(37,99,235,0.05)_0%,transparent_70%)]"></div>
                        <div className="relative z-10 w-full h-full flex flex-col justify-between">
                           <div className="flex justify-between">
                              <div className="w-12 h-12 bg-slate-100 rounded-xl"></div>
                              <div className="w-12 h-12 bg-slate-100 rounded-xl"></div>
                           </div>
                           <div className="flex justify-center">
                              <div className="w-20 h-20 bg-blue-600 rounded-[2rem] flex items-center justify-center p-4">
                                 <Binary className="text-white w-full h-full" />
                              </div>
                           </div>
                           <div className="flex justify-between">
                              <div className="w-12 h-12 bg-slate-100 rounded-xl"></div>
                              <div className="w-12 h-12 bg-slate-100 rounded-xl"></div>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
         </section>

         {/* 10. PRICING */}
         <section id="pricing" className="py-32 bg-white">
            <div className="max-w-7xl mx-auto px-6 lg:px-8 text-center mb-24">
               <h2 className="text-xs font-bold text-orange-500 uppercase tracking-[0.3em] mb-4">Access Models</h2>
               <h3 className="text-5xl font-bold text-slate-900 tracking-tighter">Scaled for Global Enterprise.</h3>
            </div>
            <div className="max-w-7xl mx-auto px-6 lg:px-8 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
               {[
                  { name: 'Foundation', price: '$499', unit: '/mo', features: ['L1 Max Performance', 'Standard File Analysis', 'Manual Reconciliation', '1 Team Seat (NGN Only)', '6 Month Retention'], recommended: false },
                  { name: 'Operational', price: '$2,500', unit: '/mo', features: ['L2 Max Performance', 'Full API Push/Pull', 'Daily Deterministic Recon', '5 Team Seats (NGN/USD)', 'The Janitor (Data Cleaning)'], recommended: true },
                  { name: 'Intelligence', price: '$12,000', unit: '/mo', features: ['L3 Max Performance', 'Probabilistic Anomaly Detection', 'Behavioral Detection', '20 Team Seats (All Fiat)', 'Full Ingestion Simulation'], recommended: false },
                  { name: 'Sovereign', price: '$50k*', unit: '/yr', features: ['L4 Max Performance', 'Neural Intelligence NIC', 'National Reconciliation', 'Unlimited Team Seats', 'Pay As You Earn Option'], recommended: false }
               ].map((p, i) => (
                  <div key={i} className={`p-8 rounded-[2.5rem] border flex flex-col h-[520px] transition-all hover:-translate-y-2 ${p.recommended ? 'bg-slate-900 border-slate-900 shadow-3xl relative z-10 scale-105' : 'bg-white border-slate-100'}`}>
                     <div className={`text-[10px] font-black uppercase tracking-widest mb-10 ${p.recommended ? 'text-emerald-400' : 'text-slate-400'}`}>{p.name}</div>
                     <div className="flex items-baseline gap-2 mb-10">
                        <span className={`text-5xl font-black tracking-tighter ${p.recommended ? 'text-white' : 'text-slate-900'}`}>{p.price}</span>
                        <span className={`text-[10px] font-bold uppercase tracking-widest ${p.recommended ? 'text-slate-400' : 'text-slate-500'}`}>{p.unit}</span>
                     </div>
                     <ul className="space-y-6 mb-12 flex-grow">
                        {p.features.map(f => (
                           <li key={f} className={`flex items-center gap-4 text-xs font-bold uppercase tracking-widest ${p.recommended ? 'text-slate-300' : 'text-slate-600'}`}>
                              <div className={`w-1.5 h-1.5 rounded-full ${p.recommended ? 'bg-emerald-400' : 'bg-emerald-600'}`}></div>
                              {f}
                           </li>
                        ))}
                     </ul>
                     <button onClick={() => onSignUp(p.name.toLowerCase() as PricingPlan)} className={`w-full py-5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${p.recommended ? 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-xl shadow-emerald-950' : 'bg-slate-900 text-white hover:bg-emerald-600'}`}>Choose {p.name}</button>
                  </div>
               ))}
            </div>
         </section>

         {/* DEMO SECTION */}
         <section id="demo-section" className={`py-40 bg-slate-50 transition-all duration-700 ${showDemo ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 h-0 overflow-hidden'}`}>
            <div className="max-w-7xl mx-auto px-6">
               <div className="bg-white max-w-2xl w-full rounded-[4rem] border border-slate-200 shadow-3xl overflow-hidden relative">
                  <div className="h-20 bg-white border-b border-slate-100 px-10 flex items-center justify-between">
                     <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">environment.live.console</span>
                     <button onClick={() => setShowDemo(false)} className="p-2 hover:bg-slate-100 rounded-full transition-all"><X size={20} /></button>
                  </div>
                  <div className="h-[800px] overflow-auto scrollbar-hide">
                     <Dashboard type={demoType} theme="light" />
                  </div>
                  <div className="absolute bottom-12 left-1/2 -translate-x-1/2">
                     <button onClick={() => onLogin()} className="px-12 py-5 bg-emerald-600 text-white font-bold rounded-2xl shadow-2xl shadow-emerald-200 flex items-center gap-3">Authorize Full Access <ArrowUpRight size={20} /></button>
                  </div>
               </div>
            </div>
         </section>

         {/* FOOTER */}
         <footer className="bg-slate-950 text-white pt-40 pb-20">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
               <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-16 mb-32">
                  <div className="col-span-2">
                     <div className="flex items-center gap-4 mb-10 group cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                        <div className="w-12 h-12 flex items-center justify-center">
                           <img src="/assets/logos/logo-white.png" alt="INSIGHT" className="w-full h-full object-contain" />
                        </div>
                        <div className="flex flex-col">
                           <span className="text-2xl font-black tracking-tighter uppercase leading-[0.8]">INSIGHT</span>
                           <span className="text-[9px] font-bold text-orange-500 uppercase tracking-widest mt-1">by Henovate</span>
                        </div>
                     </div>
                     <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-sm mb-12">Architecting the next dimension of industrial data intelligence. High-fidelity forensics. Zero-trust ingestion. Pure architectural context.</p>
                     <div className="flex gap-4">
                        {['LinkedIn', 'Twitter', 'GitHub'].map(s => (
                           <button key={s} className="px-5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-[10px] font-bold text-slate-500 hover:text-white transition-all uppercase tracking-widest">{s}</button>
                        ))}
                     </div>
                  </div>
                  <div className="col-span-1">
                     <h4 className="text-[10px] font-bold text-orange-500 uppercase tracking-widest mb-10">Platform</h4>
                     <ul className="space-y-5 text-sm font-semibold text-slate-500">
                        {['Reconciliation', 'Anomaly Detection', 'Data Ingestion', 'Audit Log'].map(l => (
                           <li key={l}><button className="hover:text-emerald-400 text-left transition-colors">{l}</button></li>
                        ))}
                     </ul>
                  </div>
                  <div className="col-span-1">
                     <h4 className="text-[10px] font-bold text-orange-500 uppercase tracking-widest mb-10">Solutions</h4>
                     <ul className="space-y-5 text-sm font-semibold text-slate-500">
                        {['Treasury', 'Revenue Control', 'Fraud Prevention', 'Cross-Border'].map(l => (
                           <li key={l}><button className="hover:text-emerald-400 text-left transition-colors">{l}</button></li>
                        ))}
                     </ul>
                  </div>
                  <div className="col-span-1">
                     <h4 className="text-[10px] font-bold text-orange-500 uppercase tracking-widest mb-10">Company</h4>
                     <ul className="space-y-5 text-sm font-semibold text-slate-500">
                        {['About Us', 'Careers', 'Security', 'Contact'].map(l => (
                           <li key={l}><button className="hover:text-emerald-400 text-left transition-colors">{l}</button></li>
                        ))}
                     </ul>
                  </div>
                  <div className="col-span-1">
                     <h4 className="text-[10px] font-bold text-orange-500 uppercase tracking-widest mb-10">Legal</h4>
                     <ul className="space-y-5 text-sm font-semibold text-slate-500">
                        {['Privacy Policy', 'Terms of Use', 'SLA', 'Compliance'].map(l => (
                           <li key={l}><button className="hover:text-emerald-400 text-left transition-colors">{l}</button></li>
                        ))}
                     </ul>
                  </div>
               </div>
               <div className="pt-20 border-t border-white/5 flex justify-between items-center text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                  <span>© 2024 HenOvate Insight Intelligence Inc.</span>
                  <span>Dimensions of Truth</span>
               </div>
            </div>
         </footer>

         {/* SCENARIO DETAIL MODAL */}
         {
            selectedScenario && (
               <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-xl animate-in fade-in duration-300">
                  <div className="bg-white max-w-xl w-full rounded-[3rem] p-12 relative shadow-2xl animate-in zoom-in-95 duration-300">
                     <button onClick={() => setSelectedScenario(null)} className="absolute top-8 right-8 p-3 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors">
                        <X size={20} className="text-slate-500" />
                     </button>

                     <div className="w-20 h-20 bg-emerald-50 rounded-3xl flex items-center justify-center mb-10 border border-emerald-100">
                        {selectedScenario.icon}
                     </div>

                     <h4 className="text-4xl font-black text-slate-900 mb-6 tracking-tighter uppercase leading-none">{selectedScenario.title}</h4>
                     <p className="text-xl text-slate-500 font-medium mb-10 leading-relaxed">{selectedScenario.desc}</p>

                     <div className="p-8 bg-slate-50 rounded-3xl border border-slate-100 mb-10">
                        <div className="flex items-center gap-3 text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-4">
                           <Sparkles size={14} />
                           Interactive Scenario Case Study
                        </div>
                        <p className="text-base text-slate-700 font-medium leading-relaxed italic pr-4">
                           "{selectedScenario.detail}"
                        </p>
                     </div>

                     <div className="flex flex-col sm:flex-row gap-4">
                        <button onClick={() => { openDemo(selectedScenario.type); setSelectedScenario(null); }} className="flex-1 py-5 bg-emerald-600 text-white font-black uppercase tracking-widest text-xs rounded-2xl shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all">Interact with Demo</button>
                        <button onClick={() => setSelectedScenario(null)} className="flex-1 py-5 bg-white border border-slate-200 text-slate-500 font-black uppercase tracking-widest text-xs rounded-2xl hover:bg-slate-50 transition-all">Back to Home</button>
                     </div>
                  </div>
               </div>
            )
         }
      </div>
   );
};
