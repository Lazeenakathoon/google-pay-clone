import React, { useState } from 'react';
import { Transaction } from '../types';
import { ArrowUpRight, ArrowDownLeft, Landmark, ChevronDown, ChevronUp, Calendar, CheckCircle, HelpCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface TransactionCardProps {
  tx: Transaction;
}

export const TransactionCard: React.FC<TransactionCardProps> = ({ tx }) => {
  const { user } = useAuth();
  const [expanded, setExpanded] = useState<boolean>(false);

  if (!user) return null;

  // Identify if we are sender or receiver
  const isSender = tx.senderId === user.id;
  const isRecharge = tx.type === 'recharge';

  // Format date helper
  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoString;
    }
  };

  // Determine styles depending on transaction direction
  let directionIcon = <ArrowUpRight size={18} />;
  let colorClass = 'text-rose-400 bg-rose-500/10 border-rose-500/20';
  let title = tx.receiverName;
  let upiLabel = tx.receiverUpi;
  let amountPrefix = '-';
  let amountColor = 'text-slate-100 font-bold';

  if (isRecharge) {
    directionIcon = <Landmark size={18} />;
    colorClass = 'text-blue-400 bg-blue-500/10 border-blue-500/20';
    title = 'Wallet Top-Up';
    upiLabel = `From Bank: ${tx.senderUpi}`;
    amountPrefix = '+';
    amountColor = 'text-blue-400 font-bold';
  } else if (!isSender) {
    directionIcon = <ArrowDownLeft size={18} />;
    colorClass = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    title = tx.senderName;
    upiLabel = tx.senderUpi;
    amountPrefix = '+';
    amountColor = 'text-emerald-400 font-bold';
  }

  return (
    <div 
      id={`tx-card-${tx.id}`}
      className="bg-white/[0.03] hover:bg-white/[0.05] border border-white/5 rounded-2xl transition-all duration-200 overflow-hidden"
    >
      {/* Clickable Header for Collapsing/Expanding details */}
      <button
        id={`tx-toggle-btn-${tx.id}`}
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 text-left focus:outline-none cursor-pointer"
      >
        <div className="flex items-center gap-3">
          {/* Circular directional indicator icon */}
          <div className={`p-2.5 rounded-full border ${colorClass} shrink-0 shadow-sm`}>
            {directionIcon}
          </div>
          <div>
            <h4 className="font-semibold text-slate-200 text-sm">{title}</h4>
            <p className="text-xs text-slate-400 font-mono mt-0.5">{upiLabel}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-right">
          <div>
            <p className={`text-base font-extrabold ${amountColor}`}>
              {amountPrefix}${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">
              {new Date(tx.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </p>
          </div>
          <div className="text-slate-400">
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
        </div>
      </button>

      {/* Expanded view */}
      {expanded && (
        <div 
          id={`tx-expanded-${tx.id}`}
          className="bg-slate-950/20 border-t border-white/5 px-4 py-3.5 space-y-3.5 text-xs text-slate-300"
        >
          {/* Note section */}
          {tx.note && (
            <div className="bg-slate-950/40 p-3 rounded-xl border border-white/5 text-left">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Payment Message</span>
              <p className="text-slate-200 italic font-medium">&ldquo;{tx.note}&rdquo;</p>
            </div>
          )}

          {/* Transaction Metadata Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-1.5">
              <Calendar size={14} className="text-slate-400 shrink-0" />
              <div>
                <span className="text-[9px] text-slate-400 font-bold block uppercase">Date &amp; Time</span>
                <span className="text-[11px] text-slate-200 font-semibold">{formatDate(tx.createdAt)}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <CheckCircle size={14} className="text-emerald-400 shrink-0" />
              <div>
                <span className="text-[9px] text-slate-400 font-bold block uppercase">UPI Status</span>
                <span className="text-[11px] text-emerald-400 font-bold capitalize">{tx.status}</span>
              </div>
            </div>
          </div>

          {/* Mock Reference ID */}
          <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[10px] text-slate-500">
            <span>UPI Ref No: <strong className="font-mono text-slate-400">TXN{tx.id.replace(/\D/g, '') || Math.floor(Math.random()*1000000)}</strong></span>
            <span className="flex items-center gap-1 text-blue-400 cursor-pointer hover:underline font-medium">
              <HelpCircle size={10} />
              Need Help?
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
