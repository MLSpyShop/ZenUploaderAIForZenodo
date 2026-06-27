import React, { useState, useEffect } from 'react';
import { 
  Upload, Globe, Key, Clock, BookOpen, Bot, ShieldAlert, CheckCircle, 
  Settings, HelpCircle, ExternalLink, Info, Menu, X 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TokenConfig, HistoryItem } from './types';
import TokenConfigPanel from './components/TokenConfig';
import Uploader from './components/Uploader';
import DepositionList from './components/DepositionList';
import ZenodoSupportBot from './components/ZenodoSupportBot';
import ZenodoGuide from './components/ZenodoGuide';
import Home from './components/Home';

const DEFAULT_TOKENS: TokenConfig = {
  sandboxToken: '',
  productionToken: '',
  figshareToken: '',
  activeEnv: 'production',
  geminiApiKey: '',
};

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<'home' | 'uploader' | 'browser' | 'settings' | 'history' | 'guide'>('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // persistent states in localStorage
  const [tokenConfig, setTokenConfig] = useState<TokenConfig>(() => {
    const saved = localStorage.getItem('zenodo_uploader_tokens');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure all required fields exist
        return { ...DEFAULT_TOKENS, ...parsed };
      } catch (e) {
        console.error('Error parsing saved tokens:', e);
      }
    }
    return DEFAULT_TOKENS;
  });

  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem('zenodo_uploader_history');
    return saved ? JSON.parse(saved) : [];
  });

  // Token Validation states
  const [isValidating, setIsValidating] = useState(false);
  const [isValid, setIsValid] = useState<boolean | null>(null);
  
  // Triggers reload of list when successful upload occurs
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Save tokens to local storage on change
  useEffect(() => {
    localStorage.setItem('zenodo_uploader_tokens', JSON.stringify(tokenConfig));
  }, [tokenConfig]);

  // Save history to local storage on change
  useEffect(() => {
    localStorage.setItem('zenodo_uploader_history', JSON.stringify(history));
  }, [history]);

  // Validate active token
  const validateToken = async (): Promise<boolean> => {
    const activeToken = tokenConfig.productionToken;

    if (!activeToken) {
      setIsValid(false);
      return false;
    }

    setIsValidating(true);
    setIsValid(null);

    try {
      const res = await fetch(`/api/zenodo/depositions?env=production&token=${activeToken}`);
      const valid = res.ok;
      setIsValid(valid);
      return valid;
    } catch (err) {
      setIsValid(false);
      return false;
    } finally {
      setIsValidating(false);
    }
  };

  // Callback on successful deposition creation
  const handleUploadSuccess = (
    depositionId: number, 
    title: string, 
    fileName: string, 
    status: 'draft' | 'published'
  ) => {
    const newItem: HistoryItem = {
      id: Math.random().toString(36).substring(2, 9),
      depositionId,
      title,
      fileName,
      env: tokenConfig.activeEnv,
      timestamp: new Date().toLocaleString(),
      status,
    };

    setHistory(prev => [newItem, ...prev]);
    setRefreshTrigger(prev => prev + 1); // trigger list refresh
  };

  // Clear history log
  const clearHistory = () => {
    if (window.confirm("Are you sure you want to clear your local upload history log? This will not affect your uploaded documents on Zenodo.")) {
      setHistory([]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans" id="app-root">
      {/* Mobile Sticky Header */}
      <header className="md:hidden bg-slate-900 text-white px-5 py-4 flex items-center justify-between border-b border-slate-950 sticky top-0 z-50">
        <div className="flex items-center gap-2.5">
          <img src="/src/assets/images/paperpusher_logo_1782571217715.jpg" alt="PaperPusher Logo" className="w-9 h-9 rounded-xl shadow-indigo-600/30" />
          <div>
            <h1 className="font-sans font-black text-xs text-white uppercase tracking-tight leading-none">
              PaperPusher
            </h1>
            <span className="text-[8px] text-indigo-400 font-mono tracking-widest uppercase font-black block mt-0.5">
              Repository Tool
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-wider bg-amber-950/50 border border-amber-500/20 text-amber-400">
            Connected
          </span>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Dropdown Navigation */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden bg-slate-900 border-b border-slate-950 overflow-hidden sticky top-[61px] z-40"
          >
            <div className="p-4 space-y-1.5">
              <button
                type="button"
                id="mob-nav-home"
                onClick={() => { setActiveTab('home'); setIsMobileMenuOpen(false); }}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-extrabold flex items-center gap-3 transition-all cursor-pointer border-2 ${
                  activeTab === 'home'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/15'
                    : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-850 hover:text-slate-100'
                }`}
              >
                <Info className="w-4.5 h-4.5" />
                Home
              </button>

              <button
                type="button"
                id="mob-nav-uploader"
                onClick={() => { setActiveTab('uploader'); setIsMobileMenuOpen(false); }}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-extrabold flex items-center gap-3 transition-all cursor-pointer border-2 ${
                  activeTab === 'uploader'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/15'
                    : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-850 hover:text-slate-100'
                }`}
              >
                <Upload className="w-4.5 h-4.5" />
                AI PDF Uploader
              </button>

              <button
                type="button"
                id="mob-nav-browser"
                onClick={() => { setActiveTab('browser'); setIsMobileMenuOpen(false); }}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-extrabold flex items-center gap-3 transition-all cursor-pointer border-2 ${
                  activeTab === 'browser'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/15'
                    : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-850 hover:text-slate-100'
                }`}
              >
                <Globe className="w-4.5 h-4.5" />
                Repository Browser
              </button>

              <button
                type="button"
                id="mob-nav-history"
                onClick={() => { setActiveTab('history'); setIsMobileMenuOpen(false); }}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-extrabold flex items-center gap-3 transition-all cursor-pointer border-2 ${
                  activeTab === 'history'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/15'
                    : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-850 hover:text-slate-100'
                }`}
              >
                <Clock className="w-4.5 h-4.5" />
                Upload Logs
              </button>

              <button
                type="button"
                id="mob-nav-settings"
                onClick={() => { setActiveTab('settings'); setIsMobileMenuOpen(false); }}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-extrabold flex items-center gap-3 transition-all cursor-pointer border-2 ${
                  activeTab === 'settings'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/15'
                    : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-850 hover:text-slate-100'
                }`}
              >
                <Key className="w-4.5 h-4.5" />
                API Settings
              </button>

              <button
                type="button"
                id="mob-nav-guide"
                onClick={() => { setActiveTab('guide'); setIsMobileMenuOpen(false); }}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-extrabold flex items-center gap-3 transition-all cursor-pointer border-2 ${
                  activeTab === 'guide'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/15'
                    : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-850 hover:text-slate-100'
                }`}
              >
                <BookOpen className="w-4.5 h-4.5" />
                User Guides & Help
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side Navigation Bar - Hidden on mobile, shown on md screens up */}
      <aside className="hidden md:flex md:w-64 bg-slate-900 text-slate-300 flex-col justify-between shrink-0 border-r-2 border-slate-950 min-h-screen sticky top-0">
        <div className="p-6">
          {/* Brand Logo & Header */}
          <div className="flex items-center gap-3 mb-8">
            <img src="/src/assets/images/paperpusher_logo_1782571217715.jpg" alt="PaperPusher Logo" className="w-11 h-11 rounded-2xl shadow-lg shadow-indigo-600/35 border border-indigo-500" />
            <div>
              <h1 className="font-sans font-black text-sm text-white tracking-tight leading-none uppercase">
                PaperPusher
              </h1>
              <span className="text-[9px] text-indigo-400 font-mono tracking-widest uppercase font-black block mt-1">
                Repository Tool
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-2">
            <button
              type="button"
              id="nav-home"
              onClick={() => setActiveTab('home')}
              className={`w-full py-3 px-4 rounded-xl text-xs font-extrabold flex items-center gap-3 transition-all cursor-pointer border-2 ${
                activeTab === 'home'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/15'
                  : 'bg-transparent border-transparent hover:bg-slate-850 text-slate-400 hover:text-slate-100'
              }`}
            >
              <Info className="w-4.5 h-4.5" />
              Home
            </button>

            <button
              type="button"
              id="nav-uploader"
              onClick={() => setActiveTab('uploader')}
              className={`w-full py-3 px-4 rounded-xl text-xs font-extrabold flex items-center gap-3 transition-all cursor-pointer border-2 ${
                activeTab === 'uploader'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/15'
                  : 'bg-transparent border-transparent hover:bg-slate-850 text-slate-400 hover:text-slate-100'
              }`}
            >
              <Upload className="w-4.5 h-4.5" />
              AI PDF Uploader
            </button>

            <button
              type="button"
              id="nav-browser"
              onClick={() => setActiveTab('browser')}
              className={`w-full py-3 px-4 rounded-xl text-xs font-extrabold flex items-center gap-3 transition-all cursor-pointer border-2 ${
                activeTab === 'browser'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/15'
                  : 'bg-transparent border-transparent hover:bg-slate-850 text-slate-400 hover:text-slate-100'
              }`}
            >
              <Globe className="w-4.5 h-4.5" />
              Repository Browser
            </button>

            <button
              type="button"
              id="nav-history"
              onClick={() => setActiveTab('history')}
              className={`w-full py-3 px-4 rounded-xl text-xs font-extrabold flex items-center gap-3 transition-all cursor-pointer border-2 ${
                activeTab === 'history'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/15'
                  : 'bg-transparent border-transparent hover:bg-slate-850 text-slate-400 hover:text-slate-100'
              }`}
            >
              <Clock className="w-4.5 h-4.5" />
              Upload Logs
            </button>

            <button
              type="button"
              id="nav-settings"
              onClick={() => setActiveTab('settings')}
              className={`w-full py-3 px-4 rounded-xl text-xs font-extrabold flex items-center gap-3 transition-all cursor-pointer border-2 ${
                activeTab === 'settings'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/15'
                  : 'bg-transparent border-transparent hover:bg-slate-850 text-slate-400 hover:text-slate-100'
              }`}
            >
              <Key className="w-4.5 h-4.5" />
              API Settings
            </button>

            <button
              type="button"
              id="nav-guide"
              onClick={() => setActiveTab('guide')}
              className={`w-full py-3 px-4 rounded-xl text-xs font-extrabold flex items-center gap-3 transition-all cursor-pointer border-2 ${
                activeTab === 'guide'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/15'
                  : 'bg-transparent border-transparent hover:bg-slate-850 text-slate-400 hover:text-slate-100'
              }`}
            >
              <BookOpen className="w-4.5 h-4.5" />
              User Guides & Help
            </button>
          </nav>
        </div>

        {/* Sidebar Footer / Environment Status */}
        <div className="p-6 border-t-2 border-slate-950 bg-slate-950/65 text-center space-y-4">
          <div className="flex flex-col items-center">
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-2">
              Status
            </span>
            <span className="px-3 py-1.5 rounded-xl text-[9px] font-black border-2 uppercase tracking-widest bg-amber-950/50 border-amber-500/20 text-amber-400">
              Production Active
            </span>
          </div>

          <div className="text-[10px] text-slate-400 font-medium flex items-center justify-center gap-1.5 pt-1">
            <Bot className="w-4 h-4 text-indigo-400" />
            <span>Gemini Metareader v2</span>
          </div>
        </div>
      </aside>

      {/* Main Panel Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Header Bar */}
        <header className="bg-white border-b-2 border-slate-200 px-4 py-4 md:px-8 md:py-5.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm">
          <div>
            <h2 className="font-sans font-black text-slate-900 text-lg md:text-xl tracking-tight uppercase">
              {activeTab === 'home' && 'PaperPusher Home'}
              {activeTab === 'uploader' && 'AI PDF Uploader'}
              {activeTab === 'browser' && 'Repository Browser'}
              {activeTab === 'history' && 'Local Upload History'}
              {activeTab === 'settings' && 'API Access Tokens'}
              {activeTab === 'guide' && 'User Guides & Help'}
            </h2>
            <p className="text-[11px] md:text-xs text-slate-500 font-semibold mt-1">
              {activeTab === 'home' && 'Welcome to your research dissemination hub.'}
              {activeTab === 'uploader' && 'Upload research papers with instant, smart metadata extraction.'}
              {activeTab === 'browser' && 'Browse, inspect, manage, and publish your research repository depositions.'}
              {activeTab === 'history' && 'Locally stored log of deposition uploads processed on this device.'}
              {activeTab === 'settings' && 'Configure and verify your API Access Tokens for secure authentication.'}
              {activeTab === 'guide' && 'Comprehensive guides on using the PaperPusher application.'}
            </p>
          </div>

          {/* Quick status button */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-2">
              <span className="text-[9px] font-black text-slate-400 block uppercase tracking-wider">Connection Status</span>
              {isValid === true ? (
                <span className="text-xs text-emerald-650 font-extrabold flex items-center gap-1.5 mt-0.5 justify-end">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span> CONNECTED
                </span>
              ) : (
                <span className="text-xs text-slate-400 font-bold flex items-center gap-1.5 mt-0.5 justify-end">
                  <span className="w-1.5 h-1.5 bg-slate-300 rounded-full"></span> OFFLINE
                </span>
              )}
            </div>
          </div>
        </header>

        {/* Tab Panel Renderers */}
        <div className="p-4 md:p-8 max-w-5xl w-full mx-auto flex-1">
          {activeTab === 'home' && (
            <Home 
              setActiveTab={setActiveTab} 
              tokenConfig={tokenConfig}
              setTokenConfig={setTokenConfig}
              validateToken={validateToken}
              isValidating={isValidating}
              isValid={isValid}
            />
          )}
          {activeTab === 'uploader' && (
            <div className="space-y-6">
              {/* Token warning if not configured */}
              {!tokenConfig.productionToken && (
                <div className="p-5 bg-indigo-50 border-2 border-indigo-100 rounded-2xl flex items-start gap-3.5 text-xs text-indigo-900 shadow-sm animate-fade-in">
                  <Info className="w-5.5 h-5.5 text-indigo-500 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="opacity-95 leading-relaxed font-semibold">
                      <span className="font-extrabold text-indigo-950">Before you begin: </span>
                      You need to configure your Gemini API key, and Zenodo, Figshare, Internet Archive, GitHub, Blogger, Substack, LinkedIn, Facebook, X (Twitter), ResearchGate, Academia.edu, Medium, ORCID, Bluesky, Mastodon, and Reddit Access Tokens in the <button onClick={() => setActiveTab('settings')} className="font-black underline text-indigo-700 hover:text-indigo-900 cursor-pointer transition-all">API Settings</button> tab to upload your research papers and analyze metadata.
                    </p>
                  </div>
                </div>
              )}

              <Uploader 
                tokenConfig={tokenConfig} 
                onUploadSuccess={handleUploadSuccess} 
              />
            </div>
          )}

          {activeTab === 'browser' && (
            <DepositionList 
              tokenConfig={tokenConfig} 
              refreshTrigger={refreshTrigger} 
            />
          )}

          {activeTab === 'settings' && (
            <TokenConfigPanel
              config={tokenConfig}
              onChange={setTokenConfig}
              onValidate={validateToken}
              isValidating={isValidating}
              isValid={isValid}
            />
          )}

          {activeTab === 'history' && (
            <div className="space-y-6" id="history-panel">
              <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm overflow-hidden">
                <div className="p-5 border-b-2 border-slate-250 bg-slate-50/70 flex justify-between items-center">
                  <h3 className="font-sans font-extrabold text-slate-800 text-sm">
                    Local Upload History Log
                  </h3>
                  {history.length > 0 && (
                    <button
                      type="button"
                      id="clear-history-btn"
                      onClick={clearHistory}
                      className="text-xs text-rose-600 hover:text-rose-800 font-extrabold hover:underline cursor-pointer"
                    >
                      Clear History Log
                    </button>
                  )}
                </div>

                {history.length === 0 ? (
                  <div className="p-12 text-center" id="history-empty">
                    <Clock className="w-14 h-14 text-slate-300 mx-auto mb-4" />
                    <h4 className="font-sans font-extrabold text-slate-800 text-base">History Empty</h4>
                    <p className="text-xs text-slate-400 mt-1.5 max-w-sm mx-auto leading-relaxed">
                      Any paper uploads or drafts created in this browser session will be logged here for quick reference.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-150 text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">
                          <th className="py-4 px-5">Timestamp</th>
                          <th className="py-4 px-5">Zenodo ID</th>
                          <th className="py-4 px-5">Paper Title</th>
                          <th className="py-4 px-5">Filename</th>
                          <th className="py-4 px-5">Env</th>
                          <th className="py-4 px-5 text-right">External Link</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs font-semibold">
                        {history.map(item => (
                          <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-4 px-5 text-slate-500 whitespace-nowrap">{item.timestamp}</td>
                            <td className="py-4 px-5 font-mono font-black text-slate-700">{item.depositionId}</td>
                            <td className="py-4 px-5 font-bold text-slate-800 max-w-xs truncate" title={item.title}>
                              {item.title}
                            </td>
                            <td className="py-4 px-5 text-slate-500 truncate max-w-[150px]" title={item.fileName}>
                              {item.fileName}
                            </td>
                            <td className="py-4 px-5">
                              <span className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold ${
                                item.env === 'sandbox'
                                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                  : 'bg-amber-50 text-amber-700 border border-amber-250'
                              }`}>
                                {item.env}
                              </span>
                            </td>
                            <td className="py-4 px-5 text-right">
                              <a
                                href={
                                  item.env === 'sandbox'
                                    ? `https://sandbox.zenodo.org/uploads/${item.depositionId}`
                                    : `https://zenodo.org/uploads/${item.depositionId}`
                                }
                                target="_blank"
                                referrerPolicy="no-referrer"
                                className="inline-flex items-center gap-1 text-indigo-600 hover:underline font-extrabold"
                              >
                                View Draft <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'guide' && (
            <ZenodoGuide />
          )}
        </div>
      </main>
      <ZenodoSupportBot />
    </div>
  );
}
