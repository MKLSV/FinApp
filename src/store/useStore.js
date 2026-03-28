import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { generateId, getCurrentMonth, getMonthRange } from '../utils/helpers';

// Custom localStorage wrapper with quota-exceeded handling
const safeLocalStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value);
    } catch {
      console.warn('Storage quota exceeded, clearing old receipt images...');
      try {
        const data = JSON.parse(localStorage.getItem(name) || '{}');
        if (data.state?.receipts) {
          // Remove images from older receipts to free space, keep last 3
          const len = data.state.receipts.length;
          data.state.receipts = data.state.receipts.map((r, i) => {
            if (r.image && i < len - 3) return { ...r, image: null };
            return r;
          });
          localStorage.setItem(name, JSON.stringify(data));
        }
        localStorage.setItem(name, value);
      } catch {
        console.error('Failed to persist state even after cleanup');
      }
    }
  },
  removeItem: (name) => {
    try { localStorage.removeItem(name); } catch { /* ignore */ }
  },
};

const useStore = create(
  persist(
    (set, get) => ({
      // Auth
      user: null,
      isAuthenticated: false,

      login: (email, password) => {
        const users = get().users || [];
        const user = users.find(u => u.email === email);
        if (!user) return { error: 'Пользователь не найден' };
        if (user.password !== password) return { error: 'Неверный пароль' };
        set({ user: { id: user.id, email: user.email, name: user.name }, isAuthenticated: true });
        return { success: true };
      },

      register: (email, password, name) => {
        const users = get().users || [];
        if (users.find(u => u.email === email)) return { error: 'Email уже зарегистрирован' };
        const newUser = { id: generateId(), email, password, name: name || '', createdAt: new Date().toISOString() };
        set({ users: [...users, newUser], user: { id: newUser.id, email, name: name || '' }, isAuthenticated: true });
        return { success: true };
      },

      logout: () => set({ user: null, isAuthenticated: false }),

      users: [],

      // Theme
      theme: 'dark',
      toggleTheme: () => set(s => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),

      // Transactions
      transactions: [],

      addTransaction: (data) => {
        const tx = {
          id: generateId(),
          userId: get().user?.id,
          ...data,
          createdAt: new Date().toISOString(),
        };
        set(s => ({ transactions: [...s.transactions, tx] }));
        return tx;
      },

      addTransactions: (items) => {
        const userId = get().user?.id;
        const txs = items.map(data => ({
          id: generateId(),
          userId,
          ...data,
          createdAt: new Date().toISOString(),
        }));
        set(s => ({ transactions: [...s.transactions, ...txs] }));
        return txs;
      },

      updateTransaction: (id, data) => {
        set(s => ({
          transactions: s.transactions.map(t => t.id === id ? { ...t, ...data } : t),
        }));
      },

      deleteTransaction: (id) => {
        set(s => ({
          transactions: s.transactions.filter(t => t.id !== id),
        }));
      },

      getUserTransactions: () => {
        const { transactions, user } = get();
        if (!user) return [];
        return transactions.filter(t => t.userId === user.id);
      },

      getMonthTransactions: (month) => {
        const all = get().getUserTransactions();
        const { start, end } = getMonthRange(month);
        return all.filter(t => t.date >= start && t.date <= end);
      },

      getMonthSummary: (month) => {
        const txs = get().getMonthTransactions(month);
        let income = 0, expenses = 0;
        txs.forEach(t => {
          if (t.type === 'income') income += Number(t.amount);
          else expenses += Number(t.amount);
        });
        return { income, expenses, balance: income - expenses };
      },

      getExpensesByCategory: (month) => {
        const txs = get().getMonthTransactions(month);
        const map = {};
        txs.filter(t => t.type === 'expense' || t.type === 'deduction').forEach(t => {
          if (!map[t.categoryId]) map[t.categoryId] = 0;
          map[t.categoryId] += Number(t.amount);
        });
        return Object.entries(map)
          .map(([categoryId, amount]) => ({ categoryId, amount }))
          .sort((a, b) => b.amount - a.amount);
      },

      // Receipts
      receipts: [],
      addReceipt: (data) => {
        const receipt = { id: generateId(), userId: get().user?.id, ...data, createdAt: new Date().toISOString() };
        set(s => ({ receipts: [...s.receipts, receipt] }));
        return receipt;
      },

      getReceiptById: (id) => {
        return get().receipts.find(r => r.id === id) || null;
      },

      getUserReceipts: () => {
        const { receipts, user } = get();
        if (!user) return [];
        return receipts
          .filter(r => r.userId === user.id)
          .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      },

      // Payslips
      payslips: [],
      addPayslip: (data) => {
        const payslip = { id: generateId(), userId: get().user?.id, ...data, createdAt: new Date().toISOString() };
        set(s => ({ payslips: [...s.payslips, payslip] }));
        return payslip;
      },

      // Mortgages (משכנתא)
      mortgages: [],
      addMortgage: (data) => {
        const m = { id: generateId(), userId: get().user?.id, status: 'active', paidMonths: 0, ...data, createdAt: new Date().toISOString() };
        set(s => ({ mortgages: [...s.mortgages, m] }));
        return m;
      },
      updateMortgage: (id, data) => {
        set(s => ({ mortgages: s.mortgages.map(m => m.id === id ? { ...m, ...data } : m) }));
      },
      deleteMortgage: (id) => {
        set(s => ({ mortgages: s.mortgages.filter(m => m.id !== id) }));
      },
      getUserMortgages: () => {
        const { mortgages, user } = get();
        if (!user) return [];
        return mortgages.filter(m => m.userId === user.id);
      },

      // Credits (הלוואות)
      credits: [],
      addCredit: (data) => {
        const credit = { id: generateId(), userId: get().user?.id, status: 'active', paidMonths: 0, ...data, createdAt: new Date().toISOString() };
        set(s => ({ credits: [...s.credits, credit] }));
        return credit;
      },
      updateCredit: (id, data) => {
        set(s => ({ credits: s.credits.map(c => c.id === id ? { ...c, ...data } : c) }));
      },
      deleteCredit: (id) => {
        set(s => ({ credits: s.credits.filter(c => c.id !== id) }));
      },
      getUserCredits: () => {
        const { credits, user } = get();
        if (!user) return [];
        return credits.filter(c => c.userId === user.id);
      },

      // Installments (תשלומים)
      installments: [],
      addInstallment: (data) => {
        const inst = { id: generateId(), userId: get().user?.id, status: 'active', installmentsPaid: 0, ...data, createdAt: new Date().toISOString() };
        set(s => ({ installments: [...s.installments, inst] }));
        return inst;
      },
      updateInstallment: (id, data) => {
        set(s => ({ installments: s.installments.map(i => i.id === id ? { ...i, ...data } : i) }));
      },
      deleteInstallment: (id) => {
        set(s => ({ installments: s.installments.filter(i => i.id !== id) }));
      },
      getUserInstallments: () => {
        const { installments, user } = get();
        if (!user) return [];
        return installments.filter(i => i.userId === user.id);
      },

      // Subscriptions (מנויים)
      subscriptions: [],
      addSubscription: (data) => {
        const sub = { id: generateId(), userId: get().user?.id, isActive: true, frequency: 'monthly', ...data, createdAt: new Date().toISOString() };
        set(s => ({ subscriptions: [...s.subscriptions, sub] }));
        return sub;
      },
      updateSubscription: (id, data) => {
        set(s => ({ subscriptions: s.subscriptions.map(s2 => s2.id === id ? { ...s2, ...data } : s2) }));
      },
      deleteSubscription: (id) => {
        set(s => ({ subscriptions: s.subscriptions.filter(s2 => s2.id !== id) }));
      },
      getUserSubscriptions: () => {
        const { subscriptions, user } = get();
        if (!user) return [];
        return subscriptions.filter(s2 => s2.userId === user.id);
      },

      // Obligations summary
      getObligationsSummary: () => {
        const mortgages = get().getUserMortgages().filter(m => m.status === 'active');
        const credits = get().getUserCredits().filter(c => c.status === 'active');
        const installments = get().getUserInstallments().filter(i => i.status === 'active');
        const subs = get().getUserSubscriptions().filter(s2 => s2.isActive);

        const mortgagesTotal = mortgages.reduce((sum, m) => sum + Number(m.monthlyPayment), 0);
        const creditsTotal = credits.reduce((sum, c) => sum + Number(c.monthlyPayment), 0);
        const installmentsTotal = installments.reduce((sum, i) => sum + Number(i.monthlyAmount), 0);
        const subsTotal = subs.reduce((sum, s2) => {
          const amt = Number(s2.amount);
          if (s2.frequency === 'yearly') return sum + amt / 12;
          if (s2.frequency === 'weekly') return sum + amt * 4.33;
          return sum + amt;
        }, 0);

        const total = mortgagesTotal + creditsTotal + installmentsTotal + subsTotal;
        return { mortgagesTotal, creditsTotal, installmentsTotal, subsTotal, total, mortgagesCount: mortgages.length, creditsCount: credits.length, installmentsCount: installments.length, subsCount: subs.length };
      },
    }),
    {
      name: 'moneylens-storage',
      storage: createJSONStorage(() => safeLocalStorage),
    }
  )
);

export default useStore;
