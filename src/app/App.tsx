import React, { useState, useEffect, Suspense } from 'react';
// Force reload 7-Navigation Fix & Rebuild
import { authAPI, subscriptionAPI } from '../services/api';
import { COUNTRIES } from '../constants/countries';
import { MODULE_REGISTRY } from '../config/moduleRegistry';
import { SystemTrainingFeature } from '../features/system-training/SystemTrainingFeature';
import { AppLayout } from '../layout/AppShell';
import { Dashboard, DashboardType } from './Dashboard';
import { ContentPage, ContentPageType } from './ContentPage';
import { LandingPage } from '../features/auth/pages/LandingPage';
import { AuthProvider } from '../features/auth/AuthContext';
import { useAuth } from '../features/auth/useAuth';
import { AnomalyIntelligence as Insights } from '../features/intelligence-command/pages/AnomalyIntelligence';
import { TransactionIntelligence as Transactions } from '../features/intelligence-command/pages/TransactionIntelligence';
import { ReconciliationEngine as Reconciliation } from '../features/ingestion/file/pages/ReconciliationEngine';
import { IntelligenceOverview } from '../features/intelligence-command/pages/IntelligenceOverview';

import { AuditExport as Exports } from '../features/governance/audit/AuditExport';
import { AuditLogViewer as AuditLogs } from '../features/governance/audit/AuditLogViewer';
import { SystemConfig as Settings } from '../features/system/pages/SystemConfig';
import { FileIngestionFeature as FileUploadView } from '../features/ingestion/file/FileIngestionFeature';
import { DataPrepLayout } from '../features/data-prep/DataPrepLayout'; // New Data Prep Engine
import ResetPassword from '../features/auth/pages/ResetPassword';
import AcceptInvitePage from '../features/auth/pages/AcceptInvitePage';
import { ToastProvider, useToast } from '../components/feedback/Toast';
import { AIProvider } from '../context/AIContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { SourceConnector as DataSources } from '../features/ingestion/api/pages/SourceConnectors';
import { UserRole, PricingPlan } from '../types/domain';
import { Shield, Building2, Users, Mail, Globe, Check, X, Eye, EyeOff, AlertCircle, CreditCard, Lock, Calendar, Server, Database, FileText, Activity, Brain, Rocket, Loader2, Search, CheckCircle2, ChevronLeft, Zap, FileSpreadsheet, Maximize2, Trash2, RefreshCw, Code, UploadCloud, FileText as FileIcon, ShieldCheck, CheckSquare, TrendingUp, AlertTriangle, Sparkles, Microscope, LineChart, Binary, Filter, Globe2, Boxes, ChevronRight, Upload, BrainCircuit, ArrowRight, BarChart3, Network, Wand2 } from 'lucide-react';

// Validation functions
const validateEmail = (email: string): boolean => {
   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
   return emailRegex.test(email);
};

const validatePassword = (password: string) => {
   return {
      hasUpperCase: /[A-Z]/.test(password),
      hasLowerCase: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecialChar: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
      hasMinLength: password.length >= 8,
      isValid: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/.test(password)
   };
};

const MfaVerifyScreen: React.FC<{ onVerify: (code: string) => Promise<void>; onBack: () => void }> = ({ onVerify, onBack }) => {
   const [code, setCode] = useState(['', '', '', '', '', '']);
   const [isLoading, setIsLoading] = useState(false);
   const [error, setError] = useState('');

   const handleInput = (index: number, value: string) => {
      if (!/^\d*$/.test(value)) return;
      const newCode = [...code];
      newCode[index] = value;
      setCode(newCode);

      // Auto-focus next
      if (value && index < 5) {
         document.getElementById(`mfa-${index + 1}`)?.focus();
      }
   };

   const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
      if (e.key === 'Backspace' && !code[index] && index > 0) {
         document.getElementById(`mfa-${index - 1}`)?.focus();
      }
   };

   const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsLoading(true);
      setError('');
      try {
         await onVerify(code.join(''));
      } catch (err: any) {
         setError(err.response?.data?.detail || 'Verification failed');
      } finally {
         setIsLoading(false);
      }
   };

   return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden">
         {/* Background decoration */}
         <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
         </div>

         <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 relative z-10 border border-white/20">
            <button onClick={onBack} className="flex items-center gap-1 text-slate-500 hover:text-slate-800 mb-6 font-medium text-sm transition-colors">
               <ChevronLeft className="w-4 h-4" /> Back to Login
            </button>

            <div className="text-center mb-8">
               <div className="h-20 flex items-center justify-center mx-auto mb-4">
                  <img src="/assets/logos/logo-blue.png" alt="INSIGHT Logo" className="h-full object-contain" />
               </div>
               <h2 className="text-2xl font-bold text-slate-900">Two-Factor Authentication</h2>
               <p className="text-slate-500 mt-2">Enter the 6-digit code sent to your device.</p>
            </div>

            {error && (
               <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                     <p className="text-sm text-red-700 font-medium">{error}</p>
                  </div>
               </div>
            )}

            <form onSubmit={handleSubmit}>
               <div className="flex gap-2 justify-center mb-8">
                  {code.map((digit, i) => (
                     <input
                        key={i}
                        id={`mfa-${i}`}
                        type="text"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleInput(i, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(i, e)}
                        className="w-12 h-14 text-center text-2xl font-bold border-2 border-slate-200 bg-white text-slate-900 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                        required
                     />
                  ))}
               </div>

               <button
                  type="submit"
                  disabled={isLoading || code.join('').length !== 6}
                  className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-800 text-white font-bold rounded-xl hover:from-blue-700 hover:to-blue-900 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
               >
                  {isLoading ? (
                     <span className="flex items-center justify-center gap-2">
                        <span className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></span>
                        Verifying...
                     </span>
                  ) : 'Verify Identity'}
               </button>
            </form>
         </div>
      </div>
   );
};

const ForgotPasswordScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
   const [email, setEmail] = useState('');
   const [isLoading, setIsLoading] = useState(false);
   const [isSent, setIsSent] = useState(false);

   const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsLoading(true);

      try {
         await authAPI.forgotPassword(email);
         setIsSent(true);
      } catch (error) {
         console.error("Forgot password API failed", error);
         // For security, strict apps often show success even on error to prevent enumeration,
         // but if it's a connection error we might want to tell them.
         // For this specific request, let's just show success or "Check your email" to be safe.
         setIsSent(true);
      } finally {
         setIsLoading(false);
      }
   };

   return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden">
         {/* Background decoration */}
         <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl animate-pulse"></div>
         </div>

         <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 relative z-10 border border-white/20">
            <button onClick={onBack} className="flex items-center gap-1 text-slate-500 hover:text-slate-800 mb-6 font-medium text-sm transition-colors">
               <ChevronLeft className="w-4 h-4" /> Back to Login
            </button>

            <div className="text-center mb-8">
               <div className="h-20 flex items-center justify-center mx-auto mb-4">
                  <img src="/assets/logos/logo-blue.png" alt="INSIGHT Logo" className="h-full object-contain" />
               </div>
               <h2 className="text-2xl font-bold text-slate-900">Reset Password</h2>
               <p className="text-slate-500 mt-2">Enter your email to receive reset instructions.</p>
            </div>

            {isSent ? (
               <div className="text-center">
                  <div className="bg-emerald-50 text-emerald-700 p-6 rounded-xl mb-6 border border-emerald-100">
                     <CheckCircle2 className="w-10 h-10 mx-auto mb-3 text-emerald-600" />
                     <p className="font-bold text-lg">Check your email</p>
                     <p className="text-sm mt-1 opacity-90">We've sent password reset instructions to <span className="font-semibold text-emerald-800">{email}</span></p>
                  </div>
                  <button onClick={onBack} className="w-full py-4 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-all">
                     Return to Login
                  </button>
               </div>
            ) : (
               <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                     <label className="block text-sm font-semibold text-slate-700 mb-2">Work Email</label>
                     <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                           type="email"
                           value={email}
                           onChange={(e) => setEmail(e.target.value)}
                           className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 bg-white text-slate-900 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all hover:border-slate-300"
                           placeholder="name@company.com"
                           required
                        />
                     </div>
                  </div>

                  <button
                     type="submit"
                     disabled={isLoading}
                     className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-800 text-white font-bold rounded-xl hover:from-blue-700 hover:to-blue-900 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                     {isLoading ? (
                        <span className="flex items-center justify-center gap-2">
                           <span className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></span>
                           Sending...
                        </span>
                     ) : 'Send Reset Instructions'}
                  </button>
               </form>
            )}
         </div>
      </div>
   );
};

const ResetPasswordScreen: React.FC<{ token: string; onComplete: () => void }> = ({ token, onComplete }) => {
   const [password, setPassword] = useState('');
   const [confirmPassword, setConfirmPassword] = useState('');
   const [isLoading, setIsLoading] = useState(false);
   const [error, setError] = useState('');
   const [success, setSuccess] = useState(false);

   const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (password !== confirmPassword) {
         setError('Passwords do not match');
         return;
      }

      setIsLoading(true);
      setError('');
      try {
         await authAPI.resetPassword(token, password);
         setSuccess(true);
         setTimeout(onComplete, 2000); // Redirect to login after 2s
      } catch (err: any) {
         setError(err.response?.data?.detail || 'Failed to reset password. Link may be expired.');
      } finally {
         setIsLoading(false);
      }
   };

   return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden">
         {/* Background decoration */}
         <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary-500/5 rounded-full blur-3xl"></div>
         </div>

         <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 relative z-10 border border-white/20">
            <div className="text-center mb-8">
               <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-100">
                  <Lock className="w-8 h-8 text-blue-600" />
               </div>
               <h2 className="text-2xl font-bold text-slate-900">Set New Password</h2>
               <p className="text-slate-500 mt-2">Choose a strong password for your account.</p>
            </div>

            {success ? (
               <div className="text-center">
                  <div className="bg-emerald-50 text-emerald-700 p-6 rounded-xl mb-6 border border-emerald-100">
                     <CheckCircle2 className="w-10 h-10 mx-auto mb-3 text-emerald-600" />
                     <p className="font-bold text-lg">Password Updated</p>
                     <p className="text-sm mt-1 opacity-90">Redirecting to secure login...</p>
                  </div>
               </div>
            ) : (
               <form onSubmit={handleSubmit} className="space-y-5">
                  {error && (
                     <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                        <p className="font-medium">{error}</p>
                     </div>
                  )}

                  <div>
                     <label className="block text-sm font-semibold text-slate-700 mb-2">New Password</label>
                     <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-slate-200 bg-white text-slate-900 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all hover:border-slate-300"
                        placeholder="••••••••"
                        required
                        minLength={8}
                     />
                  </div>

                  <div>
                     <label className="block text-sm font-semibold text-slate-700 mb-2">Confirm Password</label>
                     <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-slate-200 bg-white text-slate-900 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all hover:border-slate-300"
                        placeholder="••••••••"
                        required
                     />
                  </div>

                  <button
                     type="submit"
                     disabled={isLoading}
                     className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-800 text-white font-bold rounded-xl hover:from-blue-700 hover:to-blue-900 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none mt-2"
                  >
                     {isLoading ? (
                        <span className="flex items-center justify-center gap-2">
                           <span className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></span>
                           Updating...
                        </span>
                     ) : 'Update Password'}
                  </button>
               </form>
            )}
         </div>
      </div>
   );
};

const currencySymbols: any = { NGN: '₦', USD: '$', GBP: '£', EUR: '€', ZAR: 'R', KES: 'KSh', GHS: '₵', CAD: 'C$' };

