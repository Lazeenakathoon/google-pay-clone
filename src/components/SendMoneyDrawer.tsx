import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Contact } from '../types';
import { Search, ArrowLeft, Loader2, Check, ArrowRight, Wallet, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SendMoneyDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedContact: Contact | null;
  onSuccess: () => void;
}

export const SendMoneyDrawer: React.FC<SendMoneyDrawerProps> = ({ isOpen, onClose, selectedContact, onSuccess }) => {
  const { user, token, refreshProfile } = useAuth();
  const [targetContact, setTargetContact] = useState<Contact | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<Contact[]>([]);
  const [searching, setSearching] = useState<boolean>(false);

  const [amount, setAmount] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  // Set the selected contact if passed from the parent (e.g. clicking suggested contact)
  useEffect(() => {
    if (selectedContact) {
      setTargetContact(selectedContact);
    } else {
      setTargetContact(null);
    }
  }, [selectedContact, isOpen]);

  // Handle Search Input API Call
  useEffect(() => {
    if (!isOpen || selectedContact || targetContact) return;

    const delayDebounceFn = setTimeout(async () => {
      setSearching(true);
      try {
        const response = await fetch(`/api/contacts/search?q=${encodeURIComponent(searchQuery)}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setSearchResults(data.contacts);
        }
      } catch (err) {
        console.error('Error searching contacts:', err);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, isOpen, targetContact, selectedContact]);

  if (!isOpen || !user) return null;

  const handleSelectContact = (contact: Contact) => {
    setError(null);
    setTargetContact(contact);
  };

  const handleResetTarget = () => {
    if (selectedContact) {
      onClose(); // If pre-selected, go back to dashboard
    } else {
      setTargetContact(null);
      setAmount('');
      setNote('');
      setError(null);
    }
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!targetContact) {
      setError('Please select a recipient');
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter a valid amount to send');
      return;
    }

    if (user.walletBalance < parsedAmount) {
      setError(`Insufficient balance. You only have $${user.walletBalance.toLocaleString()}`);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/wallet/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          receiverUpiOrPhone: targetContact.upiId,
          amount: parsedAmount,
          note: note
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Payment transaction failed');
      }

      await refreshProfile();
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onSuccess();
        onClose();
        setAmount('');
        setNote('');
        setTargetContact(null);
      }, 3000);
    } catch (err: any) {
      setError(err.message || 'An error occurred during transfer');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="send-money-backdrop" className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-end justify-center">
      <motion.div
        id="send-money-drawer"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 250 }}
        className="w-full max-w-md bg-slate-900 border-t border-x border-white/10 rounded-t-[32px] p-6 shadow-2xl relative h-[85vh] flex flex-col text-slate-100"
      >
        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              key="payment-success-screen"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col items-center justify-center text-center p-6 relative overflow-hidden"
            >
              {/* Confetti simulation circles in background */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute w-3 h-3 rounded-full bg-blue-500 top-1/4 left-1/4 animate-ping" />
                <div className="absolute w-4 h-4 rounded-full bg-emerald-500 top-1/3 right-1/4 animate-bounce" />
                <div className="absolute w-2 h-2 rounded-full bg-red-400 bottom-1/3 left-1/3 animate-ping" />
                <div className="absolute w-3 h-3 rounded-full bg-yellow-400 bottom-1/4 right-1/3 animate-bounce" />
              </div>

              {/* Verified Big Circle Animation */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                className="w-24 h-24 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mb-6 text-emerald-400 shadow-lg shadow-emerald-500/20"
              >
                <Check size={50} className="stroke-[3]" />
              </motion.div>

              <motion.h3 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-2xl font-bold text-slate-100 mb-1"
              >
                Sent Successfully!
              </motion.h3>
              
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="text-3xl font-extrabold text-blue-400 mt-2 mb-4"
              >
                ${parseFloat(amount).toLocaleString()}
              </motion.p>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="bg-slate-950/40 px-4 py-3 rounded-2xl border border-white/5 flex items-center gap-3 text-left w-full max-w-xs justify-center"
              >
                <img
                  src={targetContact?.avatar}
                  alt={targetContact?.name}
                  className="w-10 h-10 rounded-full bg-slate-800 object-cover"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <p className="text-xs text-slate-500">Paid To</p>
                  <p className="text-sm font-bold text-slate-200">{targetContact?.name}</p>
                  <p className="text-[11px] font-mono text-slate-400">{targetContact?.upiId}</p>
                </div>
              </motion.div>

              {note && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 }}
                  className="text-xs text-slate-400 italic mt-3"
                >
                  &ldquo;{note}&rdquo;
                </motion.p>
              )}
            </motion.div>
          ) : targetContact ? (
            /* PAYMENT DETAILS AND NOTE INPUT FORM */
            <motion.form
              key="payment-form-screen"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              onSubmit={handleSubmitPayment}
              className="flex-1 flex flex-col justify-between"
            >
              {/* Form Upper Details */}
              <div className="space-y-6">
                {/* Back / Profile Header */}
                <div className="flex items-center gap-3">
                  <button
                    id="back-to-contact-select-btn"
                    type="button"
                    onClick={handleResetTarget}
                    className="p-1.5 hover:bg-white/5 rounded-full text-slate-400 transition-colors cursor-pointer"
                  >
                    <ArrowLeft size={20} />
                  </button>
                  <span className="text-sm font-semibold text-slate-400">Back</span>
                </div>

                {/* Recipient Card */}
                <div className="flex flex-col items-center text-center py-4">
                  <img
                    id="pay-receiver-avatar"
                    src={targetContact.avatar}
                    alt={targetContact.name}
                    className="w-20 h-20 rounded-full border-4 border-slate-900 bg-slate-800 object-cover mb-3 shadow-lg"
                    referrerPolicy="no-referrer"
                  />
                  <h4 id="pay-receiver-name" className="text-lg font-bold text-slate-100">{targetContact.name}</h4>
                  <p id="pay-receiver-upi" className="text-xs font-mono text-slate-400 mt-0.5 bg-slate-950/40 px-3 py-1 rounded-full border border-white/5">
                    {targetContact.upiId}
                  </p>
                </div>

                {/* Amount details input */}
                <div className="text-center space-y-2">
                  <label htmlFor="pay-amount-input" className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    Amount to Send
                  </label>
                  <div className="relative flex items-center justify-center max-w-xs mx-auto">
                    <span className="text-3xl font-bold text-slate-500 mr-1">$</span>
                    <input
                      id="pay-amount-input"
                      type="number"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      min="0.01"
                      className="text-4xl font-extrabold text-slate-100 text-center w-48 focus:outline-none border-b-2 border-white/10 focus:border-blue-400 transition-colors py-1 bg-transparent"
                      required
                      autoFocus
                    />
                  </div>

                  {/* Show sender current wallet balance status helper */}
                  <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 pt-2">
                    <Wallet size={14} className="text-blue-400" />
                    <span>Your GPay balance: <strong className="text-slate-200">${user.walletBalance.toLocaleString()}</strong></span>
                  </div>
                </div>

                {/* Note Field */}
                <div className="max-w-xs mx-auto">
                  <input
                    id="pay-note-input"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Add a note (e.g. dinner, rent)"
                    maxLength={50}
                    className="w-full text-center bg-slate-950/40 border border-white/5 hover:border-white/10 focus:bg-slate-950 focus:border-blue-500 rounded-xl px-4 py-3 text-sm text-slate-200 transition-all focus:outline-none"
                  />
                </div>
              </div>

              {/* Lower confirmation part */}
              <div className="space-y-3 pt-4 border-t border-white/5">
                {error && (
                  <div className="flex items-center gap-2 text-sm text-rose-400 font-medium bg-rose-500/10 p-3 rounded-xl border border-rose-500/20">
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  id="pay-confirm-btn"
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#1A73E8] hover:bg-blue-700 text-white py-4 rounded-2xl font-bold transition-all duration-200 shadow-lg shadow-blue-900/40 flex items-center justify-center gap-2 disabled:bg-slate-800 disabled:text-slate-500 disabled:shadow-none cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Securing GPay Transfer...
                    </>
                  ) : (
                    <>
                      Pay ${amount ? parseFloat(amount).toLocaleString() : '0.00'}
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </div>
            </motion.form>
          ) : (
            /* CONTACT SEARCH VIEW */
            <motion.div
              key="contact-select-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col h-full"
            >
              {/* Drawer Top Handle Indicator */}
              <div className="w-12 h-1.5 bg-slate-700 rounded-full mx-auto mb-4 cursor-pointer" onClick={onClose} />

              <div className="flex items-center justify-between mb-5">
                <h3 className="text-xl font-bold text-slate-100">Send Money via UPI</h3>
                <button
                  id="send-money-close-btn"
                  onClick={onClose}
                  className="text-xs font-bold text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 px-3 py-1.5 rounded-full cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              {/* Search input field */}
              <div className="relative mb-5">
                <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  id="contact-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Enter name, phone, or UPI ID..."
                  className="w-full pl-11 pr-4 py-3 bg-slate-950 border border-white/10 rounded-2xl text-sm focus:outline-none focus:border-blue-400 transition-all text-slate-100"
                  autoFocus
                />
              </div>

              {/* Search list */}
              <div id="search-results-container" className="flex-1 overflow-y-auto space-y-2 pr-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  {searchQuery ? 'Search Results' : 'Search Contacts'}
                </p>

                {searching ? (
                  <div className="flex items-center justify-center py-10 text-slate-400 gap-2">
                    <Loader2 size={18} className="animate-spin text-blue-400" />
                    <span className="text-sm">Searching network...</span>
                  </div>
                ) : searchResults.length > 0 ? (
                  searchResults.map((contact) => (
                    <button
                      key={contact.id}
                      type="button"
                      onClick={() => handleSelectContact(contact)}
                      className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-white/5 active:bg-white/10 transition-all text-left group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={contact.avatar}
                          alt={contact.name}
                          className="w-11 h-11 rounded-full bg-slate-800 border border-white/5 object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <p className="font-semibold text-slate-200 text-sm group-hover:text-blue-400 transition-colors">
                            {contact.name}
                          </p>
                          <p className="text-[11px] text-slate-400 font-mono mt-0.5">{contact.upiId}</p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-blue-400 bg-blue-500/10 group-hover:bg-blue-600 group-hover:text-white px-2.5 py-1 rounded-full transition-all">
                        Pay
                      </span>
                    </button>
                  ))
                ) : searchQuery ? (
                  <div className="text-center py-12 text-slate-500 space-y-2">
                    <AlertCircle size={24} className="mx-auto text-slate-600" />
                    <p className="text-sm font-medium">No UPI IDs match &ldquo;{searchQuery}&rdquo;</p>
                    <p className="text-xs">Double check spelling or try 9876543210 (Sundar).</p>
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-500 space-y-1">
                    <p className="text-sm font-medium">Type to search the GPay directory</p>
                    <p className="text-xs">Search for preloaded users or anyone on the network!</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
