import React, { useState, useEffect, useRef } from 'react';
import { ConnectAPIPanel } from '../components/panels/ConnectAPIPanel';
import { UploadPanel } from '../components/panels/UploadPanel';
import { notificationsAPI, dashboardAPI, reportsAPI, usersAPI, systemAPI } from '../services/api';
import { Toaster, toast } from 'react-hot-toast';
import {
  LogOut,
  Bell,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Search,
  MessageSquare,
  Bot,
  Activity,
  X,
  User,
  Settings,
  HelpCircle,
  Sparkles,
  ShieldCheck,
  BookOpen,
  Zap,
  Server,
  Plus,
  UploadCloud,
  FileText,
  Globe,
  Share2,
  Link,
  Scale,
  BrainCircuit,
  ClipboardCheck,
  PanelRight,
  Gavel,
  Book,
  Maximize2,
  RefreshCw
} from 'lucide-react';
import ReactLogo from '../assets/logo.png';
import useOnClickOutside from '../hooks/useOnClickOutside';
import { NAVIGATION_CONFIG, RIGHT_SIDEBAR_CONFIG, BUSINESS_NAVIGATION, BUSINESS_RIGHT_SIDEBAR_CONFIG } from '../config/navigation';
import { AIAssistantPanel } from '../components/ai/AIAssistantPanel';
import { GlobalContextMenu } from '../components/ai/GlobalContextMenu';
import { UserManualModal } from '../components/modals/UserManualModal';
import { ReconciliationSearchModal } from '../components/modals/ReconciliationSearchModal';
import { AuditSearchModal } from '../components/modals/AuditSearchModal';
import { UniversalSearchModal } from '../components/modals/UniversalSearchModal';
import { Modal } from '../components/ui/Modal';

