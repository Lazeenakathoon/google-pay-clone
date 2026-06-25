import React, { useState, useEffect } from 'react';
import { Contact } from '../types';
import { useAuth } from '../context/AuthContext';
import { Loader2, Users } from 'lucide-react';

interface SuggestedContactsProps {
  onContactClick: (contact: Contact) => void;
}

export const SuggestedContacts: React.FC<SuggestedContactsProps> = ({ onContactClick }) => {
  const { token } = useAuth();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchContacts = async () => {
      try {
        const response = await fetch('/api/contacts', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setContacts(data.contacts);
        }
      } catch (err) {
        console.error('Error fetching suggestions:', err);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchContacts();
    }
  }, [token]);

  if (loading) {
    return (
      <div id="contacts-loading" className="flex items-center justify-center py-6 gap-2 text-slate-400">
        <Loader2 size={16} className="animate-spin text-blue-400" />
        <span className="text-xs font-semibold">Loading contacts...</span>
      </div>
    );
  }

  if (contacts.length === 0) return null;

  // Split name to display first name only on circles to save space
  const getFirstName = (fullName: string) => {
    return fullName.split(' ')[0];
  };

  return (
    <div id="suggested-contacts-block" className="space-y-3">
      <div className="flex items-center gap-1.5 text-slate-400">
        <Users size={16} className="text-blue-400 shrink-0" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Suggested Contacts
        </h3>
      </div>

      {/* Horizontal Scroll bar for clean mobile and desktop layouts */}
      <div 
        id="contacts-bubble-scroller" 
        className="flex items-center gap-4 overflow-x-auto py-2.5 px-1 scrollbar-none"
      >
        {contacts.map((contact) => (
          <button
            key={contact.id}
            id={`suggested-contact-bubble-${contact.id}`}
            onClick={() => onContactClick(contact)}
            className="flex flex-col items-center justify-center shrink-0 group focus:outline-none cursor-pointer"
          >
            {/* Round Avatar with Scale Effect */}
            <div className="relative">
              <img
                src={contact.avatar}
                alt={contact.name}
                className="w-14 h-14 rounded-full bg-slate-800 border-2 border-white/10 group-hover:border-blue-500 group-hover:scale-105 transition-all duration-300 object-cover shadow-lg"
                referrerPolicy="no-referrer"
              />
              {/* Green indicator to represent mock online status */}
              <div className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-slate-900 rounded-full shadow-[0_0_8px_rgba(74,222,128,0.5)]" />
            </div>

            {/* Display Name */}
            <span className="text-[11px] font-semibold text-slate-300 mt-2 group-hover:text-blue-400 transition-colors">
              {getFirstName(contact.name)}
            </span>
            <span className="text-[9px] font-mono text-slate-500 mt-0.5">
              {contact.upiId.split('@')[0]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
