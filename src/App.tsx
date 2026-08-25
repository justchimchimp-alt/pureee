import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import {
  auth,
  db,
  onAuthStateChanged,
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  TransactionRecord
} from './lib/firebase';
import { SAMPLE_INITIAL_TRANSACTIONS } from './data/initialData';
import { Header } from './components/Header';
import { BottomNavBar, TabType } from './components/BottomNavBar';
import { AuthModal } from './components/AuthModal';
import { TransactionDetailModal } from './components/TransactionDetailModal';
import { DashboardView } from './views/DashboardView';
import { AddTransactionView } from './views/AddTransactionView';
import { HistoryView } from './views/HistoryView';
import { ReportsView } from './views/ReportsView';
import { SettingsView } from './views/SettingsView';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentTab, setCurrentTab] = useState<TabType>('dashboard');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [companyName, setCompanyName] = useState(() => {
    return localStorage.getItem('lucky_chicken_company_name') || 'บริษัท ไก่นำโชค จำกัด';
  });

  const [transactions, setTransactions] = useState<TransactionRecord[]>(() => {
    // Initial local cache or sample data
    const saved = localStorage.getItem('lucky_chicken_transactions_cache');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return SAMPLE_INITIAL_TRANSACTIONS;
      }
    }
    return SAMPLE_INITIAL_TRANSACTIONS;
  });

  const [selectedTransaction, setSelectedTransaction] = useState<TransactionRecord | null>(null);

  // Sync Firebase Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Sync Firestore Transactions Real-time
  useEffect(() => {
    try {
      const q = query(collection(db, 'transactions'), orderBy('createdAt', 'desc'));
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          if (!snapshot.empty) {
            const list: TransactionRecord[] = [];
            snapshot.forEach((d) => {
              const data = d.data() as TransactionRecord;
              list.push({
                ...data,
                id: d.id
              });
            });
            setTransactions(list);
            localStorage.setItem('lucky_chicken_transactions_cache', JSON.stringify(list));
          } else {
            // First time load on empty database: seed initial data to Firestore
            seedInitialToFirestore();
          }
        },
        (error) => {
          console.warn('Firestore snapshot error (using local cache):', error);
        }
      );
      return () => unsubscribe();
    } catch (err) {
      console.warn('Error setting up Firestore listener:', err);
    }
  }, []);

  const seedInitialToFirestore = async () => {
    try {
      for (const item of SAMPLE_INITIAL_TRANSACTIONS) {
        await addDoc(collection(db, 'transactions'), item);
      }
    } catch (e) {
      console.warn('Could not auto-seed firestore:', e);
    }
  };

  const handleUpdateCompanyName = (name: string) => {
    setCompanyName(name);
    localStorage.setItem('lucky_chicken_company_name', name);
  };

  // Add Transaction
  const handleAddTransaction = async (record: TransactionRecord) => {
    try {
      const docRef = await addDoc(collection(db, 'transactions'), record);
      const newRecord = { ...record, id: docRef.id };
      setTransactions((prev) => [newRecord, ...prev]);
    } catch (err) {
      console.warn('Firestore write error, saving locally:', err);
      const fallbackRecord = { ...record, id: 'local_' + Date.now() };
      setTransactions((prev) => [fallbackRecord, ...prev]);
    }
  };

  // Update Transaction
  const handleUpdateTransaction = async (record: TransactionRecord) => {
    if (!record.id) return;
    try {
      if (!record.id.startsWith('local_')) {
        const docRef = doc(db, 'transactions', record.id);
        const { id, ...dataToSave } = record;
        await updateDoc(docRef, dataToSave);
      }
      setTransactions((prev) =>
        prev.map((t) => (t.id === record.id ? record : t))
      );
    } catch (err) {
      console.warn('Firestore update error, updating locally:', err);
      setTransactions((prev) =>
        prev.map((t) => (t.id === record.id ? record : t))
      );
    }
  };

  // Delete Transaction
  const handleDeleteTransaction = async (id: string) => {
    try {
      if (!id.startsWith('local_')) {
        await deleteDoc(doc(db, 'transactions', id));
      }
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.warn('Firestore delete error, removing locally:', err);
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    }
  };

  // Reset demo data
  const handleResetData = async () => {
    try {
      for (const t of transactions) {
        if (t.id && !t.id.startsWith('local_')) {
          await deleteDoc(doc(db, 'transactions', t.id));
        }
      }
      for (const sample of SAMPLE_INITIAL_TRANSACTIONS) {
        await addDoc(collection(db, 'transactions'), sample);
      }
    } catch (e) {
      console.warn('Reset data error:', e);
      setTransactions(SAMPLE_INITIAL_TRANSACTIONS);
      localStorage.setItem('lucky_chicken_transactions_cache', JSON.stringify(SAMPLE_INITIAL_TRANSACTIONS));
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#4A443F] font-body flex flex-col antialiased selection:bg-[#E27D60]/20 selection:text-[#2D2926]">
      {/* Fixed Top Bar */}
      <Header
        user={user}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        companyName="ไก่นำโชค"
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-lg md:max-w-2xl lg:max-w-4xl mx-auto px-4 pt-[76px]">
        {currentTab === 'dashboard' && (
          <DashboardView
            transactions={transactions}
            onNavigate={setCurrentTab}
            onSelectTransaction={setSelectedTransaction}
            companyName={companyName}
          />
        )}

        {currentTab === 'history' && (
          <HistoryView
            transactions={transactions}
            onSelectTransaction={setSelectedTransaction}
            onNavigate={setCurrentTab}
          />
        )}

        {currentTab === 'add' && (
          <AddTransactionView
            onSave={handleAddTransaction}
            onNavigate={setCurrentTab}
            user={user}
          />
        )}

        {currentTab === 'reports' && (
          <ReportsView transactions={transactions} />
        )}

        {currentTab === 'settings' && (
          <SettingsView
            user={user}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            companyName={companyName}
            onUpdateCompanyName={handleUpdateCompanyName}
            onResetData={handleResetData}
            transactions={transactions}
          />
        )}
      </main>

      {/* Fixed Bottom Navigation */}
      <BottomNavBar currentTab={currentTab} onChangeTab={setCurrentTab} />

      {/* Auth & Gmail Login Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        user={user}
      />

      {/* Transaction Details & Edit Modal */}
      <TransactionDetailModal
        transaction={selectedTransaction}
        isOpen={!!selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
        onDelete={handleDeleteTransaction}
        onUpdate={handleUpdateTransaction}
      />
    </div>
  );
}