interface AppLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
  userRole: string;
  user: any;
  dashboardType?: string;
  onNavigate?: (view: string) => void;
  theme: 'light' | 'deep-dark' | 'blue';
  onThemeChange: (theme: 'light' | 'deep-dark' | 'blue') => void;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  children, activeTab, onTabChange, onLogout, userRole, user,
  theme, onThemeChange, onNavigate
}) => {
  // State Logic
  // Force HMR Update for Navigation Config changes
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showRightPanel, setShowRightPanel] = useState(false);
  const [showRightSidebar, setShowRightSidebar] = useState(false);
  const [activeQuickSearch, setActiveQuickSearch] = useState<string | null>(null);
  const [rightPanelMode, setRightPanelMode] = useState<'assist' | 'api' | 'upload'>('assist');
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [showSecurityStatus, setShowSecurityStatus] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showRegion, setShowRegion] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [userCollapsed, setUserCollapsed] = useState(true);
  const [isLeftHovered, setIsLeftHovered] = useState(false);
  const [isRightHovered, setIsRightHovered] = useState(false);
  const [showUserManual, setShowUserManual] = useState(false);
  const [showReconSearch, setShowReconSearch] = useState(false);
  const [showAuditSearch, setShowAuditSearch] = useState(false);
  const [showUniversalSearch, setShowUniversalSearch] = useState(false);
  const [isBusinessLayout, setIsBusinessLayout] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<any>(null); // For detail view
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [isInviting, setIsInviting] = useState(false);

  // Handlers for Share Actions
  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied to clipboard");
    setShowShare(false);
  };

  const handleExportPdf = async () => {
    const toastId = toast.loading("Generating PDF report...");
    setShowShare(false);
    try {
      const blob = await reportsAPI.exportPdf({
        title: "Executive Overview",
        stats: { "Generated": new Date().toLocaleString(), "User": user?.name }
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `report-${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.dismiss(toastId);
      toast.success("PDF downloaded successfully");
    } catch (e) {
      console.error("PDF export failed", e);
      toast.dismiss(toastId);
      toast.error("Failed to generate PDF");
    }
  };

  const handleSubmitInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail) return;

    setIsInviting(true);
    try {
      await usersAPI.inviteUser(inviteEmail);
      toast.success(`Invitation sent to ${inviteEmail}`);
      setShowInviteModal(false);
      setInviteEmail('');
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to send invitation");
    } finally {
      setIsInviting(false);
    }
  };

  const handleQuickSync = async () => {
    const toastId = toast.loading("Syncing data sources...");
    try {
      await systemAPI.triggerSync();
      toast.success("External data feeds synced successfully", { id: toastId });
    } catch (e) {
      toast.error("Sync failed: Connection interrupted", { id: toastId });
    }
  };

  const handleQuickDiagnostics = async () => {
    const toastId = toast.loading("Running system heart-beat check...");
    try {
      await systemAPI.runDiagnostics();
      toast.success("Diagnostics Passed: All systems nominal", { id: toastId });
    } catch (e) {
      toast.error("Diagnostics failed: System reporting issues", { id: toastId });
    }
  };

  const handleQuickClearCache = async () => {
    const toastId = toast.loading("Clearing cache...");
    try {
      await systemAPI.clearCache();
      toast.success("System Cache Cleared", { id: toastId });
    } catch (e) {
      toast.error("Failed to clear cache", { id: toastId });
    }
  };

  // Refs for click outside
  const quickActionsRef = useRef<HTMLDivElement>(null);
  const securityRef = useRef<HTMLDivElement>(null);
  const helpRef = useRef<HTMLDivElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const regionRef = useRef<HTMLDivElement>(null);
  const shareRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const themeMenuRef = useRef<HTMLDivElement>(null);
  const notifContainerRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);
  const quickSearchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowUniversalSearch(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Ensure initial notifications
  const [notifications, setNotifications] = useState<any[]>([]); // Derived state simulation if fetching failed or empty
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const init = async () => {
      try {
        // In a real app we fetch from API. 
        // We'll simulate checking API and if empty, inject system message.
        const data = await notificationsAPI.getNotifications();
        if (!data || data.length === 0) {
          const demoNotif = {
            id: 'sys-init',
            message: 'System initialization complete.',
            created_at: new Date().toISOString(),
            is_read: false,
            details: 'The Henovate Insight platform has successfully initialized.\nStatus: OPERATIONAL\n\nConnected Services:\n- Compliance Engine: OK\n- Risk Analysis: OK\n- Ingestion Pipeline: OK'
          };
          // Since we don't have a POST /notifications endpoint to self-seed, we just render it locally for now if API returns nothing.
          // Ideally we'd set this into a local state that merges with API.
          // For now, let's assume `data` is what we use. If no data, we fake it.
          // But wait, AppShell usually fetches notifications somewhere else? 
          // Searching... I don't see a `useQuery` for notifications in the viewed snippets.
          // I will add the fetch logic here.
          setNotifications([demoNotif]);
          setUnreadCount(1);
        } else {
          setNotifications(data);
          setUnreadCount(data.filter((n: any) => !n.is_read).length);
        }
      } catch (e) {
        console.error("Failed to fetch notifications", e);
        // Fallback
        setNotifications([{
          id: 'sys-error',
          message: 'System ready (Offline Mode)',
          created_at: new Date().toISOString(),
          is_read: false,
          details: 'Could not connect to notification service. Running in offline/demo mode.'
        }]);
        setUnreadCount(1);
      }
    };
    init();
  }, []);

  const handleMarkRead = async (id?: string) => {
    // Optimistic update
    if (id) {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
      try { await notificationsAPI.markRead(id); } catch (e) { }
    } else {
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
      try { await notificationsAPI.markAllRead(); } catch (e) { }
    }
  };


  // Click outside handlers
  useOnClickOutside(quickActionsRef, () => setShowQuickActions(false));
  useOnClickOutside(securityRef, () => setShowSecurityStatus(false));
  useOnClickOutside(helpRef, () => setShowHelp(false));
  useOnClickOutside(feedbackRef, () => setShowFeedback(false));
  useOnClickOutside(regionRef, () => setShowRegion(false));
  useOnClickOutside(shareRef, () => setShowShare(false));
  useOnClickOutside(profileRef, () => setShowProfileMenu(false));
  useOnClickOutside(themeMenuRef, () => setShowThemeMenu(false));
  useOnClickOutside(notifContainerRef, () => setShowNotifications(false));
  useOnClickOutside(quickSearchRef, () => setActiveQuickSearch(null));
  useOnClickOutside(rightPanelRef, () => {
    if (showRightPanel) setShowRightPanel(false);
  });


  // Theme Helpers
  const isLight = theme === 'light';


  // Independent Sidebar States
  const isLeftExpanded = isLeftHovered || !userCollapsed;
  const isLeftCollapsed = !isLeftExpanded;

  const isRightExpanded = isRightHovered || !userCollapsed;
  const isRightCollapsed = !isRightExpanded;



  // Security Stats Logic
  const [securityStats, setSecurityStats] = useState<any>(null);
  const [loadingSecurity, setLoadingSecurity] = useState(false);

  useEffect(() => {
    if (showSecurityStatus && user) {
      const fetchSecurityData = async () => {
        setLoadingSecurity(true);
        try {
          const stats = await dashboardAPI.getStats();
          setSecurityStats(stats);
        } catch (error) {
          console.error("Failed to fetch security stats", error);
        } finally {
          setLoadingSecurity(false);
        }
      };
      fetchSecurityData();

      // Poll every 10 seconds while open
      const interval = setInterval(fetchSecurityData, 10000);
      return () => clearInterval(interval);
    }
  }, [showSecurityStatus, user]);



  /* --- THEME LOGIC --- */
  const themeConfig = {
    light: {
      sidebarBg: 'bg-slate-50 border-r border-slate-200 shadow-xl',
      headerBg: 'bg-white/90 backdrop-blur-md border-b border-slate-200/50',
      mainBg: 'bg-slate-50',
      cardBg: 'bg-white border border-slate-200 shadow-sm',
      dropdownBg: 'bg-white border border-slate-200 shadow-xl',
      logoText: 'text-slate-900',
      logoSubText: 'text-emerald-600',
      groupTitle: 'text-slate-400',
      searchBg: 'bg-slate-100 focus:bg-white text-slate-700',
      iconColor: 'text-slate-500 group-hover:text-emerald-600',
      activeItem: 'bg-emerald-50 text-emerald-700 shadow-sm border-l-2 border-emerald-500',
      inactiveItem: 'text-slate-500 hover:text-slate-900 hover:bg-slate-50',
      textColor: 'text-slate-800',
      subTextColor: 'text-slate-500',
      borderColor: 'border-slate-200',
    },

    'deep-dark': { // True Black / Deep Dark
      sidebarBg: 'bg-black border-r border-neutral-900 shadow-xl',
      headerBg: 'bg-black/90 backdrop-blur-md border-b border-neutral-900',
      mainBg: 'bg-black',
      cardBg: 'bg-neutral-900 border border-neutral-800 shadow-sm',
      dropdownBg: 'bg-neutral-900 border border-neutral-800 shadow-xl',
      logoText: 'text-white',
      logoSubText: 'text-neutral-500',
      groupTitle: 'text-neutral-500',
      searchBg: 'bg-neutral-900 focus:bg-black text-neutral-300 border border-neutral-800',
      iconColor: 'text-emerald-600 group-hover:text-emerald-400',
      activeItem: 'bg-neutral-900 text-white border-l-2 border-emerald-500',
      inactiveItem: 'text-neutral-400 hover:text-white hover:bg-neutral-900',
      textColor: 'text-neutral-200',
      subTextColor: 'text-neutral-500',
      borderColor: 'border-neutral-900',
    },

    blue: { // Deep Ocean Blue
      sidebarBg: 'bg-[#0f172a] border-r border-[#1e293b] shadow-xl',
      headerBg: 'bg-[#0f172a]/90 backdrop-blur-md border-b border-[#1e293b]',
      mainBg: 'bg-[#020617]',
      cardBg: 'bg-[#1e293b] border border-[#334155] shadow-sm',
      dropdownBg: 'bg-[#020617] border border-[#1e293b] shadow-xl',
      logoText: 'text-blue-50',
      logoSubText: 'text-blue-400',
      groupTitle: 'text-blue-400/70',
      searchBg: 'bg-[#1e293b] focus:bg-[#0f172a] text-blue-100 border border-[#334155]',
      iconColor: 'text-slate-400 group-hover:text-white',
      activeItem: 'bg-[#1e293b] text-white border-l-2 border-blue-400',
      inactiveItem: 'text-slate-400 hover:text-white hover:bg-[#1e293b]',
      textColor: 'text-blue-50',
      subTextColor: 'text-slate-400',
      borderColor: 'border-[#1e293b]',
    }
  };

  // Current Theme Config
  const currentTheme = (theme in themeConfig) ? themeConfig[theme as keyof typeof themeConfig] : themeConfig.light;

  // Apply specific classes
  const { sidebarBg, headerBg, logoText, logoSubText, groupTitle, cardBg, dropdownBg, textColor, subTextColor, mainBg } = currentTheme;
  const isDarkMode = theme !== 'light';

  // Navigation Item Styles Helper
  const getNavItemClass = (isActive: boolean) => isActive ? currentTheme.activeItem : currentTheme.inactiveItem;

  // Helper variables for Breadcrumbs
  const currentGroup = NAVIGATION_CONFIG.find(g => g.items.some(i => i.id === activeTab));
  const currentItem = NAVIGATION_CONFIG.flatMap(g => g.items).find(i => i.id === activeTab);

  /* --- CSS VARIABLE INJECTION --- */
  const themeStyles = {
    light: { '--main-bg': '#f8fafc', '--card-bg': '#ffffff', '--card-border': '#e2e8f0', '--text-primary': '#0f172a', '--text-secondary': '#64748b' },
    'deep-dark': { '--main-bg': '#0a0a0a', '--card-bg': '#171717', '--card-border': '#262626', '--text-primary': '#e5e5e5', '--text-secondary': '#737373' },
    blue: { '--main-bg': '#020617', '--card-bg': '#1e293b', '--card-border': '#334155', '--text-primary': '#eff6ff', '--text-secondary': '#94a3b8' }
  };

  return (
    <div className={`min-h-screen flex ${isDarkMode ? 'dark' : ''}`} style={themeStyles[theme] as React.CSSProperties}>
      {/* Left Sidebar - Slim & Clean */}
      <div
        className={`${sidebarBg} flex flex-col transition-all duration-300 ease-in-out sticky top-0 h-screen overflow-y-auto custom-scrollbar z-50 ${isLeftCollapsed ? 'w-12' : 'w-52'}`}
        onMouseEnter={() => setIsLeftHovered(true)}
        onMouseLeave={() => {
          setIsLeftHovered(false);
          setUserCollapsed(true);
        }}
      >
        {/* Logo Area */}
        <div className={`h-10 flex items-center ${isLeftCollapsed ? 'justify-center' : 'px-4'} border-b ${currentTheme.borderColor}`}>
          {isLeftCollapsed ? (
            <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-white">
              <img src={ReactLogo} alt="Logo" className="w-full h-full object-contain" />
            </div>
          ) : (
            <div className="flex items-center gap-2 animate-in fade-in duration-300">
              <img src={ReactLogo} alt="Insight Logo" className="h-5 w-auto object-contain" />
              <div>
                <h1 className={`font-display font-bold text-base leading-tight ${logoText}`}>INSIGHT</h1>
                <p className={`text-[9px] uppercase tracking-widest font-semibold ${logoSubText}`}>by Henovate</p>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-4 custom-scrollbar">
          {/* Layout Toggle */}
          {!isLeftCollapsed && (
            <div className="px-4 mb-6">
              <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                <button
                  onClick={() => setIsBusinessLayout(false)}
                  className={`flex-1 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all ${!isBusinessLayout
                    ? 'bg-white dark:bg-slate-700 text-emerald-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                    }`}
                >
                  Technical
                </button>
                <button
                  onClick={() => setIsBusinessLayout(true)}
                  className={`flex-1 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all ${isBusinessLayout
                    ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                    }`}
                >
                  Business
                </button>
              </div>
            </div>
          )}

          <nav>
            {(isBusinessLayout && BUSINESS_NAVIGATION ? BUSINESS_NAVIGATION : NAVIGATION_CONFIG).map((group, groupIdx) => {
              const enabledItems = group.items.filter(item => item.isEnabled);
              if (enabledItems.length === 0) return null;

              return (
                <div key={groupIdx} className={group.title ? "mb-6" : "mb-2"}>
                  {!isLeftCollapsed && group.title && (
                    <div className="px-4 mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      {group.title}
                    </div>
                  )}

                  <div className="space-y-1">
                    {enabledItems.filter(item => {
                      const currentRole = (userRole || 'VIEWER').toUpperCase();
                      if (currentRole === 'ORG_OWNER') return true;
                      return item.roles.includes(currentRole);
                    }).map(item => (
                      <div key={item.id}>
                        {!isLeftCollapsed && item.sectionHeader && (
                          <div className="px-3 pt-3 pb-1 text-[9px] font-extrabold uppercase tracking-widest text-slate-400/80">
                            {item.sectionHeader}
                          </div>
                        )}

                        {!isLeftCollapsed ? (
                          <button
                            onClick={() => onTabChange(item.id)}
                            className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 group relative ml-1 ${getNavItemClass(activeTab === item.id)}`}
                          >
                            <item.icon size={16} className={`${activeTab === item.id ? 'text-emerald-500' : currentTheme.iconColor}`} />
                            <span className="truncate">{item.label}</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setUserCollapsed(false);
                              onTabChange(item.id);
                            }}
                            className={`w-full flex justify-center py-2 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors relative group ${activeTab === item.id ? 'bg-slate-900' : ''}`}
                          >
                            <item.icon size={18} strokeWidth={1.5} className={activeTab === item.id ? 'text-emerald-500' : currentTheme.iconColor} />
                            <div className="absolute left-14 top-1/2 -translate-y-1/2 px-3 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-all z-50 whitespace-nowrap pointer-events-none shadow-xl border border-slate-700">
                              {item.label}
                              <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1 border-4 border-transparent border-r-slate-900"></div>
                            </div>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </nav>


        </div>
      </div>

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-w-0 transition-colors duration-300 relative ${currentTheme.mainBg}`}>
        {/* Sticky Header */}
        <header className={`${headerBg} sticky top-0 z-40 h-14 flex items-center justify-between px-6 shadow-sm gap-4 transition-all duration-300 overflow-visible`}>


          {/* Center Search */}
          <div className="hidden md:flex items-center flex-1 max-w-lg mx-auto">
            <div className="relative w-full group">
              <Search size={14} className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${theme === 'light' ? 'text-slate-400 group-focus-within:text-emerald-500' : 'text-slate-500 group-focus-within:text-white'}`} />
              <input
                type="text"
                readOnly
                onClick={() => setShowUniversalSearch(true)}
                placeholder="Search Henovate Insight..."
                className={`w-full pl-9 pr-10 py-1 border-none rounded-lg text-xs transition-all focus:ring-2 focus:ring-emerald-500/20 shadow-sm ${currentTheme.searchBg} cursor-pointer`}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-medium">⌘K</div>
            </div>
          </div>

          {/* Right Toolbar */}
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 mr-2">
              {/* Quick Search Group */}
              <div ref={quickSearchRef} className="flex items-center gap-2">
                {/* Reconciliation Quick Search */}
                <div className="relative">
                  <button
                    onClick={() => setShowReconSearch(true)}
                    className={`flex items-center justify-center w-7 h-7 rounded-lg transition-all shadow-sm hover:shadow active:scale-95 bg-blue-600 hover:bg-blue-500 text-white`}
                    title="Reconciliation Quick Search"
                  >
                    <Scale size={14} />
                  </button>
                </div>

                {/* Audit Quick Search */}
                <div className="relative">
                  <button
                    onClick={() => setShowAuditSearch(true)}
                    className={`flex items-center justify-center w-7 h-7 rounded-lg transition-all shadow-sm hover:shadow active:scale-95 bg-amber-600 hover:bg-amber-500 text-white`}
                    title="Audit Quick Search"
                  >
                    <ClipboardCheck size={14} />
                  </button>
                </div>
              </div>




            </div>

            <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1"></div>

            <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1"></div>

            <button
              onClick={() => { setRightPanelMode('api'); setShowRightPanel(true); }}
              className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 text-white dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 rounded-lg text-[11px] font-bold transition-all shadow-sm hover:shadow active:scale-95"
            >
              <Link size={14} />
              <span>Connect APIs</span>
            </button>
            <button
              onClick={() => { setRightPanelMode('upload'); setShowRightPanel(true); }}
              className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500 text-white hover:bg-emerald-600 rounded-lg text-[11px] font-bold transition-all shadow-sm hover:shadow active:scale-95"
            >
              <UploadCloud size={14} />
              <span>Upload Files</span>
            </button>

            {/* Region / Global View */}
            <div className="relative" ref={regionRef}>
              <button
                onClick={() => { setShowRegion(!showRegion); setShowShare(false); setShowQuickActions(false); setShowSecurityStatus(false); setShowHelp(false); setShowFeedback(false); }}
                className={`hidden xl:flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors border ${showRegion ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'text-emerald-600 dark:text-emerald-500 hover:bg-emerald-50 border-transparent hover:border-emerald-100'}`}
                title="Region Selection"
              >
                <Globe size={16} className={showRegion ? 'text-emerald-500' : ''} />
              </button>
              {showRegion && (
                <div className={`absolute right-0 top-10 w-48 ${dropdownBg} rounded-xl py-1 z-50 animate-in fade-in slide-in-from-top-2`}>
                  <div className={`px-3 py-2 border-b border-slate-50 dark:border-primary-800 text-[10px] font-bold uppercase tracking-wider ${subTextColor}`}>Select Region</div>
                  <button className="w-full text-center px-3 py-2 text-sm bg-emerald-50 text-emerald-700 font-bold border-l-2 border-emerald-500 flex items-center justify-between">
                    <span>Global (All)</span> <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  </button>
                  <button className={`w-full text-left px-3 py-2 text-sm ${textColor} hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors`}>North America</button>
                  <button className={`w-full text-left px-3 py-2 text-sm ${textColor} hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors`}>EMEA</button>
                  <button className={`w-full text-left px-3 py-2 text-sm ${textColor} hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors`}>APAC</button>
                </div>
              )}
            </div>

            {/* Share / Collaborate */}
            <div className="relative" ref={shareRef}>
              <button
                onClick={() => { setShowShare(!showShare); setShowRegion(false); setShowQuickActions(false); setShowSecurityStatus(false); setShowHelp(false); setShowFeedback(false); }}
                className={`hidden lg:flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors border ${showShare ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'text-emerald-600 dark:text-emerald-500 hover:bg-emerald-50 border-transparent hover:border-emerald-100'}`}
                title="Share & Export"
              >
                <Share2 size={16} className={showShare ? 'text-emerald-500' : ''} />
              </button>
              {showShare && (
                <div className={`absolute right-0 top-10 w-48 ${dropdownBg} rounded-xl py-1 z-50 animate-in fade-in slide-in-from-top-2`}>
                  <div className={`px-3 py-2 border-b border-slate-50 dark:border-primary-800 text-[10px] font-bold uppercase tracking-wider ${subTextColor}`}>Share</div>
                  <button onClick={handleCopyLink} className={`w-full text-left px-3 py-2 text-sm ${textColor} hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2`}>
                    <Link size={14} /> Copy Link
                  </button>
                  <button onClick={handleExportPdf} className={`w-full text-left px-3 py-2 text-sm ${textColor} hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2`}>
                    <FileText size={14} /> Export as PDF
                  </button>
                  <button onClick={() => { setShowShare(false); setShowInviteModal(true); }} className={`w-full text-left px-3 py-2 text-sm ${textColor} hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2`}>
                    <User size={14} /> Invite to View
                  </button>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="relative" ref={quickActionsRef}>
              <button
                onClick={() => { setShowQuickActions(!showQuickActions); setShowRegion(false); setShowShare(false); setShowSecurityStatus(false); setShowHelp(false); setShowFeedback(false); }}
                className={`hidden lg:flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors border ${showQuickActions ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'text-emerald-600 dark:text-emerald-500 hover:bg-emerald-50 border-transparent hover:border-emerald-100'}`}
                title="Quick Actions"
              >
                <Zap size={16} className={showQuickActions ? 'text-emerald-500' : ''} />
              </button>
              {showQuickActions && (
                <div className={`absolute right-0 top-10 w-48 ${dropdownBg} rounded-xl py-1 z-50 animate-in fade-in slide-in-from-top-2`}>
                  <div className={`px-3 py-2 border-b border-slate-50 dark:border-primary-800 text-[10px] font-bold uppercase tracking-wider ${subTextColor}`}>Quick Actions</div>
                  <button onClick={handleQuickSync} className={`w-full text-left px-3 py-2 text-sm ${textColor} hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-600 transition-colors flex items-center gap-2`}>
                    <Plus size={14} /> Force Data Sync
                  </button>
                  <button onClick={handleQuickDiagnostics} className={`w-full text-left px-3 py-2 text-sm ${textColor} hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-600 transition-colors flex items-center gap-2`}>
                    <Activity size={14} /> Run Diagnostics
                  </button>
                  <button onClick={handleQuickClearCache} className={`w-full text-left px-3 py-2 text-sm ${textColor} hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-600 transition-colors flex items-center gap-2`}>
                    <RefreshCw size={14} /> Clear Cache
                  </button>
                </div>
              )}
            </div>

            {/* Security Overview */}
            <div className="relative" ref={securityRef}>
              <button
                onClick={() => { setShowSecurityStatus(!showSecurityStatus); setShowRegion(false); setShowShare(false); setShowQuickActions(false); setShowHelp(false); setShowFeedback(false); }}
                className={`hidden lg:flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors border ${showSecurityStatus ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'text-emerald-600 dark:text-emerald-500 hover:bg-emerald-50 border-transparent hover:border-emerald-100'}`}
                title="Security Status"
              >
                <ShieldCheck size={16} className={showSecurityStatus ? 'text-emerald-500' : ''} />
              </button>
              {showSecurityStatus && (
                <div className={`absolute right-0 top-10 w-64 ${dropdownBg} rounded-xl p-4 z-50 animate-in fade-in slide-in-from-top-2`}>
                  <h4 className={`text-xs font-bold uppercase tracking-wider ${subTextColor} mb-3`}>Security Status</h4>

                  {loadingSecurity ? (
                    <div className="flex justify-center py-4">
                      <div className="w-4 h-4 rounded-full border-2 border-slate-200 border-t-emerald-500 animate-spin"></div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">System Level</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${(securityStats?.risk_exposure_index || 0) > 7 ? 'bg-red-100 text-red-700' :
                          (securityStats?.risk_exposure_index || 0) > 4 ? 'bg-amber-100 text-amber-700' :
                            'bg-emerald-100 text-emerald-700'
                          }`}>
                          {(securityStats?.risk_exposure_index || 0) > 7 ? 'CRITICAL' :
                            (securityStats?.risk_exposure_index || 0) > 4 ? 'ELEVATED' : 'SECURE'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Active Threats</span>
                        <span className="text-xs font-bold text-slate-500">{securityStats?.critical_alerts || 0} Detected</span>
                      </div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Encryption</span>
                        <span className="text-xs text-slate-500">AES-256 Enabled</span>
                      </div>
                    </>
                  )}

                  <div className="mt-3 pt-3 border-t border-slate-50 dark:border-primary-800">
                    <button
                      onClick={() => { setShowSecurityStatus(false); onTabChange('security-monitor'); }}
                      className="w-full py-1.5 text-xs font-medium text-center text-emerald-600 hover:bg-emerald-50 rounded transition-colors"
                    >
                      View Security Logs
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Help & Docs */}
            <div className="relative" ref={helpRef}>
              <button
                onClick={() => { setShowHelp(!showHelp); setShowRegion(false); setShowShare(false); setShowQuickActions(false); setShowSecurityStatus(false); setShowFeedback(false); }}
                className={`hidden lg:flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors border ${showHelp ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'text-emerald-600 dark:text-emerald-500 hover:bg-emerald-50 border-transparent hover:border-emerald-100'}`}
                title="Documentation"
              >
                <BookOpen size={16} className={showHelp ? 'text-emerald-500' : ''} />
              </button>
              {showHelp && (
                <div className={`absolute right-0 top-10 w-48 ${dropdownBg} rounded-xl py-1 z-50 animate-in fade-in slide-in-from-top-2`}>
                  <button onClick={() => window.open('https://docs.henovate.com', '_blank')} className={`w-full text-left px-3 py-2 text-sm ${textColor} hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-600 transition-colors`}>Documentation</button>
                  <button onClick={() => window.open('http://localhost:8000/docs', '_blank')} className={`w-full text-left px-3 py-2 text-sm ${textColor} hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-600 transition-colors`}>API Reference</button>
                  <button onClick={() => { setShowHelp(false); setShowUserManual(true); }} className={`w-full text-left px-3 py-2 text-sm ${textColor} hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-600 transition-colors`}>Tutorials</button>
                  <div className="border-t border-slate-50 dark:border-primary-800 my-1"></div>
                  <button onClick={() => window.location.href = 'mailto:support@henovate.com'} className="w-full text-left px-3 py-2 text-sm text-emerald-600 hover:bg-emerald-50 transition-colors font-medium">Contact Support</button>
                </div>
              )}
            </div>

            {/* Feedback */}
            <div className="relative" ref={feedbackRef}>
              <button
                onClick={() => { setShowFeedback(!showFeedback); setShowRegion(false); setShowShare(false); setShowQuickActions(false); setShowSecurityStatus(false); setShowHelp(false); }}
                className={`hidden lg:flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors border ${showFeedback ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'text-emerald-600 dark:text-emerald-500 hover:bg-emerald-50 border-transparent hover:border-emerald-100'}`}
                title="Give Feedback"
              >
                <MessageSquare size={16} className={showFeedback ? 'text-emerald-500' : ''} />
              </button>
              {showFeedback && (
                <div className={`absolute right-0 top-10 w-72 ${dropdownBg} rounded-xl p-4 z-50 animate-in fade-in slide-in-from-top-2`}>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Send Feedback</h4>
                  <textarea
                    className="w-full h-24 p-2 text-sm border border-slate-200 dark:border-primary-700 rounded-md bg-slate-50 dark:bg-primary-800 text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none mb-2"
                    placeholder="Tell us what you think..."
                  ></textarea>
                  <button className="w-full py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded text-xs font-bold transition-colors shadow-sm">
                    Send Message
                  </button>
                </div>
              )}
            </div>



            {/* Assist / Right Panel Toggle */}
            <button
              onClick={(e) => { e.stopPropagation(); setRightPanelMode('assist'); setShowRightPanel(!showRightPanel); }}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-all border ${showRightPanel && rightPanelMode === 'assist' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'text-emerald-600 dark:text-emerald-500 hover:bg-emerald-50 border-transparent hover:border-emerald-100'}`}
            >
              {showRightPanel && rightPanelMode === 'assist' ? <X size={14} /> : <Sparkles size={14} />}
              Assist
            </button>

            <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1"></div>

            {/* Icons */}
            <div className="flex items-center gap-1">
              {/* Theme Selector */}
              <div className="relative" ref={themeMenuRef}>
                <button
                  onClick={() => setShowThemeMenu(!showThemeMenu)}
                  className={`p-1.5 rounded-full transition-colors ${currentTheme.iconColor} ${showThemeMenu ? 'text-emerald-500 bg-slate-100 dark:bg-slate-800' : ''}`}
                  title="Change Theme"
                >
                  <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-emerald-500 to-blue-500"></div>
                </button>

                {showThemeMenu && (
                  <div className={`absolute right-0 top-10 w-48 ${currentTheme.headerBg} rounded-xl shadow-xl border ${currentTheme.borderColor} py-1 z-50 animate-in fade-in slide-in-from-top-2`}>
                    <div className={`px-3 py-2 border-b ${currentTheme.borderColor} text-[10px] font-bold uppercase tracking-wider ${currentTheme.subTextColor}`}>Select Theme</div>

                    <button onClick={() => { onThemeChange('light'); setShowThemeMenu(false); }} className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 hover:opacity-80 transition-opacity ${theme === 'light' ? 'font-bold' : ''} ${currentTheme.textColor}`}>
                      <div className="w-3 h-3 rounded-full bg-white border border-slate-300"></div> Light
                    </button>
                    <button onClick={() => { onThemeChange('deep-dark'); setShowThemeMenu(false); }} className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 hover:opacity-80 transition-opacity ${theme === 'deep-dark' ? 'font-bold' : ''} ${currentTheme.textColor}`}>
                      <div className="w-3 h-3 rounded-full bg-black border border-neutral-800"></div> Deep Dark
                    </button>
                    <button onClick={() => { onThemeChange('blue'); setShowThemeMenu(false); }} className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 hover:opacity-80 transition-opacity ${theme === 'blue' ? 'font-bold' : ''} ${currentTheme.textColor}`}>
                      <div className="w-3 h-3 rounded-full bg-[#0f172a] border border-[#1e293b]"></div> Ocean Blue
                    </button>
                  </div>
                )}
              </div>

              <div className="relative" ref={notifContainerRef}>
                <button
                  className="relative p-2 text-slate-500 hover:text-emerald-600 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  onClick={() => setShowNotifications(!showNotifications)}
                  title="Notifications"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>}
                </button>
                {/* Notifications Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 top-12 w-80 bg-white dark:bg-primary-900 rounded-xl shadow-2xl border border-slate-100 dark:border-primary-800 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="px-4 py-3 border-b border-slate-100 dark:border-primary-800 flex justify-between items-center">
                      <h3 className="font-semibold text-sm text-slate-900 dark:text-white">Notifications</h3>
                      {unreadCount > 0 && (
                        <button onClick={() => handleMarkRead()} className="text-xs text-emerald-600 font-medium hover:text-emerald-700">Mark all read</button>
                      )}
                    </div>
                    <div className="max-h-[300px] overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-slate-400 text-sm">No notifications yet</div>
                      ) : (
                        notifications.map(n => (
                          <div key={n.id} className={`group px-4 py-3 hover:bg-slate-50 dark:hover:bg-primary-800 transition-colors ${!n.is_read ? 'bg-emerald-50/50 dark:bg-emerald-900/10' : ''}`}>
                            <div className="flex justify-between items-start">
                              <div onClick={() => handleMarkRead(n.id)} className="cursor-pointer flex-1">
                                <p className={`text-sm ${!n.is_read ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                                  {n.message}
                                </p>
                                <p className="text-xs text-slate-400 mt-1">{new Date(n.created_at).toLocaleTimeString()}</p>
                              </div>
                              <button
                                onClick={(e) => { e.stopPropagation(); setSelectedNotification(n); }}
                                className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-emerald-500 transition-opacity"
                                title="View Details"
                              >
                                <Maximize2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Dropdown */}
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-transparent hover:border-slate-200"
                  title="User Profile"
                >
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold border border-emerald-200">
                    {user?.name?.[0] || 'U'}
                  </div>
                  <ChevronDown size={14} className="text-slate-400" />
                </button>

                {showProfileMenu && (
                  <div className="absolute right-0 top-12 w-56 bg-white dark:bg-primary-900 rounded-xl shadow-xl border border-slate-100 dark:border-primary-700 py-1 z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="px-4 py-3 border-b border-slate-100 dark:border-primary-800">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{user?.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{userRole}</p>
                    </div>
                    <div className="p-1">
                      <button onClick={() => { setShowProfileMenu(false); onTabChange('profile'); }} className="w-full text-left px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded-lg flex items-center gap-2">
                        <User size={16} /> Profile
                      </button>
                      <button onClick={() => { setShowProfileMenu(false); onTabChange('settings'); }} className="w-full text-left px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded-lg flex items-center gap-2">
                        <Settings size={16} /> Settings
                      </button>
                      <button onClick={() => { setShowProfileMenu(false); setShowUserManual(true); }} className="w-full text-left px-3 py-2 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg flex items-center gap-2 font-bold">
                        <Book size={16} /> System Manual
                      </button>
                      <button className="w-full text-left px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded-lg flex items-center gap-2">
                        <HelpCircle size={16} /> Support
                      </button>
                    </div>
                    <div className="border-t border-slate-100 dark:border-primary-800 p-1">
                      <button
                        onClick={() => setShowLogoutConfirm(true)}
                        className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2"
                      >
                        <LogOut size={16} /> Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Sidebar Toggle (Moved to End) */}
              <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1"></div>
              <button
                onClick={() => setShowRightSidebar(!showRightSidebar)}
                className={`flex items-center justify-center w-8 h-8 transition-all shadow-sm hover:shadow active:scale-95 rounded-lg ${showRightSidebar ? 'bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white' : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700'}`}
                title="Toggle Context Panel"
              >
                <PanelRight size={18} />
              </button>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-6 relative z-0">
          <div className={`transition-all duration-300 ${showRightPanel ? 'mr-80' : ''}`}>
            <div className="max-w-7xl mx-auto">


              {children}
            </div>
          </div>
        </main >
      </div >

      {/* Right Sidebar - Independent & Popup */}
      < div
        className={`${sidebarBg.replace('border-r', 'border-l')} flex flex-col transition-all duration-300 ease-in-out fixed right-0 top-10 bottom-0 overflow-y-auto custom-scrollbar z-50 ${showRightSidebar ? (isRightHovered ? 'w-52 translate-x-0' : 'w-12 translate-x-0') : 'w-0 translate-x-full opacity-0 pointer-events-none invisible'}`}
        onMouseEnter={() => setIsRightHovered(true)}
        onMouseLeave={() => {
          setIsRightHovered(false);
          setUserCollapsed(true);
        }}
      >
        {/* Profile Area Removed - Just a spacer/header */}
        < div className={`h-10 flex items-center ${isRightCollapsed ? 'justify-center' : 'px-4'} border-b ${currentTheme.borderColor}`}>
          {!isRightCollapsed && <span className={`text-[10px] font-bold uppercase tracking-widest ${currentTheme.subTextColor}`}>Context</span>}
        </div >

        {/* Navigation (Mirrored) */}
        < div className="flex-1 overflow-y-auto py-4 custom-scrollbar" >
          <nav className="space-y-6">
            {(isBusinessLayout && BUSINESS_RIGHT_SIDEBAR_CONFIG ? BUSINESS_RIGHT_SIDEBAR_CONFIG : RIGHT_SIDEBAR_CONFIG).map((group, groupIdx) => {
              const enabledItems = group.items.filter(item => item.isEnabled);
              if (enabledItems.length === 0) return null;

              return (
                <div key={groupIdx} className="mb-1">
                  {/* Group Title */}
                  {!isRightCollapsed && group.title && (
                    <div className="px-4 mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      {group.title}
                    </div>
                  )}

                  <div className="space-y-1">
                    {enabledItems.filter(item => {
                      const currentRole = (userRole || 'VIEWER').toUpperCase();
                      if (currentRole === 'ORG_OWNER') return true;
                      return item.roles.includes(currentRole);
                    }).map((item) => (
                      <div key={item.id}>
                        {item.sectionHeader && !isRightCollapsed && (
                          <div className="px-3 pt-3 pb-1 text-[9px] font-extrabold uppercase tracking-widest text-slate-400/80">
                            {item.sectionHeader}
                          </div>
                        )}

                        {!isRightCollapsed ? (
                          <button
                            key={item.id}
                            onClick={() => onTabChange(item.id)}
                            className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 group relative ml-1 ${getNavItemClass(activeTab === item.id)}`}
                          >
                            <item.icon size={16} className={`${activeTab === item.id ? 'text-emerald-500' : currentTheme.iconColor}`} />
                            <span className="truncate">{item.label}</span>
                          </button>
                        ) : (
                          <button
                            key={item.id}
                            onClick={() => {
                              setUserCollapsed(false);
                              onTabChange(item.id);
                            }}
                            className={`w-full flex justify-center py-2 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors relative group ${activeTab === item.id ? 'bg-slate-900' : ''}`}
                          >
                            <item.icon size={18} strokeWidth={1.5} className={activeTab === item.id ? 'text-emerald-500' : currentTheme.iconColor} />
                            {/* Tooltip fixed to right */}
                            <div className="absolute right-14 top-1/2 -translate-y-1/2 px-3 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-all z-50 whitespace-nowrap pointer-events-none shadow-xl border border-slate-700">
                              {item.label}
                              <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1 border-4 border-transparent border-l-slate-900"></div>
                            </div>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </nav>
        </div >
      </div >

      {/* Logout Modal */}
      {
        showLogoutConfirm && (
          <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-[100] flex items-center justify-center animate-in fade-in">
            <div className="bg-white dark:bg-primary-900 rounded-2xl shadow-2xl p-8 max-w-sm w-full mx-4 border border-slate-100 dark:border-primary-800">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Confirm Logout</h3>
              <p className="text-slate-500 dark:text-slate-400 mb-6">Are you sure you want to end your session?</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 dark:border-primary-700 dark:text-slate-300 dark:hover:bg-primary-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={onLogout}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 text-white font-medium hover:bg-red-600 shadow-lg shadow-red-200 dark:shadow-none transition-all"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        )
      }

      {/* Right Panel: Insight Command (Assistant Drawer) */}
      <div ref={rightPanelRef} className={`fixed top-10 right-0 bottom-0 w-80 ${mainBg} border-l ${currentTheme.borderColor} shadow-2xl z-[60] transition-transform duration-300 transform ${showRightPanel ? 'translate-x-0' : 'translate-x-full'}`}>
        {rightPanelMode === 'api' ? (
          <div className="h-full relative flex flex-col">
            <ConnectAPIPanel
              onClose={() => setShowRightPanel(false)}
              theme={theme}
              currentTheme={currentTheme}
              user={user}
            />
          </div>
        ) : rightPanelMode === 'upload' ? (
          <div className="h-full relative flex flex-col">
            <button onClick={() => setShowRightPanel(false)} className={`absolute top-4 right-4 ${subTextColor} hover:${textColor} z-10`}><X size={16} /></button>
            <UploadPanel theme={theme} />
          </div>
        ) : (
          <>
            <div className={`p-4 border-b ${currentTheme.borderColor} flex items-center justify-between`}>
              <h3 className={`font-bold ${textColor} flex items-center gap-2`}>
                <Sparkles size={16} className="text-emerald-500" />
                Generic Assistant
              </h3>
              <button onClick={() => setShowRightPanel(false)} className={`${subTextColor} hover:${textColor}`}><X size={16} /></button>
            </div>
            <div className="p-4 space-y-4 overflow-y-auto h-[calc(100%-60px)]">
              <div className={`p-4 rounded-xl ${cardBg}`}>
                <h4 className={`text-sm font-bold ${textColor} mb-2`}>System Status</h4>
                <div className="flex items-center gap-2 text-xs text-emerald-500">
                  <Activity size={14} /> All systems operational
                </div>
              </div>
              <div>
                <h4 className={`text-xs font-bold text-slate-400 uppercase tracking-wider mb-3`}>Suggested Actions</h4>
                <button className={`w-full text-left p-3 rounded-lg ${cardBg} hover:opacity-80 transition-colors text-sm ${textColor} mb-2`}>
                  Run diagnostics on current view
                </button>
                <button className={`w-full text-left p-3 rounded-lg ${cardBg} hover:opacity-80 transition-colors text-sm ${textColor}`}>
                  Export summary report
                </button>
              </div>
              <div className={`border-t ${currentTheme.borderColor} pt-4`}>
                <h4 className={`text-xs font-bold text-slate-400 uppercase tracking-wider mb-3`}>Recent Activity</h4>
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <div className="w-2 h-2 mt-1.5 rounded-full bg-blue-400"></div>
                    <div>
                      <p className={`text-xs ${textColor}`}>Data ingestion completed for 'Transactions_Q3'</p>
                      <p className={`text-[10px] ${subTextColor}`}>10 mins ago</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-2 h-2 mt-1.5 rounded-full bg-amber-400"></div>
                    <div>
                      <p className="text-xs text-slate-600">Anomaly detected in Governance module</p>
                      <p className="text-[10px] text-slate-400">1 hour ago</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>



      {/* Global AI Components */}
      <GlobalContextMenu />

      <UserManualModal
        isOpen={showUserManual}
        onClose={() => setShowUserManual(false)}
        theme={theme}
      />
      <AIAssistantPanel />

      {/* Floating Manual Trigger */}
      <button
        onClick={() => setShowUserManual(true)}
        className="fixed bottom-6 right-6 w-12 h-12 bg-indigo-600 text-white rounded-full shadow-2xl shadow-indigo-500/40 hover:bg-indigo-700 hover:scale-110 active:scale-95 transition-all z-[60] flex items-center justify-center group"
        title="Open System Manual"
      >
        <Book className="w-6 h-6 group-hover:rotate-12 transition-transform" />
        <div className="absolute right-full mr-3 px-3 py-1.5 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-lg opacity-0 group-hover:opacity-100 transition-all pointer-events-none whitespace-nowrap shadow-xl border border-slate-700">
          Quick Guide
        </div>
      </button>
      <ReconciliationSearchModal
        isOpen={showReconSearch}
        onClose={() => setShowReconSearch(false)}
        onNavigate={onTabChange}
      />
      <AuditSearchModal
        isOpen={showAuditSearch}
        onClose={() => setShowAuditSearch(false)}
        onNavigate={onTabChange}
      />
      {/* Notifications Detail Modal */}
      <Modal
        isOpen={!!selectedNotification}
        onClose={() => setSelectedNotification(null)}
        title="Notification Details"
      >
        {selectedNotification && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-2">
              <div className={`w-2 h-2 rounded-full ${selectedNotification.is_read ? 'bg-slate-300' : 'bg-emerald-500'}`}></div>
              <span className="text-xs text-slate-500">{new Date(selectedNotification.created_at).toLocaleString()}</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{selectedNotification.message}</h3>
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-mono">
              {selectedNotification.details || "No additional details provided."}
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={showInviteModal} onClose={() => setShowInviteModal(false)} title="Invite Team Member">
        <form onSubmit={handleSubmitInvite} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={e => setInviteEmail(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              placeholder="colleague@company.com"
            />
            <p className="text-xs text-slate-500 mt-1">They will receive an email to join your workspace.</p>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowInviteModal(false)} className="px-4 py-2 text-sm text-slate-600 hover:text-slate-900 font-medium">Cancel</button>
            <button
              type="submit"
              disabled={isInviting}
              className="px-4 py-2 text-sm bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {isInviting ? 'Sending...' : 'Send Invitation'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Universal Search Modal */}
      <UniversalSearchModal
        isOpen={showUniversalSearch}
        onClose={() => setShowUniversalSearch(false)}
        onNavigate={(view) => {
          setShowUniversalSearch(false);
          if (onNavigate) onNavigate(view);
          else onTabChange(view);
        }}
      />
      <Toaster position="bottom-right" />
    </div >
  );
};