import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  passwordHash: string;
  upiId: string;
  walletBalance: number;
  avatar: string;
  bankAccountNo: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  senderId: string | null; // null for direct bank top-ups
  senderName: string;
  senderUpi: string;
  receiverId: string;
  receiverName: string;
  receiverUpi: string;
  amount: number;
  note: string;
  status: 'success' | 'failed' | 'pending';
  type: 'send' | 'receive' | 'recharge';
  createdAt: string;
}

const DB_FILE = path.join(process.cwd(), 'gpay_db.json');

// Simple crypto-based helper to hash passwords safely without heavy external binaries
export function hashPassword(password: string): string {
  return crypto.createHmac('sha256', 'gpay-clone-secret-key-2026').update(password).digest('hex');
}

const PRELOADED_USERS: User[] = [
  {
    id: 'user-sundar',
    name: 'Sundar Pichai',
    phone: '9876543210',
    email: 'sundar@google.com',
    passwordHash: hashPassword('sundar123'),
    upiId: 'sundar@gpay',
    walletBalance: 25000,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    bankAccountNo: '•••• 4321',
    createdAt: new Date().toISOString()
  },
  {
    id: 'user-satya',
    name: 'Satya Nadella',
    phone: '8765432109',
    email: 'satya@microsoft.com',
    passwordHash: hashPassword('satya123'),
    upiId: 'satya@gpay',
    walletBalance: 18000,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    bankAccountNo: '•••• 8765',
    createdAt: new Date().toISOString()
  },
  {
    id: 'user-sam',
    name: 'Sam Altman',
    phone: '7654321098',
    email: 'sam@openai.com',
    passwordHash: hashPassword('sam123'),
    upiId: 'sam@gpay',
    walletBalance: 32000,
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    bankAccountNo: '•••• 0987',
    createdAt: new Date().toISOString()
  },
  {
    id: 'user-linus',
    name: 'Linus Torvalds',
    phone: '6543210987',
    email: 'linus@linux.org',
    passwordHash: hashPassword('linus123'),
    upiId: 'linus@gpay',
    walletBalance: 5000,
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150',
    bankAccountNo: '•••• 1337',
    createdAt: new Date().toISOString()
  },
  {
    id: 'user-ada',
    name: 'Ada Lovelace',
    phone: '5432109876',
    email: 'ada@science.com',
    passwordHash: hashPassword('ada123'),
    upiId: 'ada@gpay',
    walletBalance: 12000,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    bankAccountNo: '•••• 1815',
    createdAt: new Date().toISOString()
  }
];

interface DbSchema {
  users: User[];
  transactions: Transaction[];
}

function initDb() {
  if (!fs.existsSync(DB_FILE)) {
    const defaultData: DbSchema = {
      users: PRELOADED_USERS,
      transactions: [
        {
          id: 'tx-init-1',
          senderId: 'user-sundar',
          senderName: 'Sundar Pichai',
          senderUpi: 'sundar@gpay',
          receiverId: 'user-satya',
          receiverName: 'Satya Nadella',
          receiverUpi: 'satya@gpay',
          amount: 500,
          note: 'For coffee & snacks',
          status: 'success',
          type: 'send',
          createdAt: new Date(Date.now() - 3600000 * 24).toISOString() // 1 day ago
        },
        {
          id: 'tx-init-2',
          senderId: 'user-sam',
          senderName: 'Sam Altman',
          senderUpi: 'sam@gpay',
          receiverId: 'user-sundar',
          receiverName: 'Sundar Pichai',
          receiverUpi: 'sundar@gpay',
          amount: 2500,
          note: 'API API API usage',
          status: 'success',
          type: 'send',
          createdAt: new Date(Date.now() - 3600000 * 2).toISOString() // 2 hours ago
        }
      ]
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), 'utf-8');
  }
}

export function loadDb(): DbSchema {
  initDb();
  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error('Error loading DB, reverting to preloads', error);
    return { users: PRELOADED_USERS, transactions: [] };
  }
}

export function saveDb(data: DbSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error saving DB', error);
  }
}
