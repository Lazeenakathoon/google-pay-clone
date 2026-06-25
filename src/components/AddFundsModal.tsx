import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Landmark, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AddFundsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AddFundsModal: React.FC<AddFundsModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { user, token, refreshProfile } = useAuth();
  const [amount, setAmount] = useState<string>('500');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  if (!isOpen || !user) return null;

  const quickAmounts = ['100', '500', '1000', '5000'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = parseFloat(amount);
    if (isNaN(parsed) || parsed <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/wallet/recharge', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ amount: parsed })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Recharge failed');
      }

      await refreshProfile();
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onSuccess();
        onClose();
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Error occurred while processing recharge');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="add-funds-modal-backdrop" className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-end justify-center">
      <motion.div
        id="add-funds-drawer"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 250 }}
        className="w-full max-w-md bg-slate-900 border-t border-x border-white/10 rounded-t-[32px] p-6 shadow-2xl relative overflow-hidden"
      >
        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              key="success-state"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-12 text-center"
            >
              <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mb-6 text-emerald-400 shadow-inner">
                <CheckCircle2 size={50} className="animate-bounce" />
              </div>
              <h3 className="text-2xl font-bold text-slate-100 mb-2">Recharge Successful!</h3>
              <p className="text-slate-400 text-sm">
                ${parseFloat(amount).toLocaleString()} added to your wallet balance from bank account {user.bankAccountNo}.
              </p>
            </motion.div>
          ) : (
            <motion.div key="form-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {/* Header */}
              <div className="flex items-center gap-3 mb-6">
                <button 
                  id="add-funds-back-btn" 
                  onClick={onClose} 
                  className="p-1.5 hover:bg-white/5 rounded-full text-slate-400 transition-colors cursor-pointer"
                >
                  <ArrowLeft size={20} />
                </button>
                <h3 className="text-xl font-bold text-slate-100">Add Money to GPay Wallet</h3>
              </div>

              {/* Bank Source Card */}
              <div className="flex items-center justify-between p-4 bg-slate-950/40 rounded-2xl border border-white/5 mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20">
                    <Landmark size={20} />
                  </div>
                  <div className="text-left">
                    <p className="text-xs text-slate-500 font-medium">Payment Source</p>
                    <p className="text-sm font-semibold text-slate-200">Simulated Bank Account</p>
                  </div>
                </div>
                <span className="text-xs font-mono font-medium text-slate-400 bg-slate-950 border border-white/10 px-2.5 py-1 rounded-lg">
                  {user.bankAccountNo}
                </span>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="text-center space-y-2">
                  <label htmlFor="amount-input" className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    Enter Top-Up Amount ($)
                  </label>
                  <div className="relative flex items-center justify-center max-w-xs mx-auto">
                    <span className="text-3xl font-bold text-slate-500 mr-1">$</span>
                    <input
                      id="amount-input"
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0"
                      min="1"
                      className="text-4xl font-extrabold text-blue-400 text-center w-40 focus:outline-none border-b-2 border-white/10 focus:border-blue-400 transition-colors py-1 bg-transparent"
                      required
                      autoFocus
                    />
                  </div>
                </div>

                {/* Quick Add Buttons */}
                <div className="grid grid-cols-4 gap-2.5">
                  {quickAmounts.map((q) => (
                    <button
                      key={q}
                      id={`quick-amt-${q}`}
                      type="button"
                      onClick={() => setAmount(q)}
                      className={`py-2 px-3 rounded-xl border text-sm font-semibold transition-all duration-200 cursor-pointer ${
                        amount === q
                          ? 'bg-blue-600 text-white border-blue-600 shadow-[0_0_12px_rgba(59,130,246,0.3)]'
                          : 'bg-slate-950/40 text-slate-300 border-white/5 hover:bg-white/5'
                      }`}
                    >
                      +${q}
                    </button>
                  ))}
                </div>

                {error && (
                  <p className="text-sm text-rose-400 font-medium text-center bg-rose-500/10 py-2.5 rounded-xl border border-rose-500/20">
                    {error}
                  </p>
                )}

                {/* Submit button */}
                <button
                  id="recharge-submit-btn"
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#1A73E8] hover:bg-blue-700 text-white py-4 rounded-2xl font-bold transition-all duration-200 shadow-lg shadow-blue-900/40 flex items-center justify-center gap-2 disabled:bg-slate-800 disabled:text-slate-500 disabled:shadow-none cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Processing Bank Transfer...
                    </>
                  ) : (
                    `Proceed to Add $${parseFloat(amount || '0').toLocaleString()}`
                  )}
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
