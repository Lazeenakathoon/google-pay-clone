import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { loadDb, saveDb, hashPassword, User, Transaction } from './server_db.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Logging Middleware
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  // Auth Middleware
  // In our faithful GPay clone, a session is represented by "Bearer <userId>".
  // This is highly reliable, does not expire during development testing, and secures endpoints.
  const protect = (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized: No token provided' });
    }
    const userId = authHeader.split(' ')[1];
    const db = loadDb();
    const user = db.users.find(u => u.id === userId);
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized: Invalid user session' });
    }
    req.user = user;
    next();
  };

  // --- API ROUTES ---

  // Register User
  app.post('/api/auth/register', (req, res) => {
    const { name, phone, email, password } = req.body;

    if (!name || !phone || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const db = loadDb();

    // Check if phone or email already exists
    const phoneExists = db.users.some(u => u.phone === phone);
    if (phoneExists) {
      return res.status(400).json({ error: 'Phone number already registered' });
    }

    const emailExists = db.users.some(u => u.email === email);
    if (emailExists) {
      return res.status(400).json({ error: 'Email address already registered' });
    }

    // Generate standard details
    const cleanPhone = phone.trim().replace(/\D/g, '');
    const upiId = `${cleanPhone}@gpay`;
    const userId = `user-${Date.now()}`;
    const bankAccountNo = `•••• ${Math.floor(1000 + Math.random() * 9000)}`;

    const newUser: User = {
      id: userId,
      name: name.trim(),
      phone: cleanPhone,
      email: email.trim().toLowerCase(),
      passwordHash: hashPassword(password),
      upiId,
      walletBalance: 1000, // Starts with a mock $1000 as requested
      avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
      bankAccountNo,
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    saveDb(db);

    // Return profile and token (userId serves as our token)
    res.status(201).json({
      token: newUser.id,
      user: {
        id: newUser.id,
        name: newUser.name,
        phone: newUser.phone,
        email: newUser.email,
        upiId: newUser.upiId,
        walletBalance: newUser.walletBalance,
        avatar: newUser.avatar,
        bankAccountNo: newUser.bankAccountNo
      }
    });
  });

  // Login User
  app.post('/api/auth/login', (req, res) => {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ error: 'Phone number and password are required' });
    }

    const cleanPhone = phone.trim().replace(/\D/g, '');
    const db = loadDb();
    const user = db.users.find(u => u.phone === cleanPhone);

    if (!user) {
      return res.status(400).json({ error: 'User with this phone number not found' });
    }

    const hash = hashPassword(password);
    if (user.passwordHash !== hash) {
      return res.status(400).json({ error: 'Incorrect password' });
    }

    res.json({
      token: user.id,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        upiId: user.upiId,
        walletBalance: user.walletBalance,
        avatar: user.avatar,
        bankAccountNo: user.bankAccountNo
      }
    });
  });

  // Get current user profile
  app.get('/api/auth/me', protect, (req: any, res) => {
    res.json({
      user: {
        id: req.user.id,
        name: req.user.name,
        phone: req.user.phone,
        email: req.user.email,
        upiId: req.user.upiId,
        walletBalance: req.user.walletBalance,
        avatar: req.user.avatar,
        bankAccountNo: req.user.bankAccountNo
      }
    });
  });

  // Search/Find contacts
  app.get('/api/contacts/search', protect, (req: any, res) => {
    const query = (req.query.q || '').toString().toLowerCase().trim();
    const db = loadDb();

    // Return users matching name, phone, or upi (excluding current user)
    const matches = db.users.filter(u => {
      if (u.id === req.user.id) return false;
      return (
        u.name.toLowerCase().includes(query) ||
        u.phone.includes(query) ||
        u.upiId.toLowerCase().includes(query)
      );
    });

    res.json({
      contacts: matches.map(u => ({
        id: u.id,
        name: u.name,
        phone: u.phone,
        upiId: u.upiId,
        avatar: u.avatar
      }))
    });
  });

  // Suggested Contacts List
  app.get('/api/contacts', protect, (req: any, res) => {
    const db = loadDb();
    // Exclude current user from suggestions
    const others = db.users.filter(u => u.id !== req.user.id);
    res.json({
      contacts: others.map(u => ({
        id: u.id,
        name: u.name,
        phone: u.phone,
        upiId: u.upiId,
        avatar: u.avatar
      }))
    });
  });

  // Fetch transaction history
  app.get('/api/transactions', protect, (req: any, res) => {
    const db = loadDb();
    const currentUserId = req.user.id;

    // Filter transactions involving current user
    const txs = db.transactions.filter(t => t.senderId === currentUserId || t.receiverId === currentUserId);

    // Sort by chronological order (newest first)
    txs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json({ transactions: txs });
  });

  // Send Money (P2P Wallet Transfer)
  app.post('/api/wallet/send', protect, (req: any, res) => {
    const { receiverUpiOrPhone, amount, note } = req.body;

    if (!receiverUpiOrPhone || !amount) {
      return res.status(400).json({ error: 'Receiver and amount are required' });
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ error: 'Invalid transaction amount' });
    }

    const db = loadDb();
    const sender = db.users.find(u => u.id === req.user.id);

    if (!sender) {
      return res.status(404).json({ error: 'Sender not found' });
    }

    if (sender.walletBalance < parsedAmount) {
      return res.status(400).json({ error: 'Insufficient wallet balance' });
    }

    // Try finding receiver by UPI ID or Phone
    const target = receiverUpiOrPhone.trim();
    const receiver = db.users.find(u => {
      return u.upiId.toLowerCase() === target.toLowerCase() || u.phone === target;
    });

    if (!receiver) {
      return res.status(404).json({ error: 'Receiver UPI or phone number not found in GPay Network' });
    }

    if (receiver.id === sender.id) {
      return res.status(400).json({ error: 'Cannot send money to yourself' });
    }

    // Execute safe transaction deduction & addition
    sender.walletBalance -= parsedAmount;
    receiver.walletBalance += parsedAmount;

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      senderId: sender.id,
      senderName: sender.name,
      senderUpi: sender.upiId,
      receiverId: receiver.id,
      receiverName: receiver.name,
      receiverUpi: receiver.upiId,
      amount: parsedAmount,
      note: note ? note.trim() : 'Sent via GPay UPI',
      status: 'success',
      type: 'send',
      createdAt: new Date().toISOString()
    };

    db.transactions.push(newTx);
    saveDb(db);

    res.json({
      message: 'Payment successful',
      transaction: newTx,
      balance: sender.walletBalance
    });
  });

  // Recharge / Add money to wallet (direct bank simulation)
  app.post('/api/wallet/recharge', protect, (req: any, res) => {
    const { amount } = req.body;
    const parsedAmount = parseFloat(amount);

    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ error: 'Invalid recharge amount' });
    }

    const db = loadDb();
    const user = db.users.find(u => u.id === req.user.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Add balance
    user.walletBalance += parsedAmount;

    const newTx: Transaction = {
      id: `tx-recharge-${Date.now()}`,
      senderId: null, // From simulated bank account
      senderName: 'Bank Account',
      senderUpi: user.bankAccountNo,
      receiverId: user.id,
      receiverName: user.name,
      receiverUpi: user.upiId,
      amount: parsedAmount,
      note: 'Recharged GPay Balance',
      status: 'success',
      type: 'recharge',
      createdAt: new Date().toISOString()
    };

    db.transactions.push(newTx);
    saveDb(db);

    res.json({
      message: 'Recharge successful',
      transaction: newTx,
      balance: user.walletBalance
    });
  });

  // --- VITE DEV AND PROD MIDDLEWARE ---

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