const SignUpScreen: React.FC<{ onSignUp: (data: { sector: string }) => void; onSwitchToLogin: () => void; selectedPlan?: PricingPlan; onContentPage: (page: ContentPageType) => void; onBack: () => void }> = ({ onSignUp, onSwitchToLogin, selectedPlan, onContentPage, onBack }) => {
   const [formData, setFormData] = useState({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      jobTitle: '',
      department: '',
      company: '',
      sector: '',
      companySize: '',
      website: '',
      country: '',
      monthlyVolume: '',
      baseCurrency: 'NGN',
      reconCurrencies: [] as string[],
      address: '',
      referralSource: '',
      useCase: [] as string[],
      password: '',
      confirmPassword: '',
      agreedToTerms: false
   });

   const [showPassword, setShowPassword] = useState(false);
   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
   const [touched, setTouched] = useState({
      email: false,
      password: false,
      confirmPassword: false,
      sector: false
   });
   const [errors, setErrors] = useState({
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      sector: '',
      company: '',
      companySize: ''
   });
   const [step, setStep] = useState(1);
   const [apiError, setApiError] = useState('');
   const [isLoading, setIsLoading] = useState(false);

   const generateStrongPassword = () => {
      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*";
      let pass = "";
      // Ensure strong complexity
      pass += "A"; pass += "a"; pass += "1"; pass += "!";
      for (let i = 0; i < 12; i++) {
         pass += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      pass = pass.split('').sort(() => 0.5 - Math.random()).join('');

      setFormData(prev => ({ ...prev, password: pass, confirmPassword: pass }));
      setErrors(prev => ({ ...prev, password: '', confirmPassword: '' }));
      setTouched(prev => ({ ...prev, password: true, confirmPassword: true }));
      setShowPassword(true);
      setShowConfirmPassword(true);
   };

   const passwordValidation = validatePassword(formData.password);
   const isEmailValid = validateEmail(formData.email);

   const handleInputChange = (field: string, value: string) => {
      setFormData(prev => ({ ...prev, [field]: value }));

      // Validate on change if field has been touched
      if (field === 'email' && touched.email) {
         setErrors(prev => ({
            ...prev,
            email: validateEmail(value) ? '' : 'Please enter a valid email address'
         }));
      }

      if (field === 'sector' && touched.sector) {
         setErrors(prev => ({
            ...prev,
            sector: value ? '' : 'Please select your sector'
         }));
      }

      if (field === 'confirmPassword' && touched.confirmPassword) {
         setErrors(prev => ({
            ...prev,
            confirmPassword: value === formData.password ? '' : 'Passwords do not match'
         }));
      }

      // Also validate confirmPassword when password changes
      if (field === 'password' && touched.confirmPassword && formData.confirmPassword) {
         setErrors(prev => ({
            ...prev,
            confirmPassword: formData.confirmPassword === value ? '' : 'Passwords do not match'
         }));
      }
   };

   const handleMultiSelect = (field: string, value: string) => {
      setFormData(prev => {
         const list = (prev as any)[field] || [];
         if (list.includes(value)) {
            return { ...prev, [field]: list.filter((item: string) => item !== value) };
         }
         return { ...prev, [field]: [...list, value] };
      });
   };

   const currencySymbols: any = {
      NGN: '₦',
      USD: '$',
      GBP: '£',
      EUR: '€',
      ZAR: 'R',
      KES: 'KSh',
      GHS: '₵',
      CAD: 'C$'
   };

   const handleBlur = (field: 'email' | 'password' | 'confirmPassword' | 'sector') => {
      setTouched(prev => ({ ...prev, [field]: true }));

      if (field === 'email') {
         setErrors(prev => ({
            ...prev,
            email: validateEmail(formData.email) ? '' : 'Please enter a valid email address'
         }));
      }

      if (field === 'sector') {
         setErrors(prev => ({
            ...prev,
            sector: formData.sector ? '' : 'Please select your sector'
         }));
      }

      if (field === 'confirmPassword') {
         setErrors(prev => ({
            ...prev,
            confirmPassword: formData.confirmPassword === formData.password ? '' : 'Passwords do not match'
         }));
      }
   };

   const handleNext = (e: React.FormEvent) => {
      e.preventDefault();
      setApiError('');

      // Validation Logic per step
      let stepValid = true;
      const stepErrors: any = {};

      if (step === 1) { // Personal
         if (!formData.firstName) stepErrors.firstName = true;
         if (!formData.lastName) stepErrors.lastName = true;
         if (!validateEmail(formData.email)) {
            stepErrors.email = 'Invalid email';
            setTouched(prev => ({ ...prev, email: true }));
         }
      } else if (step === 2) { // Organization
         if (!formData.company) stepErrors.company = true;
         if (!formData.companySize) stepErrors.companySize = true;
         if (!formData.sector) {
            stepErrors.sector = 'Required';
            setTouched(prev => ({ ...prev, sector: true }));
         }
      } else if (step === 3) { // Security
         if (!passwordValidation.isValid) {
            setTouched(prev => ({ ...prev, password: true }));
            stepValid = false;
         }
         if (formData.password !== formData.confirmPassword) {
            setTouched(prev => ({ ...prev, confirmPassword: true }));
            stepValid = false;
         }
      }

      // Check if any required fields are empty for the current step
      // (Simplified check for brevity, in real app would match specific fields)

      if (Object.keys(stepErrors).length === 0 && stepValid) {
         if (step < 3) setStep(s => s + 1);
         else submitFinal();
      } else {
         // Trigger touched to show errors
         setTouched(prev => ({ ...prev, email: true, password: true, confirmPassword: true, sector: true }));
      }
   };

   const submitFinal = async () => {
      setIsLoading(true);
      setApiError('');
      try {
         const payload = {
            ...formData,
            useCase: Array.isArray(formData.useCase) ? formData.useCase.join(',') : formData.useCase
         };
         await onSignUp(payload as any);
      } catch (error: any) {
         console.error('Registration API Error:', error);
         setApiError(error.response?.data?.message || error.response?.data?.detail || error.message || 'Registration failed.');
      } finally {
         setIsLoading(false);
      }
   };

   const isFormValid =
      isEmailValid &&
      passwordValidation.isValid &&
      formData.sector &&
      formData.firstName &&
      formData.lastName &&
      formData.company &&
      formData.companySize;

   return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden transition-colors duration-500">
         {/* Animated background elements */}
         {/* MATRIX BACKGROUND EFFECT-SIGNUP */}

         <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-white">
            {/* Matrix Data Rain */}
            <div className="absolute inset-x-0 top-0 h-full transition-colors duration-1000 opacity-[0.08] pointer-events-none flex justify-around overflow-hidden text-emerald-600">
               {[...Array(40)].map((_, i) => (
                  <div key={i} className="flex flex-col gap-2 animate-matrix-rain" style={{ animationDuration: `${5 + Math.random() * 15} s`, animationDelay: `${Math.random() * 10} s` }}>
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
            <div className="absolute inset-0 opacity-[0.03] bg-[size:50px_50px] bg-[linear-gradient(to_right,#000_1px,transparent_1px),linear-gradient(to_bottom,#000_1px,transparent_1px)] animate-grid-flow bg-emerald-500/5"></div>

            {/* Subtle Scanning Beam */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-500/10 to-transparent h-2 w-full animate-scan"></div>
         </div>


         <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center relative z-10">
            {/* Left side-Branding */}
            <div className="hidden lg:flex flex-col justify-center text-slate-900 p-12">
               <div className="mb-10">
                  <div className="h-20 flex items-center mb-6">
                     <img src="/assets/logos/logo-blue.png" alt="INSIGHT Logo" className="h-full object-contain rounded-xl" />
                  </div>
                  <h1 className="text-4xl font-bold mb-3 text-slate-900">
                     Start with INSIGHT
                  </h1>
                  <p className="text-lg text-slate-500 leading-relaxed">
                     Get AI-powered financial intelligence in minutes. No credit card required.
                  </p>
               </div>

               <div className="space-y-3">
                  <div className="flex items-center gap-3">
                     <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-white" />
                     </div>
                     <span className="text-sm text-slate-600">14-day free trial, no commitment</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-white" />
                     </div>
                     <span className="text-sm text-slate-600">Bank-grade security & compliance</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-white" />
                     </div>
                     <span className="text-sm text-slate-600">Setup in under 5 minutes</span>
                  </div>
               </div>
            </div>

            {/* Right side-Form */}
            <div className="bg-white rounded-2xl shadow-2xl p-8 lg:p-10 backdrop-blur-xl border border-white/20">
               <div className="flex flex-col items-center mb-6">
                  {/* Progress Bar */}
                  <div className="w-full max-w-xs mb-8">
                     <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                        <span className={step >= 1 ? 'text-emerald-600' : ''}>Personal</span>
                        <span className={step >= 2 ? 'text-emerald-600' : ''}>Organization</span>
                        <span className={step >= 3 ? 'text-emerald-600' : ''}>Security</span>
                     </div>
                     <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 transition-all duration-500 ease-out" style={{ width: `${(step / 3) * 100}%` }}></div>
                     </div>
                  </div>

                  <div className="lg:hidden h-14 flex items-center justify-center mb-4">
                     <img src="/assets/logos/logo-blue.png" alt="INSIGHT Logo" className="h-full object-contain" />
                  </div>
                  <div className="flex items-center gap-3 mb-2">
                     {step > 1 && (
                        <button onClick={() => setStep(s => s - 1)} className="p-2 -ml-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors">
                           <ChevronLeft className="w-6 h-6" />
                        </button>
                     )}
                     {step === 1 && (
                        <button onClick={onBack} className="p-2 -ml-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors">
                           <ChevronLeft className="w-6 h-6" />
                        </button>
                     )}
                     <h2 className="text-3xl font-bold text-slate-900">
                        {step === 1 && 'Who are you?'}
                        {step === 2 && 'Workplace'}
                        {step === 3 && 'Secure Account'}
                     </h2>
                  </div>
                  <p className="text-slate-500">Step {step} of 3</p>
               </div>


               <form onSubmit={handleNext} className="space-y-4">
                  {step === 1 && (
                     <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="grid md:grid-cols-2 gap-4">
                           <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-1.5">First Name</label>
                              <input
                                 type="text"
                                 value={formData.firstName}
                                 onChange={(e) => handleInputChange('firstName', e.target.value)}
                                 className="w-full px-4 py-2.5 border-2 border-slate-200 bg-white text-slate-900 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all hover:border-slate-300"
                                 placeholder="John"
                                 required
                              />
                              {errors.firstName && (
                                 <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-3 h-3" />
                                    {errors.firstName}
                                 </p>
                              )}
                           </div>
                           <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Last Name</label>
                              <input
                                 type="text"
                                 value={formData.lastName}
                                 onChange={(e) => handleInputChange('lastName', e.target.value)}
                                 className="w-full px-4 py-2.5 border-2 border-slate-200 bg-white text-slate-900 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all hover:border-slate-300"
                                 placeholder="Doe"
                                 required
                              />
                              {errors.lastName && (
                                 <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-3 h-3" />
                                    {errors.lastName}
                                 </p>
                              )}
                           </div>
                        </div>

                        <div>
                           <label className="block text-sm font-semibold text-slate-700 mb-1.5">Work Email</label>
                           <div className="relative">
                              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                              <input
                                 type="email"
                                 value={formData.email}
                                 onChange={(e) => handleInputChange('email', e.target.value)}
                                 onBlur={() => handleBlur('email')}
                                 className={`w-full pl-12 pr-12 py-2.5 border-2 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all hover:border-slate-300 bg-white text-slate-900 ${errors.email ? 'border-red-300 focus:border-red-500' :
                                    touched.email && isEmailValid ? 'border-emerald-300 focus:border-emerald-500' :
                                       'border-slate-200 focus:border-primary-500'
                                    } `}
                                 placeholder="name@company.com"
                                 required
                              />
                              {touched.email && (
                                 <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                    {isEmailValid ? (
                                       <Check className="w-5 h-5 text-emerald-500" />
                                    ) : (
                                       <X className="w-5 h-5 text-red-500" />
                                    )}
                                 </div>
                              )}
                           </div>
                           {errors.email && (
                              <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                                 <AlertCircle className="w-3 h-3" />
                                 {errors.email}
                              </p>
                           )}
                        </div>

                        <div>
                           <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone Number</label>
                           <input
                              type="tel"
                              value={formData.phone}
                              onChange={(e) => handleInputChange('phone', e.target.value)}
                              className="w-full px-4 py-2.5 border-2 border-slate-200 bg-white text-slate-900 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all hover:border-slate-300"
                              placeholder="+1 (555) 000-0000"
                           />
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                           <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Job Title</label>
                              <input
                                 type="text"
                                 value={formData.jobTitle}
                                 onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                                 className="w-full px-4 py-2.5 border-2 border-slate-200 bg-white text-slate-900 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all hover:border-slate-300"
                                 placeholder="Senior Analyst"
                              />
                           </div>
                           <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Department</label>
                              <input
                                 type="text"
                                 value={formData.department}
                                 onChange={(e) => handleInputChange('department', e.target.value)}
                                 className="w-full px-4 py-2.5 border-2 border-slate-200 bg-white text-slate-900 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all hover:border-slate-300"
                                 placeholder="Finance"
                              />
                           </div>
                        </div>
                     </div>
                  )}

                  {step === 2 && (
                     <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="grid md:grid-cols-2 gap-4">
                           <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Company</label>
                              <div className="relative">
                                 <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                 <input
                                    type="text"
                                    value={formData.company}
                                    onChange={(e) => handleInputChange('company', e.target.value)}
                                    className="w-full pl-9 pr-3 py-2.5 border-2 border-slate-200 bg-white text-slate-900 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all hover:border-slate-300"
                                    placeholder="Acme Corp"
                                    required
                                 />
                              </div>
                              {errors.company && (
                                 <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-3 h-3" />
                                    {errors.company}
                                 </p>
                              )}
                           </div>
                           <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Size</label>
                              <div className="relative">
                                 <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 z-10" />
                                 <select
                                    value={formData.companySize}
                                    onChange={(e) => handleInputChange('companySize', e.target.value)}
                                    className="w-full pl-9 pr-3 py-2.5 border-2 border-slate-200 bg-white text-slate-900 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none appearance-none transition-all hover:border-slate-300 cursor-pointer"
                                    required
                                 >
                                    <option value="">Select size</option>
                                    <option value="1-10">1-10 emp</option>
                                    <option value="11-50">11-50 emp</option>
                                    <option value="51-200">51-200 emp</option>
                                    <option value="201-1k">201-1k emp</option>
                                    <option value="1k-5k">1k-5k emp</option>
                                    <option value="5k-10k">5k-10k emp</option>
                                    <option value="10k+">10k+ emp</option>
                                 </select>
                              </div>
                              {errors.companySize && (
                                 <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-3 h-3" />
                                    {errors.companySize}
                                 </p>
                              )}
                           </div>
                        </div>

                        <div>
                           <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                              Sector <span className="text-red-600">*</span>
                           </label>
                           <div className="relative">
                              <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 z-10" />
                              <select
                                 value={formData.sector}
                                 onChange={(e) => handleInputChange('sector', e.target.value)}
                                 onBlur={() => handleBlur('sector')}
                                 className={`w-full pl-12 pr-4 py-2.5 border-2 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none appearance-none transition-all hover:border-slate-300 bg-white text-slate-900 cursor-pointer ${errors.sector ? 'border-red-300 focus:border-red-500' : 'border-slate-200 focus:border-primary-500'}`}
                                 required
                              >
                                 <option value="">Select your sector</option>
                                 <option value="banking">Banking & Financial Services</option>
                                 <option value="fintech">Fintech & Payment Solutions</option>
                                 <option value="insurance">Insurance & InsurTech</option>
                                 <option value="capital_markets">Capital Markets & Asset Mgmt</option>
                                 <option value="audit_firm">Auditing & Consulting</option>
                                 <option value="government">Government & Public Sector</option>
                                 <option value="telecom">Telecommunications</option>
                                 <option value="energy">Energy, Oil & Gas</option>
                                 <option value="retail">Retail & E-commerce</option>
                                 <option value="logistics">Logistics & Supply Chain</option>
                                 <option value="healthcare">Healthcare & Pharma</option>
                                 <option value="education">Education</option>
                                 <option value="manufacturing">Manufacturing</option>
                                 <option value="other">Other</option>
                              </select>
                           </div>
                           {errors.sector ? (
                              <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                                 <AlertCircle className="w-3 h-3" />
                                 {errors.sector}
                              </p>
                           ) : (
                              <p className="text-[10px] text-slate-500 mt-1 ml-1 uppercase tracking-wider font-bold">Admin account provides sector-wide management</p>
                           )}
                        </div>



                        <div className="pt-4 border-t border-slate-100 mt-4">
                           <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Location & Presence</h4>
                           <div className="grid md:grid-cols-2 gap-4 mb-4">
                              <div>
                                 <label className="block text-sm font-semibold text-slate-700 mb-1.5">Website</label>
                                 <div className="relative">
                                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input
                                       type="text"
                                       value={formData.website}
                                       onChange={(e) => handleInputChange('website', e.target.value)}
                                       onBlur={(e) => {
                                          let val = e.target.value.trim();
                                          if (val && !val.match(/^https?:\/\//)) {
                                             val = 'https://' + val;
                                             handleInputChange('website', val);
                                          }
                                       }}
                                       className="w-full pl-10 pr-4 py-2.5 border-2 border-slate-200 bg-white text-slate-900 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all hover:border-slate-300"
                                       placeholder="example.com"
                                    />
                                 </div>
                              </div>
                              <div>
                                 <label className="block text-sm font-semibold text-slate-700 mb-1.5">Country</label>
                                 <select
                                    value={formData.country}
                                    onChange={(e) => handleInputChange('country', e.target.value)}
                                    className="w-full px-4 py-2.5 border-2 border-slate-200 bg-white text-slate-900 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none appearance-none transition-all hover:border-slate-300 cursor-pointer"
                                 >
                                    <option value="">Select Country</option>
                                    {COUNTRIES.map((c) => (
                                       <option key={c.code} value={c.code}>{c.name}</option>
                                    ))}
                                 </select>
                              </div>
                           </div>
                           <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Business Headquarters Address</label>
                              <textarea
                                 value={formData.address}
                                 onChange={(e) => handleInputChange('address', e.target.value)}
                                 className="w-full px-4 py-2.5 border-2 border-slate-200 bg-white text-slate-900 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all hover:border-slate-300 min-h-[80px]"
                                 placeholder="123 Financial District, Lagos"
                              />
                           </div>
                        </div>

                        {/* Financial Profile */}
                        <div className="pt-4 border-t border-slate-100 mt-4">
                           <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Financial Profile</h4>

                           <div className="grid md:grid-cols-2 gap-4 mb-4">
                              <div>
                                 <label className="block text-sm font-semibold text-slate-700 mb-1.5">Base Currency (Reporting)</label>
                                 <select
                                    value={formData.baseCurrency}
                                    onChange={(e) => handleInputChange('baseCurrency', e.target.value)}
                                    className="w-full px-4 py-2.5 border-2 border-slate-200 bg-white text-slate-900 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                                 >
                                    <option value="NGN">NGN - Nigerian Naira</option>
                                    <option value="USD">USD - US Dollar</option>
                                    <option value="GBP">GBP - British Pound</option>
                                    <option value="EUR">EUR - Euro</option>
                                    <option value="ZAR">ZAR - South African Rand</option>
                                 </select>
                              </div>
                              <div>
                                 <label className="block text-sm font-semibold text-slate-700 mb-1.5">Est. Monthly Volume</label>
                                 <select
                                    value={formData.monthlyVolume}
                                    onChange={(e) => handleInputChange('monthlyVolume', e.target.value)}
                                    className="w-full px-4 py-2.5 border-2 border-slate-200 bg-white text-slate-900 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none appearance-none transition-all hover:border-slate-300 cursor-pointer"
                                 >
                                    <option value="">Select Volume Range</option>
                                    <option value="<1m">&lt; {currencySymbols[formData.baseCurrency] || '$'}1M / mo</option>
                                    <option value="1m-50m">{currencySymbols[formData.baseCurrency] || '$'}1M - {currencySymbols[formData.baseCurrency] || '$'}50M / mo</option>
                                    <option value="50m-500m">{currencySymbols[formData.baseCurrency] || '$'}50M - {currencySymbols[formData.baseCurrency] || '$'}500M / mo</option>
                                    <option value="500m-10b">{currencySymbols[formData.baseCurrency] || '$'}500M - {currencySymbols[formData.baseCurrency] || '$'}10B / mo</option>
                                    <option value="10b-100b">{currencySymbols[formData.baseCurrency] || '$'}10B - {currencySymbols[formData.baseCurrency] || '$'}100B / mo</option>
                                    <option value="100b-1t">{currencySymbols[formData.baseCurrency] || '$'}100B - {currencySymbols[formData.baseCurrency] || '$'}1T / mo</option>
                                    <option value="1t+">{currencySymbols[formData.baseCurrency] || '$'}1T+ / mo</option>
                                 </select>
                              </div>
                           </div>

                           <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-2">Reconciliation Currencies</label>
                              <div className="flex flex-wrap gap-2">
                                 {['NGN', 'USD', 'GBP', 'EUR', 'ZAR', 'KES', 'GHS', 'CAD'].map(curr => (
                                    <button
                                       key={curr}
                                       type="button"
                                       onClick={() => handleMultiSelect('reconCurrencies', curr)}
                                       className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all ${(formData.reconCurrencies || []).includes(curr)
                                          ? 'bg-emerald-500 border-emerald-500 text-white shadow-md'
                                          : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-300'
                                          }`}
                                    >
                                       {curr}
                                    </button>
                                 ))}
                              </div>
                              <p className="text-[10px] text-slate-400 mt-2">Select all currencies you process transactions in.</p>
                           </div>
                        </div>

                        {/* Goals & Referral */}
                        <div className="grid md:grid-cols-2 gap-4 pt-4 border-t border-slate-100 mt-4">
                           <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-2">Primary Goals (Select Multiple)</label>
                              <div className="flex flex-wrap gap-2">
                                 {[
                                    { id: 'recon', label: 'Reconciliation' },
                                    { id: 'compliance', label: 'Compliance & AML' },
                                    { id: 'fraud', label: 'Fraud Detection' },
                                    { id: 'analytics', label: 'Analytics' },
                                    { id: 'audit', label: 'Audit Readiness' },
                                    { id: 'treasury', label: 'Treasury Mgmt' },
                                    { id: 'ops', label: 'Payment Ops' },
                                    { id: 'integration', label: 'Integration' },
                                    { id: 'cost', label: 'Cost Reduction' },
                                    { id: 'other', label: 'Other' }
                                 ].map(goal => (
                                    <button
                                       key={goal.id}
                                       type="button"
                                       onClick={() => handleMultiSelect('useCase', goal.id)}
                                       className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all ${((formData.useCase as any) || []).includes(goal.id)
                                          ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                                          : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
                                          }`}
                                    >
                                       {goal.label}
                                    </button>
                                 ))}
                              </div>
                           </div>
                           <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-1.5">How did you hear about us?</label>
                              <select
                                 value={formData.referralSource}
                                 onChange={(e) => handleInputChange('referralSource', e.target.value)}
                                 className="w-full px-4 py-2.5 border-2 border-slate-200 bg-white text-slate-900 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                              >
                                 <option value="">Select Source</option>
                                 <option value="linkedin">LinkedIn</option>
                                 <option value="google">Google Search</option>
                                 <option value="referral">Friend / Colleague</option>
                                 <option value="event">Event / Conference</option>
                                 <option value="blog">Blog / Article</option>
                                 <option value="other">Other</option>
                              </select>
                           </div>
                        </div>
                     </div>
                  )}

                  {
                     step === 3 && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                           <div>
                              <div className="flex justify-between items-center mb-1.5">
                                 <label className="block text-sm font-semibold text-slate-700">Password</label>
                                 <button
                                    type="button"
                                    onClick={generateStrongPassword}
                                    className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1.5 bg-emerald-50 px-2 py-1 rounded-md transition-colors"
                                 >
                                    <Wand2 className="w-3.5 h-3.5" />
                                    Auto-Suggest Strong Password
                                 </button>
                              </div>
                              <div className="relative">
                                 <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={formData.password}
                                    onChange={(e) => handleInputChange('password', e.target.value)}
                                    onBlur={() => handleBlur('password')}
                                    className="w-full px-4 pr-12 py-2.5 border-2 border-slate-200 bg-white text-slate-900 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all hover:border-slate-300"
                                    placeholder="••••••••"
                                    required
                                 />
                                 <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                 >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                 </button>
                              </div>

                              {/* Password Strength Indicator */}
                              {formData.password && (
                                 <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 p-3 bg-slate-50 rounded-lg">
                                    {[
                                       { key: 'hasMinLength', label: '8+ characters' },
                                       { key: 'hasUpperCase', label: 'Uppercase' },
                                       { key: 'hasLowerCase', label: 'Lowercase' },
                                       { key: 'hasNumber', label: 'Number' },
                                       { key: 'hasSpecialChar', label: 'Special char' }
                                    ].map((item) => (
                                       <div key={item.key} className="flex items-center gap-2 text-[10px] uppercase font-bold">
                                          <div className={`w-1.5 h-1.5 rounded-full ${(passwordValidation as any)[item.key] ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-300'} `} />
                                          <span className={(passwordValidation as any)[item.key] ? 'text-emerald-600' : 'text-slate-500'}>
                                             {item.label}
                                          </span>
                                       </div>
                                    ))}
                                 </div>
                              )}
                              {errors.password && (
                                 <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-3 h-3" />
                                    {errors.password}
                                 </p>
                              )}
                           </div>

                           <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Confirm Password</label>
                              <div className="relative">
                                 <input
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    value={formData.confirmPassword}
                                    onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                                    onBlur={() => handleBlur('confirmPassword')}
                                    className={`w-full px-4 pr-12 py-2.5 border-2 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all hover:border-slate-300 bg-white text-slate-900 ${errors.confirmPassword ? 'border-red-300 focus:border-red-500' : 'border-slate-200 focus:border-primary-500'
                                       } `}
                                    placeholder="••••••••"
                                    required
                                 />
                                 <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                 >
                                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                 </button>
                              </div>
                              {errors.confirmPassword && (
                                 <p className="text-xs text-red-600 dark:text-red-400 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-3 h-3" />
                                    {errors.confirmPassword}
                                 </p>
                              )}
                           </div>

                           <div className="pt-2 border-t border-slate-100 mt-2">
                              <label className="flex items-start gap-3 cursor-pointer group">
                                 <div className="relative flex items-center mt-0.5">
                                    <input
                                       type="checkbox"
                                       checked={formData.agreedToTerms}
                                       onChange={(e) => setFormData({ ...formData, agreedToTerms: e.target.checked })}
                                       className="peer appearance-none w-5 h-5 border-2 border-slate-300 rounded-md checked:bg-emerald-500 checked:border-emerald-500 transition-all cursor-pointer bg-white"
                                    />
                                    <Check className="w-3.5 h-3.5 text-white absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" />
                                 </div>
                                 <div className="text-xs text-slate-600 leading-relaxed">
                                    I agree to the <button type="button" className="text-emerald-600 font-bold hover:underline">Terms of Service</button> and <button type="button" className="text-emerald-600 font-bold hover:underline">Privacy Policy</button>.
                                    I acknowledge that I am authorized to create this organization account.
                                 </div>
                              </label>
                           </div>
                        </div>
                     )
                  }

                  {/* API Error Display */}
                  {
                     apiError && (
                        <div className="p-4 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/30 rounded-xl flex items-start gap-3">
                           <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                           <div className="flex-1">
                              <p className="text-sm font-medium text-red-900 dark:text-red-300">Registration Error</p>
                              <p className="text-sm text-red-700 dark:text-red-400 mt-1">{apiError}</p>
                           </div>
                        </div>
                     )
                  }

                  <button
                     type="submit"
                     disabled={isLoading || (step === 3 && !formData.agreedToTerms)}
                     className="w-full py-4 bg-gradient-to-r from-primary-600 to-primary-800 dark:from-primary-500 dark:to-primary-700 text-white font-bold rounded-xl hover:from-primary-700 hover:to-primary-900 dark:hover:from-primary-600 dark:hover:to-primary-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none mt-2"
                  >
                     {step === 3 ? 'Create Admin Account' : 'Continue'}
                  </button>



                  <div className="text-center pt-4 border-t border-slate-100 dark:border-slate-800">
                     <button
                        type="button"
                        onClick={onSwitchToLogin}
                        className="text-sm text-slate-600 dark:text-slate-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium"
                     >
                        Already have an account? <span className="text-primary-600 dark:text-primary-400 font-bold">Sign in</span>
                     </button>
                  </div>
               </form >
            </div >
         </div >
      </div >
   );
};

const AuthScreen: React.FC<{ onAuthResponse: (res: any) => Promise<void>; onSwitchToSignUp: () => void; onContentPage: (page: ContentPageType) => void; onBack: () => void; onForgotPassword: () => void }> = ({ onAuthResponse, onSwitchToSignUp, onContentPage, onBack, onForgotPassword }) => {
   const [isSocialLoading, setIsSocialLoading] = useState<string | null>(null);
   const [formData, setFormData] = useState({ email: '', password: '' });
   const [isLoading, setIsLoading] = useState(false);
   const [error, setError] = useState('');
   const [rememberMe, setRememberMe] = useState(false);
   const [showPassword, setShowPassword] = useState(false);

   const handleSocialLogin = async (provider: 'google' | 'github') => {
      setIsSocialLoading(provider);
      setError('');
      try {
         // STRICT:For simulation, we require the user to enter their email in the form
         // so we can check if that specific email exists in the DB.
         if (!formData.email) {
            throw new Error('Please enter your email to simulate social login verification.');
         }
         const emailToUse = formData.email;
         const response = await authAPI.socialLogin(provider, emailToUse);
         await onAuthResponse(response);
      } catch (err: any) {
         setError(err.response?.data?.detail || err.message || 'Social login failed');
      } finally {
         setIsSocialLoading(null);
      }
   };

   const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsLoading(true);
      setError('');

      try {
         const response = await authAPI.login(formData.email, formData.password, rememberMe);
         await onAuthResponse(response);
      } catch (err: any) {
         setError(err.response?.data?.detail || err.message || 'Login failed');
      } finally {
         setIsLoading(false);
      }
   };

   return (
      <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex items-center justify-center p-4 relative overflow-hidden transition-colors duration-500">
         {/* Animated background elements */}
         {/* MATRIX BACKGROUND EFFECT-LOGIN */}

         <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-white">
            {/* Matrix Data Rain */}
            <div className="absolute inset-x-0 top-0 h-full transition-colors duration-1000 opacity-[0.08] pointer-events-none flex justify-around overflow-hidden text-emerald-600">
               {[...Array(40)].map((_, i) => (
                  <div key={i} className="flex flex-col gap-2 animate-matrix-rain" style={{ animationDuration: `${5 + Math.random() * 15} s`, animationDelay: `${Math.random() * 10} s` }}>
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
            <div className="absolute inset-0 opacity-[0.03] bg-[size:50px_50px] bg-[linear-gradient(to_right,#000_1px,transparent_1px),linear-gradient(to_bottom,#000_1px,transparent_1px)] animate-grid-flow bg-emerald-500/5"></div>

            {/* Subtle Scanning Beam */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-500/10 to-transparent h-2 w-full animate-scan"></div>
         </div>

         <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center relative z-10">
            {/* Left side-Branding */}
            <div className="hidden lg:flex flex-col justify-center text-slate-900 p-12">
               <div className="mb-10">
                  <div className="h-20 flex items-center mb-6">
                     <img src="/assets/logos/logo-blue.png" alt="INSIGHT Logo" className="h-full object-contain rounded-xl" />
                  </div>
                  <h1 className="text-4xl font-bold mb-3 text-slate-900">
                     Welcome Back
                  </h1>
                  <p className="text-lg text-slate-500 leading-relaxed">
                     Continue monitoring your financial intelligence.
                  </p>
               </div>

               <div className="space-y-3">
                  <div className="flex items-center gap-3">
                     <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-white" />
                     </div>
                     <span className="text-sm text-slate-600">Secure multi-factor authentication</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-white" />
                     </div>
                     <span className="text-sm text-slate-600">Real-time transaction monitoring</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-white" />
                     </div>
                     <span className="text-sm text-slate-600">AI-powered anomaly detection</span>
                  </div>
               </div>
            </div>

            {/* Right side-Form */}
            <div className="bg-white rounded-2xl shadow-2xl p-8 lg:p-10 backdrop-blur-xl border border-white/20">
               <div className="flex flex-col items-center mb-8">
                  <div className="lg:hidden h-14 flex items-center justify-center mb-4">
                     <img src="/assets/logos/logo-blue.png" alt="INSIGHT Logo" className="h-full object-contain" />
                  </div>
                  <div className="flex items-center gap-3 mb-2">
                     <button onClick={onBack} className="p-2 -ml-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors">
                        <ChevronLeft className="w-6 h-6" />
                     </button>
                     <h2 className="text-3xl font-bold text-slate-900">Sign In</h2>
                  </div>
                  <p className="text-slate-500">Access your INSIGHT workspace</p>
               </div>

               {/* Error Message */}
               {error && (
                  <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                     <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                     <div className="flex-1">
                        <p className="text-sm font-medium text-red-900">Login Failed</p>
                        <p className="text-sm text-red-700 mt-1">{error}</p>
                     </div>
                  </div>
               )}

               <form className="space-y-5" onSubmit={handleSubmit}>
                  <div>
                     <label className="block text-sm font-semibold text-slate-700 mb-2">User ID or Email</label>
                     <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                           type="text"
                           value={formData.email}
                           onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                           className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 bg-white text-slate-900 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all hover:border-slate-300"
                           placeholder="ID (e.g., admin_001) or email"
                           required
                        />
                     </div>
                  </div>

                  <div>
                     <div className="flex items-center justify-between mb-2">
                        <label className="block text-sm font-semibold text-slate-700">Password</label>
                        <button type="button" onClick={onForgotPassword} className="text-xs font-medium text-emerald-600 hover:text-emerald-700">Forgot password?</button>
                     </div>
                     <div className="relative">
                        <input
                           type={showPassword ? 'text' : 'password'}
                           value={formData.password}
                           onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                           className="w-full px-4 py-3 pr-12 border-2 border-slate-200 bg-white text-slate-900 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all hover:border-slate-300"
                           placeholder="••••••••"
                        />
                        <button
                           type="button"
                           onClick={() => setShowPassword(!showPassword)}
                           className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                        >
                           {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                     </div>
                  </div>

                  <div className="flex items-center">
                     <input
                        type="checkbox"
                        id="remember"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-2 focus:ring-emerald-500"
                     />
                     <label htmlFor="remember" className="ml-2 text-sm text-slate-600">
                        Remember me for 30 days
                     </label>
                  </div>

                  <button
                     type="submit"
                     disabled={isLoading}
                     className="w-full py-4 bg-gradient-to-r from-emerald-600 to-emerald-800 text-white font-semibold rounded-xl hover:from-emerald-700 hover:to-emerald-900 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                     {isLoading ? (
                        <span className="flex items-center justify-center gap-2">
                           <span className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></span>
                           Signing in...
                        </span>
                     ) : (
                        'Sign In to Dashboard'
                     )}
                  </button>

                  <div className="relative my-6">
                     <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-slate-200"></div>
                     </div>
                     <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-white px-3 text-slate-500 font-medium">Or continue with</span>
                     </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                     <button
                        type="button"
                        onClick={() => handleSocialLogin('github')}
                        disabled={!!isSocialLoading}
                        className="py-3 bg-white border-2 border-slate-200 text-slate-700 font-medium rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                     >
                        {isSocialLoading === 'github' ? (
                           <span className="animate-spin w-5 h-5 border-2 border-slate-500 border-t-transparent rounded-full"></span>
                        ) : (
                           <>
                              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                 <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                              </svg>
                              GitHub
                           </>
                        )}
                     </button>
                     <button
                        type="button"
                        onClick={() => handleSocialLogin('google')}
                        disabled={!!isSocialLoading}
                        className="py-3 bg-white border-2 border-slate-200 text-slate-700 font-medium rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                     >
                        {isSocialLoading === 'google' ? (
                           <span className="animate-spin w-5 h-5 border-2 border-slate-500 border-t-transparent rounded-full"></span>
                        ) : (
                           <>
                              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                 <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                 <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                 <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                 <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                              </svg>
                              Google
                           </>
                        )}
                     </button>
                  </div>

                  <p className="text-center text-xs text-slate-500 pt-2">
                     By signing in, you agree to our <button type="button" onClick={() => onContentPage('terms')} className="text-emerald-600 hover:text-emerald-700 font-medium underline">Terms</button> and <button type="button" onClick={() => onContentPage('privacy')} className="text-emerald-600 hover:text-emerald-700 font-medium underline">Privacy Policy</button>
                  </p>

                  <div className="text-center pt-4 border-t border-slate-100">
                     <button
                        type="button"
                        onClick={onSwitchToSignUp}
                        className="text-sm text-slate-600 hover:text-emerald-700 font-medium"
                     >
                        Don't have an account? <span className="text-emerald-600 font-semibold">Sign up</span>
                     </button>
                  </div>
               </form>
            </div>
         </div>
      </div>
   );
};






// Subscription Screen Component
const SubscriptionScreen: React.FC<{ onSubscribe: (plan: PricingPlan) => void; onSkip: () => void; onBack: () => void }> = ({ onSubscribe, onSkip, onBack }) => {
   const [selectedPlan, setSelectedPlan] = useState<PricingPlan>('operational');
   const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');
   const [showPayment, setShowPayment] = useState(false);
   const [isProcessing, setIsProcessing] = useState(false);

   const PLANS = [
      {
         id: 'foundation' as PricingPlan,
         name: 'Foundation',
         level: 'L1',
         monthly: 499,
         yearly: 399,
         desc: 'Descriptive Analytics & Pilot Units. Best for startups.',
         features: [
            'Max Performance: Layer 1 (100k txns)',
            'Basic Dashboards & File Analytics',
            'Manual Reconciliation Summaries',
            '10 File Uploads / Month',
            '6 Month Data Retention',
            '1 Team Seat (NGN Support)'
         ],
         popular: false
      },
      {
         id: 'operational' as PricingPlan,
         name: 'Operational',
         level: 'L2',
         monthly: 2500,
         yearly: 2000,
         desc: 'Growing Enterprises & Fintechs needing real-time pipelines.',
         features: [
            'Max Performance: Layer 2 (5M txns)',
            'Full API Push/Pull Access',
            'Automated Daily Reconciliation',
            'Statistical Anomaly Detection (AI)',
            'Data Cleaning Intelligence',
            '1 Year Data Retention',
            '5 Team Seats'
         ],
         popular: true
      },
      {
         id: 'intelligence' as PricingPlan,
         name: 'Intelligence',
         level: 'L3',
         monthly: 12000,
         yearly: 9600,
         desc: 'Banks & National Platforms. Full neural intelligence.',
         features: [
            'Max Performance: Layer 3 (100M txns)',
            'Neural Training & Intelligence Scan',
            'Behavioral Anomaly Detection',
            'Custom Reconciliation Logic',
            'Full Ingestion Simulation (QA)',
            '5 Year Data Retention',
            '20 Team Seats & Account Manager'
         ],
         popular: false
      },
      {
         id: 'sovereign' as PricingPlan,
         name: 'Sovereign',
         level: 'L4',
         monthly: null,
         yearly: null,
         desc: 'Governments & Global Institutions. Custom Infrastructure.',
         features: [
            'Max Performance: Layer 4 (Unlimited)',
            'Neural Intelligence Command (NIC)',
            'National-Scale Auto-Reconciliation',
            'Sovereign Infrastructure Isolation',
            'Lifetime Data Retention (Cold)',
            'Unlimited Team Seats'
         ],
         popular: false
      }
   ];

   const handlePlanSelect = (planId: PricingPlan) => {
      setSelectedPlan(planId);
      const plan = PLANS.find(p => p.id === planId);
      if (!plan?.monthly) { // Check if monthly price is null
         onSubscribe(planId);
      } else {
         setShowPayment(true);
      }
   };

   const handlePaymentSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setIsProcessing(true);
      // Simulate payment processing
      setTimeout(() => {
         setIsProcessing(false);
         setShowPayment(false);
         onSubscribe(selectedPlan);
      }, 2000);
   };

   return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 py-16">
         <div className="max-w-7xl w-full">
            {/* Header */}
            <div className="text-center mb-12">
               <button onClick={onBack} className="absolute top-8 left-8 flex items-center gap-2 text-slate-500 hover:text-slate-800 font-medium transition-colors">
                  <ChevronLeft className="w-5 h-5" /> Back
               </button>
               <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wide mb-6 shadow-sm">
                  <Check className="w-3.5 h-3.5" />
                  Account Created
               </div>
               <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
                  Choose Your Plan
               </h1>
               <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-8">
                  Unlock the full power of financial intelligence.
               </p>

               {/* Billing Toggle */}
               <div className="inline-flex bg-white p-1 rounded-full shadow-sm border border-slate-200 relative">
                  <button
                     onClick={() => setBilling('monthly')}
                     className={`px-6 py-2 rounded-full text-sm font-bold transition-all relative z-10 ${billing === 'monthly' ? 'text-slate-900 shadow-sm bg-slate-50' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                     Monthly
                  </button>
                  <button
                     onClick={() => setBilling('yearly')}
                     className={`px-6 py-2 rounded-full text-sm font-bold transition-all relative z-10 flex items-center gap-2 ${billing === 'yearly' ? 'text-slate-900 shadow-sm bg-slate-50' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                     Yearly <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">-20%</span>
                  </button>
                  <div className={`absolute top-1 bottom-1 w-1/2 bg-white rounded-full transition-all duration-300 shadow-md ${billing === 'yearly' ? 'translate-x-[98%]' : 'translate-x-0'}`}></div>
               </div>
            </div>

            {/* Pricing Cards */}
            <div className="grid md:grid-cols-4 gap-6 mb-8 items-start">
               {PLANS.map((plan) => (
                  <div
                     key={plan.id}
                     onClick={() => setSelectedPlan(plan.id)}
                     className={`relative bg-white rounded-2xl p-6 cursor-pointer transition-all duration-300 transform hover:-translate-y-2 ${selectedPlan === plan.id
                        ? 'ring-2 ring-primary-500 shadow-2xl scale-105 z-10'
                        : 'border border-slate-200 shadow-lg hover:shadow-xl opacity-90 hover:opacity-100'
                        } ${plan.popular ? 'md:-mt-4 md:mb-4' : ''} `}
                  >
                     {plan.popular && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                           <span className="px-4 py-1 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-[10px] font-bold uppercase tracking-wider rounded-full shadow-lg">
                              Recommended
                           </span>
                        </div>
                     )}

                     <div className="mb-6 text-center">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">{plan.level}</span>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">{plan.name}</h3>
                        <div className="flex items-baseline justify-center gap-1 mb-4 h-12">
                           {plan.monthly ? (
                              <>
                                 <span className="text-sm font-medium text-slate-400">$</span>
                                 <span className="text-4xl font-bold text-slate-900">
                                    {billing === 'monthly' ? plan.monthly.toLocaleString() : plan.yearly?.toLocaleString()}
                                 </span>
                                 <span className="text-slate-400 text-xs">/{billing === 'monthly' ? 'mo' : 'yr'}</span>
                              </>
                           ) : (
                              <span className="text-2xl font-bold text-slate-900 py-2">Custom</span>
                           )}
                        </div>
                        <p className="text-xs text-slate-500 h-10 leading-relaxed">{plan.desc}</p>
                     </div>

                     <div className="w-full h-px bg-slate-100 mb-6"></div>

                     <ul className="space-y-3 mb-8 min-h-[180px]">
                        {plan.features.map((feature, idx) => (
                           <li key={idx} className="flex items-start gap-3 text-xs text-slate-600">
                              <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                              <span>{feature}</span>
                           </li>
                        ))}
                     </ul>

                     <button
                        onClick={(e) => {
                           e.stopPropagation();
                           handlePlanSelect(plan.id);
                        }}
                        className={`w-full py-3 rounded-xl font-bold text-sm transition-all ${selectedPlan === plan.id
                           ? 'bg-gradient-to-r from-primary-600 to-primary-800 text-white shadow-lg hover:shadow-xl'
                           : 'bg-slate-100 text-slate-900 hover:bg-slate-200'
                           } `}
                     >
                        {!plan.monthly ? 'Contact Sales' : 'Start Trial'}
                     </button>
                  </div>
               ))}
            </div>

            {/* Skip Option & Trust Indicators */}
            <div className="text-center">
               <button
                  onClick={onSkip}
                  className="text-slate-500 hover:text-slate-800 font-medium text-sm underline mb-12"
               >
                  Skip for now, I'll choose later
               </button>

               <div className="pt-8 border-t border-slate-200 flex items-center justify-center gap-8 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                     <Shield className="w-4 h-4" /> Bank-Grade Security
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                     <Lock className="w-4 h-4" /> SOC2 Compliant
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                     <FileText className="w-4 h-4" /> GDPR Ready
                  </div>
               </div>
            </div>
         </div>

         {/* Payment Modal */}
         {showPayment && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
               <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-300">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                     <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <Lock className="w-4 h-4 text-emerald-500" /> Secure Checkout
                     </h3>
                     <button
                        onClick={() => setShowPayment(false)}
                        className="text-slate-400 hover:text-slate-600 transition-colors p-1 hover:bg-slate-200 rounded-full"
                     >
                        <X className="w-5 h-5" />
                     </button>
                  </div>

                  <div className="p-6">
                     <div className="mb-6 flex items-center gap-4 p-4 bg-blue-50 border border-blue-100 rounded-xl">
                        <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm text-blue-600 font-bold text-xl">
                           {PLANS.find(p => p.id === selectedPlan)?.name[0]}
                        </div>
                        <div>
                           <p className="text-sm font-bold text-slate-900">{PLANS.find(p => p.id === selectedPlan)?.name} Plan</p>
                           <p className="text-xs text-slate-500">
                              {billing === 'monthly' ? 'Monthly' : 'Yearly'} Billing •
                              <span className="font-bold text-slate-700 ml-1">
                                 ${billing === 'monthly'
                                    ? PLANS.find(p => p.id === selectedPlan)?.monthly?.toLocaleString()
                                    : PLANS.find(p => p.id === selectedPlan)?.yearly?.toLocaleString()}
                              </span>
                           </p>
                        </div>
                     </div>

                     <form onSubmit={handlePaymentSubmit} className="space-y-4">
                        <div>
                           <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Card Number</label>
                           <div className="relative">
                              <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                              <input type="text" placeholder="0000 0000 0000 0000" className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm" />
                           </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Expiry</label>
                              <div className="relative">
                                 <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                 <input type="text" placeholder="MM/YY" className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm" />
                              </div>
                           </div>
                           <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">CVC</label>
                              <div className="relative">
                                 <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                 <input type="text" placeholder="123" className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm" />
                              </div>
                           </div>
                        </div>

                        <button
                           type="submit"
                           disabled={isProcessing}
                           className="w-full py-4 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 disabled:opacity-70 disabled:cursor-not-allowed transition-all mt-4 flex items-center justify-center gap-2"
                        >
                           {isProcessing ? (
                              <>
                                 <span className="animate-spin w-5 h-5 border-2 border-white/30 border-t-white rounded-full"></span>
                                 Processing...
                              </>
                           ) : (
                              <>
                                 <Lock className="w-4 h-4" />
                                 Start Subscription
                              </>
                           )}
                        </button>

                        <p className="text-center text-xs text-slate-400 flex items-center justify-center gap-1.5">
                           <Lock className="w-3 h-3" />
                           Payments are secure and encrypted
                        </p>
                     </form>
                  </div>
               </div>
            </div>
         )}
      </div>
   );
};

// Verify Email Screen
const VerifyEmailScreen: React.FC = () => {
   const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
   const [message, setMessage] = useState('');

   useEffect(() => {
      const verify = async () => {
         const params = new URLSearchParams(window.location.search);
         const token = params.get('token');
         if (!token) {
            setStatus('error');
            setMessage('No verification token found.');
            return;
         }

         try {
            await authAPI.verifyEmail(token);
            setStatus('success');
            // Redirect after 2 seconds
            setTimeout(() => {
               // Update state to start Onboarding Flow instead of just Home
               // We will manipulate the URL or LocalStorage to ensure App picks up ONBOARDING_FLOW
               localStorage.setItem('app_viewState', 'ONBOARDING_FLOW');
               window.location.href = '/';
            }, 2000);
         } catch (err: any) {
            setStatus('error');
            setMessage(err.response?.data?.detail || 'Verification failed.');
         }
      };

      verify();
   }, []);

   return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
         <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
            {status === 'verifying' && (
               <>
                  <div className="w-16 h-16 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin mx-auto mb-4" />
                  <h2 className="text-xl font-bold text-slate-800">Verifying Email...</h2>
               </>
            )}
            {status === 'success' && (
               <>
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                     <Check className="w-8 h-8" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-800 mb-2">Email Verified!</h2>
                  <p className="text-slate-500">Redirecting you to the dashboard...</p>
               </>
            )}
            {status === 'error' && (
               <>
                  <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                     <AlertCircle className="w-8 h-8" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-800 mb-2">Verification Failed</h2>
                  <p className="text-red-500 mb-4">{message}</p>
                  <a href="/" className="text-emerald-600 font-bold hover:underline">Return to Login</a>
               </>
            )}
         </div>
      </div>
   );
};

const PendingVerificationScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
   return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
         <div className="bg-white p-8 rounded-2xl shadow-xl max-w-lg w-full text-center">
            <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
               <Mail className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-3">Check Your Email</h2>
            <p className="text-slate-600 mb-6 text-lg">
               We've sent a verification link to your email address. <br />
               Please click the link to activate your account.
            </p>
            <div className="p-4 bg-slate-50 rounded-xl mb-6 text-sm text-slate-500">
               <p><strong>Note for Demo:</strong> Check the backend console logs for the mock email link.</p>
            </div>

            <button onClick={onBack} className="text-slate-500 hover:text-slate-800 font-medium">
               Back to Sign In
            </button>
         </div>
      </div>
   );
};

