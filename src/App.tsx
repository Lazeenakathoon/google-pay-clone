import React, { useState, useEffect } from 'react';
import { useAuth, AuthProvider } from './context/AuthContext';
import { BottomNav } from './components/BottomNav';
import { QRCodeModal } from './components/QRCodeModal';
import { AddFundsModal } from './components/AddFundsModal';
import { SendMoneyDrawer } from './components/SendMoneyDrawer';
import { TransactionCard } from './components/TransactionCard';
import { SuggestedContacts } from './components/SuggestedContacts';
import { ActiveTab, Contact, Transaction } from './types';
import { 
  Eye, EyeOff, Plus, Send, Landmark, ArrowRight, 
  QrCode, LogOut, Bell, Search, TrendingUp, Sparkles,
  HelpCircle, UserPlus, LogIn, ChevronRight, History
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

function AppContent() {
  const { user, token, loading, error, login, register, logout, refreshProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [showBalance, setShowBalance] = useState<boolean>(true);
  const [addFundsOpen, setAddFundsOpen] = useState<boolean>(false);
  const [sendMoneyOpen, setSendMoneyOpen] = useState<boolean>(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  // Authentication mode ('login' | 'register')
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Input states
  const [loginPhone, setLoginPhone] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [regName, setRegName] = useState<string>('');
  const [regPhone, setRegPhone] = useState<string>('');
  const [regEmail, setRegEmail] = useState<string>('');
  const [regPassword, setRegPassword] = useState<string>('');
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // App transactions state
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loadingTransactions, setLoadingTransactions] = useState<boolean>(false);

  // Fetch transactions
  const fetchTransactions = async () => {
    if (!token) return;
    setLoadingTransactions(true);
    try {
      const response = await fetch('/api/transactions', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setTransactions(data.transactions);
      }
    } catch (err) {
      console.error('Error fetching transactions:', err);
    } finally {
      setLoadingTransactions(false);
    }
  };

  useEffect(() => {
    if (token && activeTab === 'home') {
      fetchTransactions();
    }
  }, [token, activeTab]);

  useEffect(() => {
    if (token) {
      fetchTransactions();
    }
  }, [token]);

  if (loading) {
    return (
      <div id="app-loading-screen" className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-blue-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-slate-400 tracking-wide">Starting Google Pay...</p>
        </div>
      </div>
    );
  }

  // Demo auto-fill helper
  const handleAutoFillDemo = (phone: string, pass: string) => {
    setLoginPhone(phone);
    setLoginPassword(pass);
    setAuthError(null);
  };

  // Login handler
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);

    const success = await login(loginPhone, loginPassword);
    setAuthLoading(false);
    if (success) {
      setActiveTab('home');
    } else {
      setAuthError(error || 'Invalid credentials. Please try again.');
    }
  };

  // Register handler
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);

    const success = await register(regName, regPhone, regEmail, regPassword);
    setAuthLoading(false);
    if (success) {
      setActiveTab('home');
    } else {
      setAuthError(error || 'Registration failed. Check phone or email uniqueness.');
    }
  };

  const handleContactClick = (contact: Contact) => {
    setSelectedContact(contact);
    setSendMoneyOpen(true);
  };

  const handleQuickActionPay = () => {
    setSelectedContact(null);
    setSendMoneyOpen(true);
  };

  const handleTransactionCompleted = () => {
    fetchTransactions();
    refreshProfile();
  };

  // Unauthenticated Layout
  if (!user) {
    return (
      <div id="unauth-container" className="min-h-screen bg-slate-950 py-10 px-4 flex items-center justify-center relative overflow-hidden">
        {/* Immersive radial glows */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div id="auth-card" className="w-full max-w-md bg-slate-900 rounded-3xl p-8 border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.4)] relative overflow-hidden">
          {/* Top colored stripes */}
          <div className="absolute top-0 left-0 right-0 h-1 flex">
            <div className="flex-1 bg-[#4285F4]"></div>
            <div className="flex-1 bg-[#EA4335]"></div>
            <div className="flex-1 bg-[#FBBC05]"></div>
            <div className="flex-1 bg-[#34A853]"></div>
          </div>

          <div className="flex flex-col items-center text-center mb-8 mt-2">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-2xl font-black mb-3 shadow-[0_0_15px_rgba(59,130,246,0.4)]">
              G
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-100">Google Pay Clone</h2>
            <p className="text-slate-400 text-xs mt-1">Experience secure P2P UPI transfers instantly</p>
          </div>

          <div className="flex gap-4 border-b border-white/5 mb-6 pb-0.5">
            <button
              id="toggle-login-tab"
              onClick={() => { setAuthMode('login'); setAuthError(null); }}
              className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
                authMode === 'login' ? 'border-blue-400 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Log In
            </button>
            <button
              id="toggle-register-tab"
              onClick={() => { setAuthMode('register'); setAuthError(null); }}
              className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
                authMode === 'register' ? 'border-blue-400 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Register
            </button>
          </div>

          {authMode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-phone" className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Phone Number
                </label>
                <input
                  id="login-phone"
                  type="text"
                  placeholder="9876543210"
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 focus:border-blue-500 rounded-2xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 transition-all focus:outline-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="login-password" className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 focus:border-blue-500 rounded-2xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 transition-all focus:outline-none"
                  required
                />
              </div>

              {authError && (
                <div className="bg-rose-500/10 text-rose-400 text-xs font-medium p-3.5 rounded-xl border border-rose-500/20 text-center">
                  {authError}
                </div>
              )}

              <button
                id="login-submit-btn"
                type="submit"
                disabled={authLoading}
                className="w-full bg-[#1A73E8] hover:bg-blue-700 text-white py-3.5 rounded-2xl font-bold transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-blue-900/40 disabled:bg-slate-800 disabled:text-slate-500 disabled:shadow-none mt-6 cursor-pointer"
              >
                {authLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <LogIn size={18} />
                    Secure Log In
                  </>
                )}
              </button>

              {/* Demo Fill Helper Section */}
              <div id="demo-helper" className="pt-6 border-t border-white/5 mt-6 space-y-3">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center">
                  💡 Fast-track testing (Tap to auto-fill demo accounts)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    id="dem-sundar"
                    type="button"
                    onClick={() => handleAutoFillDemo('9876543210', 'sundar123')}
                    className="flex flex-col items-center justify-center p-2 bg-slate-950/40 hover:bg-white/5 border border-white/5 rounded-xl transition-all cursor-pointer"
                  >
                    <span className="text-[10px] font-bold text-slate-200">Sundar</span>
                    <span className="text-[8px] text-slate-400 mt-0.5">$25,000</span>
                  </button>
                  <button
                    id="dem-satya"
                    type="button"
                    onClick={() => handleAutoFillDemo('8765432109', 'satya123')}
                    className="flex flex-col items-center justify-center p-2 bg-slate-950/40 hover:bg-white/5 border border-white/5 rounded-xl transition-all cursor-pointer"
                  >
                    <span className="text-[10px] font-bold text-slate-200">Satya</span>
                    <span className="text-[8px] text-slate-400 mt-0.5">$18,000</span>
                  </button>
                  <button
                    id="dem-sam"
                    type="button"
                    onClick={() => handleAutoFillDemo('7654321098', 'sam123')}
                    className="flex flex-col items-center justify-center p-2 bg-slate-950/40 hover:bg-white/5 border border-white/5 rounded-xl transition-all cursor-pointer"
                  >
                    <span className="text-[10px] font-bold text-slate-200">Sam</span>
                    <span className="text-[8px] text-slate-400 mt-0.5">$32,000</span>
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label htmlFor="reg-name" className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  placeholder="Steve Jobs"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 focus:border-blue-500 rounded-2xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 transition-all focus:outline-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="reg-phone" className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Phone Number
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  placeholder="9876543211"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 focus:border-blue-500 rounded-2xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 transition-all focus:outline-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="reg-email" className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  placeholder="steve@apple.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 focus:border-blue-500 rounded-2xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 transition-all focus:outline-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="reg-password" className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Choose Password
                </label>
                <input
                  id="reg-password"
                  type="password"
                  placeholder="••••••••"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 focus:border-blue-500 rounded-2xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 transition-all focus:outline-none"
                  required
                />
              </div>

              {authError && (
                <div className="bg-rose-500/10 text-rose-400 text-xs font-medium p-3.5 rounded-xl border border-rose-500/20 text-center">
                  {authError}
                </div>
              )}

              <button
                id="register-submit-btn"
                type="submit"
                disabled={authLoading}
                className="w-full bg-[#1A73E8] hover:bg-blue-700 text-white py-3.5 rounded-2xl font-bold transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-blue-900/40 disabled:bg-slate-800 disabled:text-slate-500 disabled:shadow-none mt-6 cursor-pointer"
              >
                {authLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <UserPlus size={18} />
                    Create Free GPay Wallet
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // Authenticated Layout
  return (
    <div id="auth-app-layout" className="min-h-screen bg-slate-950 pb-24 max-w-md mx-auto shadow-2xl relative border-x border-white/5 flex flex-col">
      {/* Background radial soft light for immersion */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-md h-60 bg-blue-500/5 rounded-full blur-[80px] pointer-events-none z-0" />

      {/* Upper Status / Greeting panel */}
      {activeTab === 'home' && (
        <div id="dashboard-header" className="p-6 pb-4 bg-gradient-to-b from-slate-900/40 to-transparent flex items-center justify-between z-10 relative">
          <div className="flex items-center gap-3">
            <button id="header-profile-btn" onClick={() => setActiveTab('profile')}>
              <img
                src={user.avatar}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-full border-2 border-white/10 bg-slate-800 object-cover cursor-pointer hover:border-blue-400 transition-colors shadow-md"
              />
            </button>
            <div className="text-left">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Welcome back</span>
              <span className="text-sm font-bold text-slate-200">{user.name}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-slate-900/60 p-2.5 rounded-full border border-white/10 text-slate-300 hover:text-blue-400 transition-colors cursor-pointer relative">
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
            </div>
            <button 
              id="logout-header-btn"
              onClick={logout}
              className="bg-slate-900/60 p-2.5 rounded-full border border-white/10 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
              title="Log out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Main Tabs Panel with Swipe Fade */}
      <div id="tab-router-outlet" className="px-6 py-4 flex-1 z-10 relative">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="home-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Wallet Balance Card */}
              <div 
                id="wallet-balance-card" 
                className="bg-gradient-to-br from-blue-600 to-indigo-800 rounded-3xl p-6 text-white shadow-[0_12px_40px_rgba(59,130,246,0.25)] border border-blue-400/20 relative overflow-hidden"
              >
                {/* Background decorative blobs */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full translate-x-10 -translate-y-10" />
                <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-white/5 rounded-full" />

                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs text-white/70 font-semibold tracking-wide uppercase">GPay Wallet Balance</span>
                    <div className="flex items-center gap-2 mt-1">
                      <h2 className="text-3xl font-extrabold tracking-tight">
                        {showBalance 
                          ? `$${user.walletBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` 
                          : '••••••'
                        }
                      </h2>
                      <button 
                        id="toggle-balance-visibility"
                        onClick={() => setShowBalance(!showBalance)}
                        className="p-1 hover:bg-white/10 rounded-lg text-white/80 transition-colors cursor-pointer"
                      >
                        {showBalance ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <span className="bg-white/15 backdrop-blur-md text-[10px] font-mono font-bold px-2.5 py-1 rounded-full uppercase tracking-wider text-white/90">
                    Active
                  </span>
                </div>

                <div className="flex items-center justify-between mt-8 pt-4 border-t border-white/10">
                  <div className="text-left">
                    <p className="text-[10px] text-white/60 uppercase font-mono tracking-wider">UPI ID</p>
                    <p className="text-xs font-bold font-mono text-white">{user.upiId}</p>
                  </div>

                  <button
                    id="add-money-trigger-btn"
                    onClick={() => setAddFundsOpen(true)}
                    className="bg-white hover:bg-slate-100 text-blue-600 font-bold text-xs py-2 px-3.5 rounded-xl transition-all duration-200 shadow-md flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus size={14} className="stroke-[3]" />
                    Add Money
                  </button>
                </div>
              </div>

              {/* Quick Actions Grid */}
              <div id="quick-actions-panel" className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Quick Actions
                </h3>
                <div className="grid grid-cols-4 gap-3">
                  <button
                    id="qa-pay"
                    onClick={handleQuickActionPay}
                    className="flex flex-col items-center justify-center bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] hover:border-white/10 p-3 rounded-2xl transition-all duration-200 group focus:outline-none cursor-pointer"
                  >
                    <div className="p-2.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl group-hover:scale-105 transition-all mb-2">
                      <Send size={18} />
                    </div>
                    <span className="text-[11px] font-bold text-slate-200 group-hover:text-blue-400 transition-colors">Send</span>
                  </button>

                  <button
                    id="qa-recharge"
                    onClick={() => setAddFundsOpen(true)}
                    className="flex flex-col items-center justify-center bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] hover:border-white/10 p-3 rounded-2xl transition-all duration-200 group focus:outline-none cursor-pointer"
                  >
                    <div className="p-2.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl group-hover:scale-105 transition-all mb-2">
                      <Landmark size={18} />
                    </div>
                    <span className="text-[11px] font-bold text-slate-200 group-hover:text-blue-400 transition-colors">Top-Up</span>
                  </button>

                  <button
                    id="qa-qr"
                    onClick={() => setActiveTab('qr')}
                    className="flex flex-col items-center justify-center bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] hover:border-white/10 p-3 rounded-2xl transition-all duration-200 group focus:outline-none cursor-pointer"
                  >
                    <div className="p-2.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl group-hover:scale-105 transition-all mb-2">
                      <QrCode size={18} />
                    </div>
                    <span className="text-[11px] font-bold text-slate-200 group-hover:text-blue-400 transition-colors">QR Code</span>
                  </button>

                  <button
                    id="qa-history"
                    onClick={() => setActiveTab('history')}
                    className="flex flex-col items-center justify-center bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] hover:border-white/10 p-3 rounded-2xl transition-all duration-200 group focus:outline-none cursor-pointer"
                  >
                    <div className="p-2.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl group-hover:scale-105 transition-all mb-2">
                      <History size={18} />
                    </div>
                    <span className="text-[11px] font-bold text-slate-200 group-hover:text-blue-400 transition-colors">History</span>
                  </button>
                </div>
              </div>

              {/* Contacts Row */}
              <SuggestedContacts onContactClick={handleContactClick} />

              {/* Recent Transactions List */}
              <div id="recent-transactions-block" className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Recent Activity
                  </h3>
                  <button
                    id="see-all-transactions-btn"
                    onClick={() => setActiveTab('history')}
                    className="text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-0.5 cursor-pointer"
                  >
                    See all
                    <ChevronRight size={14} />
                  </button>
                </div>

                <div className="space-y-2.5">
                  {loadingTransactions ? (
                    <div className="text-center py-6 text-slate-400 text-xs font-semibold">
                      Syncing transactions with GPay...
                    </div>
                  ) : transactions.length > 0 ? (
                    transactions.slice(0, 4).map((tx) => (
                      <TransactionCard key={tx.id} tx={tx} />
                    ))
                  ) : (
                    <div className="text-center py-8 bg-white/[0.02] rounded-2xl border border-white/5 text-slate-400 space-y-1">
                      <TrendingUp size={24} className="mx-auto text-slate-500 animate-pulse" />
                      <p className="text-xs font-semibold">No transactions yet</p>
                      <p className="text-[10px]">Try sending money to a preloaded contact above!</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Secure UPI Badge */}
              <div className="flex items-center justify-center gap-2 bg-white/[0.02] border border-white/5 p-3.5 rounded-2xl text-slate-400 text-[10px] text-center font-medium max-w-xs mx-auto">
                <Sparkles size={14} className="text-blue-400" />
                <span>UPI network transfers are protected by Google Security and 128-bit encryption.</span>
              </div>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4 pb-12"
            >
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h2 className="text-xl font-bold text-slate-100">Transaction History</h2>
                  <p className="text-xs text-slate-400">Complete statement of payments &amp; top-ups</p>
                </div>
                <span className="bg-blue-500/10 text-blue-400 text-xs font-bold px-3 py-1 rounded-full border border-blue-500/20">
                  {transactions.length} Total
                </span>
              </div>

              {/* Transactions logs list */}
              <div className="space-y-3 mt-4">
                {transactions.length > 0 ? (
                  transactions.map((tx) => (
                    <TransactionCard key={tx.id} tx={tx} />
                  ))
                ) : (
                  <div className="text-center py-16 bg-white/[0.02] border border-white/5 rounded-3xl space-y-2 text-slate-400">
                    <History size={32} className="mx-auto text-slate-500" />
                    <p className="text-sm font-semibold">You have no transaction logs</p>
                    <p className="text-xs max-w-xs mx-auto">Start P2P transfers or recharge from a mock bank account to populate this ledger.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'qr' && (
            <QRCodeModal />
          )}

          {activeTab === 'profile' && (
            <motion.div
              key="profile-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6 pb-12"
            >
              {/* Profile Details Header */}
              <div className="bg-white/[0.03] rounded-3xl p-6 border border-white/5 shadow-xl flex flex-col items-center text-center">
                <img
                  id="profile-user-avatar"
                  src={user.avatar}
                  alt={user.name}
                  className="w-20 h-20 rounded-full border-4 border-slate-900 bg-slate-800 object-cover shadow-lg mb-3"
                  referrerPolicy="no-referrer"
                />
                <h3 id="profile-user-name" className="text-lg font-bold text-slate-100">{user.name}</h3>
                <p id="profile-user-upi" className="text-xs text-slate-400 font-mono mt-0.5">{user.upiId}</p>

                <div className="grid grid-cols-2 gap-4 w-full mt-6 pt-6 border-t border-white/5">
                  <div className="bg-slate-950/40 p-3 rounded-2xl text-left border border-white/5">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Wallet Balance</span>
                    <span className="text-base font-extrabold text-blue-400 mt-1 block">
                      ${user.walletBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="bg-slate-950/40 p-3 rounded-2xl text-left border border-white/5">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Linked Bank</span>
                    <span className="text-base font-extrabold text-slate-200 mt-1 block">
                      {user.bankAccountNo}
                    </span>
                  </div>
                </div>
              </div>

              {/* Personal Info Grid */}
              <div className="bg-white/[0.03] rounded-3xl p-5 border border-white/5 shadow-lg text-left space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Account Information</h4>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm py-1 border-b border-white/5">
                    <span className="text-slate-400">Phone Link</span>
                    <span className="font-semibold text-slate-200">{user.phone}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm py-1 border-b border-white/5">
                    <span className="text-slate-400">Email Link</span>
                    <span className="font-semibold text-slate-200">{user.email}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm py-1">
                    <span className="text-slate-400">Joined Network</span>
                    <span className="font-semibold text-slate-200">
                      {new Date(user.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2.5">
                <button
                  id="profile-support-btn"
                  onClick={() => alert("Simulating Google Pay 24/7 Support line. Our team is always here to protect your transaction.")}
                  className="w-full bg-white/[0.03] hover:bg-white/[0.06] border border-white/5 text-slate-200 py-3.5 px-4 rounded-2xl font-bold transition-all text-sm flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <HelpCircle size={18} className="text-blue-400" />
                    Help &amp; Support
                  </span>
                  <ChevronRight size={16} className="text-slate-400" />
                </button>

                <button
                  id="profile-logout-btn"
                  onClick={logout}
                  className="w-full bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 py-3.5 px-4 rounded-2xl font-bold transition-all text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <LogOut size={18} />
                  Log Out from GPay Clone
                </button>
              </div>

              {/* Bottom Copyright disclaimer */}
              <p className="text-center text-[10px] text-slate-500 leading-normal max-w-xs mx-auto">
                Designed for Developer Portfolio. Google Pay and UPI are registered trademarks of Google LLC and National Payments Corporation of India (NPCI).
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Bottom Navigator */}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Drawers / Modals overlay controllers */}
      <AnimatePresence>
        {addFundsOpen && (
          <AddFundsModal
            isOpen={addFundsOpen}
            onClose={() => setAddFundsOpen(false)}
            onSuccess={handleTransactionCompleted}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {sendMoneyOpen && (
          <SendMoneyDrawer
            isOpen={sendMoneyOpen}
            onClose={() => { setSendMoneyOpen(false); setSelectedContact(null); }}
            selectedContact={selectedContact}
            onSuccess={handleTransactionCompleted}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
