export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  upiId: string;
  walletBalance: number;
  avatar: string;
  bankAccountNo: string;
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  upiId: string;
  avatar: string;
}

export interface Transaction {
  id: string;
  senderId: string | null;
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

export type ActiveTab = 'home' | 'history' | 'qr' | 'profile';