// Account Setup/Verification Screen
const AccountSetupScreen: React.FC<{ onComplete: () => void; onBack: () => void }> = ({ onComplete, onBack }) => {
   const [status, setStatus] = useState(0);
   const [log, setLog] = useState<string[]>([]);

   // Simulation sequence
   useEffect(() => {
      const logs = [
         "Initiating handshake...", "Resolving DNS...", "Establishing secure socket layer...",
         "Verifying entity signature...", "Cross-referencing OFAC lists...", "Checking PEP database...",
         "Validating corporate registry...", "Risk scoring analysis algorithms...", "Identity confirmed."
      ];

      let logIndex = 0;
      const logInterval = setInterval(() => {
         if (logIndex < logs.length) {
            setLog(prev => [...prev.slice(-4), logs[logIndex]]);
            logIndex++;
         }
      }, 500);

      const timer1 = setTimeout(() => setStatus(1), 1500);
      const timer2 = setTimeout(() => setStatus(2), 3000);
      const timer3 = setTimeout(() => setStatus(3), 4500);
      const timer4 = setTimeout(() => onComplete(), 6000);

      return () => {
         clearInterval(logInterval);
         clearTimeout(timer1);
         clearTimeout(timer2);
         clearTimeout(timer3);
         clearTimeout(timer4);
      };
   }, [onComplete]);

   return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden">
         {/* Background Grid */}
         <div className="absolute inset-0 bg-[linear-gradient(to_right,#cbd5e1_1px,transparent_1px),linear-gradient(to_bottom,#cbd5e1_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20 pointer-events-none"></div>

         <div className="max-w-md w-full relative z-10">
            {/* Main Card */}
            <div className="bg-white/80 backdrop-blur-xl border border-white/40 p-8 rounded-3xl shadow-2xl relative overflow-hidden">
               {/* Scan Line */}
               {status < 3 && (
                  <div className="absolute top-0 left-0 w-full h-1 bg-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.6)] animate-[scan_2s_ease-in-out_infinite]"></div>
               )}

               <button onClick={onBack} className="absolute top-6 left-6 text-slate-400 hover:text-slate-600 transition-colors z-20">
                  <ChevronLeft className="w-6 h-6" />
               </button>

               <div className="text-center mb-8">
                  <div className="w-20 h-20 mx-auto mb-6 relative flex items-center justify-center">
                     <div className={`absolute inset-0 rounded-full border-2 border-dashed ${status === 3 ? 'border-emerald-500 animate-[spin_3s_linear_infinite]' : 'border-blue-500/30 animate-[spin_10s_linear_infinite]'} `}></div>
                     <div className={`absolute inset-2 rounded-full border-2 border-dotted ${status === 3 ? 'border-emerald-500 animate-[spin_4s_linear_reverse_infinite]' : 'border-blue-500/30 animate-[spin_8s_linear_reverse_infinite]'} `}></div>
                     {status < 3 ? (
                        <Database className="w-8 h-8 text-blue-500 animate-pulse" />
                     ) : (
                        <CheckCircle2 className="w-10 h-10 text-emerald-500 animate-in zoom-in duration-300" />
                     )}
                  </div>

                  <h2 className="text-3xl font-display font-bold text-slate-900 mb-2 tracking-tight">
                     {status === 0 && "Verifying Identity"}
                     {status === 1 && "Compliance Check"}
                     {status === 2 && "Risk Assessment"}
                     {status === 3 && "Verification Complete"}
                  </h2>
                  <p className="text-slate-500">
                     {status < 3 ? "Please wait while we secure your environment..." : "Redirecting to subscription selection..."}
                  </p>
               </div>

               {/* Step Indicators */}
               <div className="space-y-4 mb-8">
                  <div className="flex items-center gap-4">
                     <div className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all duration-500 ${status >= 1 ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500' : 'bg-slate-100 border-slate-200 text-slate-400'} `}>
                        {status >= 1 ? <Check className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
                     </div>
                     <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                           <span className={`text-sm font-medium ${status >= 1 ? 'text-slate-900' : 'text-slate-500'} `}>Global Registry Check</span>
                        </div>
                        <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
                           <div className={`h-full bg-emerald-500 transition-all duration-1000 ${status >= 1 ? 'w-full' : 'w-0'} `}></div>
                        </div>
                     </div>
                  </div>

                  <div className="flex items-center gap-4">
                     <div className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all duration-500 ${status >= 2 ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500' : 'bg-slate-100 border-slate-200 text-slate-400'} `}>
                        {status >= 2 ? <Check className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                     </div>
                     <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                           <span className={`text-sm font-medium ${status >= 2 ? 'text-slate-900' : 'text-slate-500'} `}>AML & KYC Screening</span>
                        </div>
                        <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
                           <div className={`h-full bg-emerald-500 transition-all duration-1000 ${status >= 2 ? 'w-full' : 'w-0'} `}></div>
                        </div>
                     </div>
                  </div>

                  <div className="flex items-center gap-4">
                     <div className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all duration-500 ${status >= 3 ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500' : 'bg-slate-100 border-slate-200 text-slate-400'} `}>
                        {status >= 3 ? <Check className="w-4 h-4" /> : <Activity className="w-4 h-4" />}
                     </div>
                     <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                           <span className={`text-sm font-medium ${status >= 3 ? 'text-slate-900' : 'text-slate-500'} `}>Risk Scoring</span>
                        </div>
                        <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
                           <div className={`h-full bg-emerald-500 transition-all duration-1000 ${status >= 3 ? 'w-full' : 'w-0'} `}></div>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Terminal Output */}
               <div className="bg-slate-900 rounded-xl p-4 font-mono text-xs h-24 overflow-hidden border border-slate-800 shadow-inner">
                  {log.map((line, i) => (
                     <div key={i} className="text-emerald-500/80 mb-1 flex gap-2">
                        <span className="opacity-50">{new Date().toLocaleTimeString().split(' ')[0]}</span>
                        <span>{'>'} {line}</span>
                     </div>
                  ))}
                  <div className="animate-pulse text-emerald-500">_</div>
               </div>
            </div>
         </div>
      </div>
   );
};

// Onboarding Screen Component
const OnboardingScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
   const [step, setStep] = useState(0);
   const [completedSteps, setCompletedSteps] = useState<number[]>([]);

   const steps = [
      { id: 1, label: "Provisioning Secure Enclave...", icon: Lock, duration: 2000 },
      { id: 2, label: "Initializing Neural Engine...", icon: Brain, duration: 3500 },
      { id: 3, label: "Connecting to Financial Grid...", icon: Globe, duration: 5000 },
      { id: 4, label: "Finalizing Workspace Setup...", icon: Rocket, duration: 6500 }
   ];

   React.useEffect(() => {
      // Step simulator
      steps.forEach((s) => {
         setTimeout(() => {
            setCompletedSteps(prev => [...prev, s.id]);
         }, s.duration);
      });

      // Complete
      setTimeout(() => {
         setStep(1); // Move to Focus Selection
      }, 7000);
   }, []);

   const isComplete = (id: number) => completedSteps.includes(id);

   if (step === 0) {
      return (
         <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="max-w-2xl w-full">
               <div className="text-center mb-16">
                  <h1 className="text-4xl md:text-5xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-emerald-600 to-purple-600 mb-6 tracking-tight animate-gradient-x">
                     Initializing System
                  </h1>
                  <p className="text-slate-500 text-lg">Preparing your dedicated instance</p>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {steps.map((s) => (
                     <div key={s.id} className={`p-6 rounded-2xl border transition-all duration-500 ${isComplete(s.id) ? 'bg-emerald-50 border-emerald-500/30' : 'bg-white border-slate-200 opacity-50 shadow-sm'} `}>
                        <div className="flex items-center gap-4 mb-4">
                           <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isComplete(s.id) ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'bg-slate-100 text-slate-500'} `}>
                              {isComplete(s.id) ? <Check className="w-5 h-5" /> : <s.icon className="w-5 h-5 animate-pulse" />}
                           </div>
                           <h3 className={`font-medium ${isComplete(s.id) ? 'text-slate-900' : 'text-slate-500'} `}>{s.label}</h3>
                        </div>
                        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                           <div className={`h-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all duration-[2000ms] ease-out ${isComplete(s.id) ? 'w-full' : 'w-[5%]'} `}></div>
                        </div>
                     </div>
                  ))}
               </div>
            </div>
         </div>
      );
   }

   return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden">
         {/* Background Grid */}
         <div className="absolute inset-0 bg-[linear-gradient(to_right,#cbd5e1_1px,transparent_1px),linear-gradient(to_bottom,#cbd5e1_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20 pointer-events-none"></div>

         {step === 1 && (
            <div className="max-w-5xl w-full relative z-50 animate-in fade-in slide-in-from-bottom-8 duration-700">
               <div className="text-center mb-16">
                  <h1 className="text-5xl font-display font-bold text-slate-900 mb-6">Focus Your Intelligence</h1>
                  <p className="text-xl text-slate-500 max-w-2xl mx-auto">Select a primary objective to tailor your dashboard's AI sensitivity.</p>
               </div>

               <div className="grid md:grid-cols-3 gap-6 mb-12">
                  {[
                     {
                        title: 'Fraud Detection',
                        desc: 'Real-time transaction monitoring and swift anomaly flagging.',
                        icon: Shield,
                        color: 'from-red-500/20 to-orange-500/20',
                        accent: 'text-red-500',
                        border: 'hover:border-red-500/50'
                     },
                     {
                        title: 'Compliance & Audit',
                        desc: 'Regulatory reporting, ISO validation, and detailed audit trails.',
                        icon: FileText,
                        color: 'from-blue-500/20 to-cyan-500/20',
                        accent: 'text-blue-500',
                        border: 'hover:border-blue-500/50'
                     },
                     {
                        title: 'Risk Intelligence',
                        desc: 'Predictive analytics and comprehensive entity risk scoring.',
                        icon: Brain,
                        color: 'from-purple-500/20 to-pink-500/20',
                        accent: 'text-purple-500',
                        border: 'hover:border-purple-500/50'
                     }
                  ].map((option, i) => (
                     <button
                        key={i}
                        onClick={() => setStep(2)}
                        className={`group relative bg-white border border-slate-200 p-8 rounded-3xl text-left transition-all duration-300 hover:-translate-y-2 ${option.border} cursor-pointer z-50 shadow-xl shadow-slate-200/50`}
                     >
                        <div className={`absolute inset-0 bg-gradient-to-br ${option.color} opacity-0 group-hover:opacity-100 rounded-3xl transition-opacity duration-500`} />

                        <div className="relative z-10">
                           <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-md">
                              <option.icon className={`w-8 h-8 ${option.accent} `} />
                           </div>
                           <h3 className="text-2xl font-bold text-slate-900 mb-3">{option.title}</h3>
                           <p className="text-slate-500 leading-relaxed font-light">{option.desc}</p>
                        </div>
                     </button>
                  ))}
               </div>

               <div className="text-center">
                  <button onClick={() => onComplete()} className="text-slate-400 hover:text-slate-600 transition-colors text-sm font-medium tracking-wide uppercase hover:tracking-wider duration-300 relative z-50 cursor-pointer">
                     Skip Customization
                  </button>
               </div>
            </div>
         )}

         {step === 2 && (
            <div className="max-w-md w-full text-center animate-in zoom-in duration-500 relative z-50">
               <div className="relative w-32 h-32 mx-auto mb-8">
                  <div className="absolute inset-0 bg-emerald-500/20 rounded-full animate-ping" />
                  <div className="relative z-10 w-32 h-32 bg-white border-2 border-emerald-500/50 rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(16,185,129,0.3)]">
                     <Rocket className="w-12 h-12 text-emerald-500" />
                  </div>
               </div>

               <h1 className="text-4xl font-bold text-slate-900 mb-4">You're All Set</h1>
               <p className="text-lg text-slate-500 mb-10">
                  Your secure workspace has been provisioned and is ready for use.
               </p>

               <button
                  onClick={onComplete}
                  className="w-full py-4 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-bold rounded-xl hover:from-emerald-500 hover:to-emerald-400 transition-all shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:shadow-[0_0_30px_rgba(16,185,129,0.6)] transform hover:-translate-y-1 cursor-pointer z-50 relative"
               >
                  Launch Dashboard
               </button>
            </div>
         )}
      </div>
   );
};

// Main App Component with unified state management
// Unified State-Force Refresh v29
// Unified State-Force Refresh v30
// --- NEW ONBOARDING SCREENS ---

const WelcomeScreen: React.FC<{ onNext: () => void }> = ({ onNext }) => (
   <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row animate-in fade-in zoom-in-95 duration-500">
         <div className="md:w-1/2 p-12 flex flex-col justify-center bg-slate-900 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/40 to-blue-900/40 z-0"></div>
            <div className="relative z-10">
               <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mb-8 backdrop-blur-sm border border-white/20">
                  <Sparkles className="w-8 h-8 text-emerald-400" />
               </div>
               <h2 className="text-3xl font-bold mb-4">Welcome to INSIGHT</h2>
               <p className="text-slate-300 text-lg leading-relaxed">
                  Your journey to intelligent financial governance begins here. We've prepared a personalized setup experience for you.
               </p>
            </div>
         </div>
         <div className="md:w-1/2 p-12 flex flex-col justify-between">
            <div className="space-y-6">
               <div className="flex items-start gap-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><Globe className="w-6 h-6" /></div>
                  <div>
                     <h3 className="font-bold text-slate-900">Global Visibility</h3>
                     <p className="text-sm text-slate-500">Unify data across all your entities.</p>
                  </div>
               </div>
               <div className="flex items-start gap-4">
                  <div className="p-3 bg-purple-50 text-purple-600 rounded-xl"><BrainCircuit className="w-6 h-6" /></div>
                  <div>
                     <h3 className="font-bold text-slate-900">AI-Driven Insights</h3>
                     <p className="text-sm text-slate-500">Detect anomalies before they impact you.</p>
                  </div>
               </div>
               <div className="flex items-start gap-4">
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl"><Shield className="w-6 h-6" /></div>
                  <div>
                     <h3 className="font-bold text-slate-900">Total Compliance</h3>
                     <p className="text-sm text-slate-500">Automated audit trails and reporting.</p>
                  </div>
               </div>
            </div>
            <button onClick={onNext} className="w-full py-4 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2 mt-8 group">
               Start Setup <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
         </div>
      </div>
   </div>
);

const UseCaseScreen: React.FC<{ onNext: (data: any) => void }> = ({ onNext }) => {
   const [type, setType] = useState('');
   const [useCase, setUseCase] = useState<string[]>([]);

   const toggleUseCase = (id: string) => {
      setUseCase(prev =>
         prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
      );
   };

   const canProceed = type && useCase.length > 0;

   // Detailed Goals List
   const USE_CASES = [
      { id: 'revenue', label: 'Revenue Intelligence', icon: LineChart },
      { id: 'compliance', label: 'Compliance & Audit', icon: Shield },
      { id: 'fraud', label: 'Fraud Detection (AI)', icon: AlertTriangle },
      { id: 'ops', label: 'Operational Efficiency', icon: Zap },
      { id: 'recon', label: 'Reconciliation', icon: FileSpreadsheet },
      { id: 'integration', label: 'System Integration', icon: Network },
      { id: 'cost', label: 'Cost Reduction', icon: CreditCard },
      { id: 'risk', label: 'Risk Management', icon: Lock }
   ];

   return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
         <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl font-bold text-slate-900 mb-2 text-center">Customize Your Experience</h2>
            <p className="text-slate-500 text-center mb-10">Select your organization type and multiple primary goals.</p>

            <div className="space-y-8">
               <div>
                  <label className="block text-sm font-bold text-slate-700 uppercase tracking-wider mb-4">Organization Type</label>
                  <div className="grid grid-cols-3 gap-4">
                     {['Business', 'Government', 'Enterprise'].map(t => (
                        <button
                           key={t}
                           onClick={() => setType(t)}
                           className={`p-4 border-2 rounded-xl font-bold transition-all ${type === t ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 hover:border-slate-300 text-slate-600'}`}
                        >
                           {t}
                        </button>
                     ))}
                  </div>
               </div>

               <div>
                  <label className="block text-sm font-bold text-slate-700 uppercase tracking-wider mb-4">Primary Goals (Select Multiple)</label>
                  <div className="grid grid-cols-2 gap-4">
                     {USE_CASES.map(u => (
                        <button
                           key={u.id}
                           onClick={() => toggleUseCase(u.id)}
                           className={`p-4 border-2 rounded-xl text-left flex items-center gap-4 transition-all ${useCase.includes(u.id) ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-md' : 'border-slate-200 hover:border-slate-300 text-slate-600'}`}
                        >
                           <div className={`p-2 rounded-lg ${useCase.includes(u.id) ? 'bg-blue-200' : 'bg-slate-100'}`}><u.icon className="w-5 h-5" /></div>
                           <span className="font-bold">{u.label}</span>
                        </button>
                     ))}
                  </div>
               </div>
            </div>

            <div className="mt-10 flex justify-end">
               <button
                  onClick={() => onNext({ type, useCase })}
                  disabled={!canProceed}
                  className="px-8 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
               >
                  Continue
               </button>
            </div>
         </div>
      </div>
   );
};

const ComplianceScreen: React.FC<{ onNext: () => void }> = ({ onNext }) => {
   const [agreed, setAgreed] = useState({ terms: false, privacy: false, data: false });
   const allAgreed = Object.values(agreed).every(Boolean);

   return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
         <div className="max-w-lg w-full bg-white rounded-2xl shadow-xl p-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6 mx-auto text-emerald-600">
               <FileText className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2 text-center">Compliance & Consent</h2>
            <p className="text-slate-500 text-center mb-8">Please review our policies to proceed.</p>

            <div className="space-y-4 mb-8">
               {[
                  { id: 'terms', label: 'I agree to the Terms of Service' },
                  { id: 'privacy', label: 'I acknowledge the Privacy Policy' },
                  { id: 'data', label: 'I consent to AI-driven data processing' }
               ].map((item) => (
                  <label key={item.id} className="flex items-center gap-4 p-4 border rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
                     <input
                        type="checkbox"
                        checked={agreed[item.id as keyof typeof agreed]}
                        onChange={() => setAgreed({ ...agreed, [item.id]: !agreed[item.id as keyof typeof agreed] })}
                        className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500"
                     />
                     <span className="font-medium text-slate-700">{item.label}</span>
                  </label>
               ))}
            </div>

            <button
               onClick={onNext}
               disabled={!allAgreed}
               className="w-full py-4 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
               Accept & Continue
            </button>
         </div>
      </div>
   );
};

const DataConnectionScreen: React.FC<{ onNext: () => void; onSkip: () => void }> = ({ onNext, onSkip }) => (
   <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
         <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-slate-900 mb-3">Connect Your First Data Source</h2>
            <p className="text-slate-500">Start ingesting data to see the platform in action.</p>
         </div>

         <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all cursor-pointer group" onClick={onNext}>
               <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <UploadCloud className="w-7 h-7" />
               </div>
               <h3 className="text-xl font-bold text-slate-900 mb-2">Upload File</h3>
               <p className="text-slate-500 text-sm">CSV, Excel, or JSON files. Good for historical data analysis.</p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all cursor-pointer group" onClick={onNext}>
               <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Network className="w-7 h-7" />
               </div>
               <h3 className="text-xl font-bold text-slate-900 mb-2">Connect API</h3>
               <p className="text-slate-500 text-sm">Live stream from Banks, ERPs, or Payment Gateways.</p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all cursor-pointer group" onClick={onNext}>
               <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Database className="w-7 h-7" />
               </div>
               <h3 className="text-xl font-bold text-slate-900 mb-2">Sample Data</h3>
               <p className="text-slate-500 text-sm">Load our financial dataset to explore the platform capabilities.</p>
            </div>
         </div>

         <div className="mt-12 text-center">
            <button onClick={onSkip} className="text-slate-400 hover:text-slate-600 font-bold text-sm uppercase tracking-wide">Skip for now</button>
         </div>
      </div>
   </div>
);

const OnboardingOrchestrator: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
   const [step, setStep] = useState(0);

   // Sequence:
   // 0: Welcome
   // 1: Pricing (SubscriptionScreen)
   // 2: Profile/Org (AccountSetupScreen - reused/adapted)
   // 3: Compliance
   // 4: Data Connection
   // 5: Activation (OnboardingScreen - reused/adapted)

   const next = () => setStep(s => s + 1);

   switch (step) {
      case 0: return <WelcomeScreen onNext={next} />;
      // Case 1 (UseCase) Removed (Redundant with Signup)
      case 1: return <SubscriptionScreen onSubscribe={() => next()} onSkip={() => next()} onBack={() => setStep(0)} />;
      case 2: return <AccountSetupScreen onComplete={next} onBack={() => setStep(1)} />;
      case 3: return <ComplianceScreen onNext={next} />;
      case 4: return <DataConnectionScreen onNext={() => { alert("Simulating Connection..."); next(); }} onSkip={next} />;
      case 5: return <OnboardingScreen onComplete={onComplete} />; // The "You're all set" animation
      default: return <WelcomeScreen onNext={next} />;
   }
};

const InsightApp: React.FC = () => {
   // ... Existing state ...
   const [viewState, setViewState] = useState<'LANDING' | 'SIGNUP' | 'AUTH' | 'FORGOT_PASSWORD' | 'RESET_PASSWORD' | 'MFA_VERIFY' | 'ACCOUNT_SETUP' | 'SUBSCRIPTION' | 'ONBOARDING' | 'ONBOARDING_FLOW' | 'APP' | 'CONTENT' | 'DATA_PREP' | 'ACCEPT_INVITE' | 'VERIFY_EMAIL' | 'PENDING_VERIFICATION'>(() => {
      // Logic for persisting viewState is good, but for verified users who haven't onboarded, usually backend tells us.
      // For now, if we verify email, we go to ONBOARDING_FLOW
      return (localStorage.getItem('app_viewState') as any) || 'LANDING';
   });


   const [activeTab, setActiveTab] = useState(() => localStorage.getItem('app_activeTab') || 'dashboard');
   const [returnTab, setReturnTab] = useState<string | null>(null);

   const { user, login: contextLogin, logout: contextLogout, updateUser: contextUpdateUser } = useAuth();

   const [userRole, setUserRole] = useState<UserRole>(() => {
      return (user?.role as UserRole) || 'ADMIN';
   });

   const [dashboardType, setDashboardType] = useState<DashboardType>(() => {
      return (localStorage.getItem('app_dashboardType') as DashboardType) || 'overview';
   });

   const [contentPage, setContentPage] = useState<ContentPageType | null>(null);
   const [selectedPlan, setSelectedPlan] = useState<PricingPlan>(null);
   const [mfaToken, setMfaToken] = useState<string | null>(null);
   const [resetToken, setResetToken] = useState<string | null>(null);

   const [editingDatasetId, setEditingDatasetId] = useState<string>("demo-dataset-01");
   const [dataPrepMode, setDataPrepMode] = useState<'dashboard' | 'grid' | 'mapping' | 'cleaning'>('dashboard');

   const [sidebarTheme, setSidebarTheme] = useState<'light' | 'dark'>(() => {
      return (localStorage.getItem('app_sidebarTheme') as 'light' | 'dark') || 'light';
   });

   const [settingsTab, setSettingsTab] = useState<string>('profile');

   const [theme, setTheme] = useState<'light' | 'dark' | 'deep-dark' | 'green' | 'blue'>(() => {
      const stored = localStorage.getItem('app_theme');
      const validThemes = ['light', 'dark', 'deep-dark', 'green', 'blue'];
      return (stored && validThemes.includes(stored)) ? (stored as any) : 'light';
   });

   useEffect(() => {
      localStorage.setItem('app_theme', theme);
      if (theme !== 'light') {
         document.documentElement.classList.add('dark');
      } else {
         document.documentElement.classList.remove('dark');
         // Aggressive cleanup for light mode
         document.body.classList.remove('dark');
         if (document.documentElement.className.includes('dark')) {
            document.documentElement.className = document.documentElement.className.replace('dark', '').trim();
         }
      }
   }, [theme]);

   const handleNavigate = (tab: string, subTab?: string) => {
      if (tab === 'CONTENT' || tab === 'LANDING') {
         setViewState('LANDING');
         return;
      }
      if (tab === 'settings' && subTab) {
         setSettingsTab(subTab);
      }
      setActiveTab(tab);
   };

   // Theme Change Wrapper with Persistence
   const handleThemeChange = async (newTheme: any) => {
      setTheme(newTheme);
      try {
         // Don't await - let it happen in background
         authAPI.updateProfile({ theme: newTheme });
      } catch (e) {
         console.warn("Retrying theme save...", e);
      }
   };

   // Strict Session Check State
   const [isSessionChecking, setIsSessionChecking] = useState(() => {
      // If we think we are logged in ('APP'), we must verify.
      return (localStorage.getItem('app_viewState') as any) === 'APP';
   });

   // Persist state changes
   useEffect(() => {
      localStorage.setItem('app_viewState', viewState);
   }, [viewState]);

   useEffect(() => {
      localStorage.setItem('app_activeTab', activeTab);
   }, [activeTab]);

   useEffect(() => {
      localStorage.setItem('app_dashboardType', dashboardType);
   }, [dashboardType]);

   useEffect(() => {
      localStorage.setItem('app_sidebarTheme', sidebarTheme);
   }, [sidebarTheme]);

   // URL Check for Invites & Resets
   useEffect(() => {
      const query = new URLSearchParams(window.location.search);
      // Reset Password Check
      if (query.get('reset_token')) {
         setResetToken(query.get('reset_token'));
         setViewState('RESET_PASSWORD');
         window.history.replaceState({}, '', window.location.pathname); // clear params
      }
      // Invite Check (email param is usually present)
      else if (query.get('invite_token') || (window.location.pathname.includes('/auth/invite'))) {
         // For now we just route to the accept page, components will read params
         setViewState('ACCEPT_INVITE');
      }
      else if (query.get('token') && window.location.pathname.includes('/verify-email')) {
         setViewState('VERIFY_EMAIL');
      }
   }, []);
   useEffect(() => {
      if (user?.role) {
         setUserRole(user.role as UserRole);
      }
   }, [user]);

   // Refresh user profile on mount to get latest data and VERIFY session
   useEffect(() => {
      const refreshProfile = async () => {
         const token = localStorage.getItem('auth_token');
         const userStr = localStorage.getItem('user');

         if (token) {
            try {
               console.log("App.tsx:Verifying session & refreshing profile. Token found:", token.substring(0, 10) + "...");
               const userData = await authAPI.getProfile();
               console.log("App.tsx:Profile fetched successfully:", userData.email);

               // Only update if data changed (simple check)
               if (JSON.stringify(userData) !== userStr) {
                  console.log("App.tsx:Local user state desync detected. Updating context.");
                  contextUpdateUser(userData);
                  // Ensure sector/dashboard type is synced
                  if (userData.sector) setDashboardType(userData.sector.toLowerCase() as DashboardType);
               }
            } catch (e: any) {
               console.error("App.tsx:Session verification failed.", e.message);

               // Only logout if it is explicitly an auth error (401/403)
               // Network errors (undefined status) or Server errors (5xx) should NOT log the user out
               if (e.response?.status === 401 || e.response?.status === 403) {
                  if (viewState === 'APP') {
                     console.warn("App.tsx:Auth failed (401/403). Triggering logout.");
                     handleLogout();
                  }
               } else {
                  console.warn("App.tsx:Non-critical session verification error (Network/Server). Maintaining session state.");
                  // Optional: dispatch a toast or global event here to warn user they are offline
               }
            } finally {
               setIsSessionChecking(false);
            }
         } else {
            console.log("App.tsx:No auth_token found in localStorage.");
            // No token found
            if (viewState === 'APP') {
               console.warn("App.tsx:No token while in APP view. Triggering logout.");
               handleLogout();
            }
            setIsSessionChecking(false);
         }
      };

      // Safety timeout:If verification takes longer than 5s (e.g. backend down), stop blocking
      const safetyTimer = setTimeout(() => {
         setIsSessionChecking((prev) => {
            if (prev) {
               console.warn("App.tsx:Session verification timed out. Unblocking UI.");
               return false;
            }
            return prev;
         });
      }, 5000);

      refreshProfile().finally(() => clearTimeout(safetyTimer));

      // Check for password reset token in URL
      const params = new URLSearchParams(window.location.search);
      const rToken = params.get('reset_token');
      if (rToken) {
         setResetToken(rToken);
         setViewState('RESET_PASSWORD');
         // Clean URL
         window.history.replaceState({}, document.title, window.location.pathname);
      }
   }, []); // Run once on mount

   // Listen for unauthorized events to reset state without reload
   useEffect(() => {
      const handleUnauthorized = () => {
         console.log("App.tsx:Received auth:unauthorized event. Resetting state.");
         handleLogout();
         // Force clear local storage just in case handleLogout misses something relative to the loop
         localStorage.removeItem('app_viewState');
      };

      window.addEventListener('auth:unauthorized', handleUnauthorized);
      return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
   }, []);

   const handleSignUpStart = (plan?: PricingPlan) => {
      if (plan) setSelectedPlan(plan);
      setViewState('SIGNUP');
   };

   const handleLoginStart = (type?: DashboardType) => {
      // Check if user is already logged in
      if (user && user.email) {
         console.log("User already logged in, redirecting to dashboard");
         if (type) setDashboardType(type);
         setViewState('APP');
         return;
      }

      if (type) setDashboardType(type);
      setViewState('AUTH');
   };

   const handleSignUpComplete = async (data: any) => {
      try {
         const response: any = await authAPI.register(data);

         if (response.requires_verification) {
            setViewState('PENDING_VERIFICATION');
            return;
         }

         // Ensure sector is passed strongly
         // Ensure sector is passed strongly and lowercased
         setDashboardType(data.sector.toLowerCase() as DashboardType);
         contextUpdateUser(response.user);
         setViewState('ACCOUNT_SETUP');
      } catch (e: any) {
         console.error("Registration failed", e);
         // Extract error message from response
         const errorMessage = e.response?.data?.detail || 'Registration failed. Please try again.';
         // Pass error back to form
         throw new Error(errorMessage);
      }
   };
   const handleAccountSetupComplete = () => setViewState('SUBSCRIPTION');

   const handleAuthResponse = async (response: any) => {
      console.log('App.tsx:Auth response received', response);

      // Check for MFA
      if (response.mfa_required) {
         setMfaToken(response.mfa_token);
         setViewState('MFA_VERIFY');
         return;
      }

      if (response.user) {
         if (response.user.sector) setDashboardType(response.user.sector.toLowerCase() as DashboardType);
         // FIX: api.ts returns {token, user}, not access_token
         contextLogin(response.token, response.user);
         setActiveTab('overview'); // Force redirect to Executive Summary
         setViewState('APP');
      }
   };

   const handleMfaVerify = async (code: string) => {
      if (!mfaToken) throw new Error("Session expired");
      const response: any = await authAPI.verifyMfa(mfaToken, code);
      await handleAuthResponse(response);
   };

   const handleBack = () => {
      switch (viewState) {
         case 'SIGNUP':
         case 'AUTH':
            setViewState('LANDING');
            break;
         case 'FORGOT_PASSWORD':
            setViewState('AUTH');
            break;
         case 'MFA_VERIFY':
            setViewState('AUTH');
            break;
         case 'ACCOUNT_SETUP':
            setViewState('LANDING'); // Or AUTH, but usually they just registered
            break;
         case 'SUBSCRIPTION':
            setViewState('ACCOUNT_SETUP');
            break;
         case 'CONTENT':
            setViewState('LANDING');
            break;
         case 'DATA_PREP':
            setViewState('APP');
            break;
         default: setViewState('LANDING');
      }
   };

   const handleSubscriptionComplete = async (plan: PricingPlan) => {
      try {
         // Create subscription via API
         await subscriptionAPI.create(plan, 'monthly');
         setSelectedPlan(plan);
         setViewState('ONBOARDING');
      } catch (error) {
         console.error('Failed to create subscription:', error);
         // Still proceed to onboarding even if subscription creation fails
         setSelectedPlan(plan);
         setViewState('ONBOARDING');
      }
   };

   const handleSkipSubscription = () => setViewState('ONBOARDING');
   const handleOnboardingComplete = () => setViewState('APP');

   const handleLogout = () => {
      // Clear all persistence handled by App.tsx
      localStorage.removeItem('app_viewState');
      localStorage.removeItem('app_activeTab');
      localStorage.removeItem('app_dashboardType');

      // Clear context state (this also clears auth_token and user in localStorage)
      contextLogout();

      setViewState('LANDING');
      setActiveTab('dashboard');
      setDashboardType('overview');
      setSelectedPlan(null);
   };

   const handleContentPage = (page: ContentPageType) => {
      setContentPage(page);
      setViewState('CONTENT');
   };

   const handleBackToLanding = () => {
      setContentPage(null);
      setViewState('LANDING');
   };

   // Show content page if active
   if (viewState === 'CONTENT' && contentPage) {
      return <ContentPage type={contentPage} onBack={handleBackToLanding} />;
   }

   if (viewState === 'LANDING') {
      return <LandingPage onLogin={handleLoginStart} onSignUp={handleSignUpStart} onContentPage={handleContentPage} />;
   }

   if (viewState === 'MFA_VERIFY') return <MfaVerifyScreen onVerify={handleMfaVerify} onBack={handleBack} />;
   if (viewState === 'AUTH') return <AuthScreen onAuthResponse={handleAuthResponse} onSwitchToSignUp={() => setViewState('SIGNUP')} onContentPage={handleContentPage} onBack={handleBack} onForgotPassword={() => setViewState('FORGOT_PASSWORD')} />;
   if (viewState === 'FORGOT_PASSWORD') return <ForgotPasswordScreen onBack={handleBack} />;
   if (viewState === 'RESET_PASSWORD') return <ResetPassword />;
   if (viewState === 'SIGNUP') return <SignUpScreen onSignUp={handleSignUpComplete} onSwitchToLogin={() => setViewState('AUTH')} selectedPlan={selectedPlan} onContentPage={handleContentPage} onBack={handleBack} />;
   if (viewState === 'ACCOUNT_SETUP') return <AccountSetupScreen onComplete={handleAccountSetupComplete} onBack={handleBack} />;
   if (viewState === 'SUBSCRIPTION') return <SubscriptionScreen onSubscribe={handleSubscriptionComplete} onSkip={handleSkipSubscription} onBack={handleBack} />;
   if (viewState === 'ONBOARDING') {
      return <OnboardingScreen onComplete={handleOnboardingComplete} />;
   }
   if (viewState === 'PENDING_VERIFICATION') return <PendingVerificationScreen onBack={() => setViewState('AUTH')} />;
   if (viewState === 'VERIFY_EMAIL') return <VerifyEmailScreen />;

   // New Orchestrated User Journey
   if (viewState === 'ONBOARDING_FLOW') {
      return <OnboardingOrchestrator onComplete={() => setViewState('APP')} />;
   }


   // Data Prep Engine Mode
   if (viewState === 'DATA_PREP') {
      return <DataPrepLayout
         datasetId={editingDatasetId}
         initialMode={dataPrepMode}
         onBack={() => {
            // First clear the return path and auto-launch triggers
            let targetTab = 'overview'; // Default safe fallback
            if (returnTab) {
               const autoLaunchTabs = ['upload-mapping', 'upload-cleaner', 'mapping', 'cleaner', 'cleaning-engine'];
               if (autoLaunchTabs.includes(returnTab)) {
                  targetTab = returnTab.startsWith('upload-') ? 'upload-file' : 'overview';
               } else {
                  targetTab = returnTab;
               }
            }

            // Atomically update state to prevent intermediate render loops
            setViewState('APP');
            setActiveTab(targetTab);
            setReturnTab(null);
         }} />;
   }

   const renderContent = () => {
      const companyName = (user as any)?.company_name || (user as any)?.company || 'My Company';

      // Dynamic Module Loading
      const Component = MODULE_REGISTRY[activeTab];
      if (Component) {
         const RenderComponent = Component as any;
         return (
            <Suspense fallback={
               <div className="flex items-center justify-center h-full min-h-[400px]">
                  <div className="flex flex-col items-center gap-4">
                     <div className="w-8 h-8 rounded-full border-2 border-slate-100 border-t-emerald-500 animate-spin"></div>
                     <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">Loading Module...</p>
                  </div>
               </div>
            }>
               <RenderComponent
                  // Common Props
                  user={user}
                  userRole={userRole}
                  theme={theme}
                  companyName={companyName}

                  // Dashboard/Navigation Props
                  type={activeTab}
                  onNavigate={handleNavigate}

                  // Settings Specific Props
                  onExit={() => setActiveTab('dashboard')}
                  sidebarTheme={theme}
                  onThemeChange={handleThemeChange}
                  initialSection={settingsTab as any}
                  onUpdateUser={contextUpdateUser}
                  onLaunchWorkspace={(datasetId: string, mode: any = 'dashboard') => {
                     setEditingDatasetId(datasetId);
                     setDataPrepMode(mode);
                     setReturnTab(activeTab); // Remember where we came from
                     setViewState('DATA_PREP');
                  }}
               />
            </Suspense>
         );
      }

      // Fallback for Dashboard or Unknown (should be covered by registry usually, but keep as safety)
      return <Dashboard type={dashboardType} companyName={companyName} onNavigate={handleNavigate} theme={theme as any} />;
   };

   if (viewState === 'ACCEPT_INVITE') {
      return <AcceptInvitePage />;
   }

   // 6. Main App View-Protected
   if (viewState === 'APP') {
      // STRICT CHECK:Do not render AppLayout if verification is in progress
      // STRICT CHECK:Do not render AppLayout if verification is in progress
      if (isSessionChecking) {
         return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
               <div className="flex flex-col items-center gap-4">
                  <div className="relative">
                     <div className="w-12 h-12 rounded-full border-4 border-slate-100 border-t-emerald-500 animate-spin"></div>
                     <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                     </div>
                  </div>
                  <p className="text-slate-500 font-bold tracking-widest text-xs uppercase mt-2">Initializing Secure Session...</p>
               </div>
            </div>
         );
      }



      return (
         <AppLayout
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onLogout={handleLogout}
            userRole={userRole}
            user={user}
            theme={theme}
            onThemeChange={handleThemeChange}
            onNavigate={handleNavigate}
         >
            <div className="animate-in fade-in duration-300 h-full">
               {renderContent()}
            </div>
         </AppLayout>
      );
   }

   // Default fallback (should not reach here if state is managed correctly)
   return <LandingPage onLogin={handleLoginStart} onSignUp={handleSignUpStart} onContentPage={handleContentPage} />;
};

const queryClient = new QueryClient({
   defaultOptions: {
      queries: {
         retry: 1,
         refetchOnWindowFocus: false,
      },
   },
});

const App = () => (
   <QueryClientProvider client={queryClient}>
      <AuthProvider>
         <ToastProvider>
            <AIProvider>
               <InsightApp />
            </AIProvider>
         </ToastProvider>
      </AuthProvider>
   </QueryClientProvider>
);

export default App;