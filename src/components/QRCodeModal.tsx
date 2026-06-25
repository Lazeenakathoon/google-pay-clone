import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../context/AuthContext';
import { Copy, Check, Share2, Info } from 'lucide-react';
import { motion } from 'motion/react';

export const QRCodeModal: React.FC = () => {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);

  if (!user) return null;

  const upiUrl = `upi://pay?pa=${user.upiId}&pn=${encodeURIComponent(user.name)}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(user.upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      id="qr-view-container"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 15 }}
      className="p-6 pb-24 max-w-md mx-auto h-full flex flex-col items-center justify-center"
    >
      <div id="qr-card" className="w-full bg-slate-900 rounded-3xl p-6 shadow-[0_10px_40px_rgba(0,0,0,0.5)] border border-white/10 flex flex-col items-center text-center relative overflow-hidden">
        {/* Subtle GPay Color Top Accent Lines */}
        <div className="absolute top-0 left-0 right-0 h-1 flex">
          <div className="flex-1 bg-[#4285F4]"></div>
          <div className="flex-1 bg-[#EA4335]"></div>
          <div className="flex-1 bg-[#FBBC05]"></div>
          <div className="flex-1 bg-[#34A853]"></div>
        </div>

        {/* Brand header */}
        <div className="flex items-center gap-2 mb-6 mt-2">
          <span className="text-xl font-bold tracking-tight text-slate-100">Google Pay</span>
          <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 font-bold text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider">UPI</span>
        </div>

        {/* User Profile Info */}
        <img
          id="qr-user-avatar"
          src={user.avatar}
          alt={user.name}
          referrerPolicy="no-referrer"
          className="w-16 h-16 rounded-full border-2 border-slate-950 bg-slate-800 object-cover mb-3"
        />
        <h3 id="qr-user-name" className="text-lg font-semibold text-slate-100">{user.name}</h3>
        
        {/* UPI ID block with copy action */}
        <button
          id="copy-upi-btn"
          onClick={handleCopy}
          className="flex items-center gap-1.5 bg-slate-950/40 hover:bg-white/5 text-slate-300 border border-white/5 px-3 py-1.5 rounded-full mt-1.5 mb-6 text-xs transition-colors duration-200 cursor-pointer"
        >
          <span className="font-mono tracking-wide">{user.upiId}</span>
          {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={13} />}
        </button>

        {/* QR Code Container */}
        <div id="qr-code-svg-wrapper" className="p-4 bg-white border border-gray-100 rounded-2xl shadow-inner mb-6">
          <QRCodeSVG 
            value={upiUrl} 
            size={180} 
            level="M"
            includeMargin={true}
            imageSettings={{
              src: "https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?w=40", // Small spacer
              x: undefined,
              y: undefined,
              height: 24,
              width: 24,
              excavate: true,
            }}
          />
        </div>

        {/* Info panel */}
        <div className="flex items-start gap-2 text-left bg-blue-500/10 border border-blue-500/20 p-3 rounded-xl max-w-xs text-xs text-blue-300 mb-4">
          <Info size={16} className="shrink-0 mt-0.5 text-blue-400" />
          <p>Anyone with a UPI application can scan this QR code to securely transfer money directly to your account.</p>
        </div>

        {/* Action button */}
        <button
          id="share-qr-btn"
          onClick={() => alert("QR code link has been copied for sharing!")}
          className="flex items-center justify-center gap-2 text-sm text-blue-400 font-medium hover:text-blue-300 transition-colors cursor-pointer"
        >
          <Share2 size={16} />
          Share QR Code
        </button>
      </div>
    </motion.div>
  );
};
