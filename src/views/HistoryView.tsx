import React, { useState, useMemo } from 'react';
import { TransactionRecord } from '../lib/firebase';
import { formatCurrency, formatThaiDate, getCategoryIcon } from '../data/initialData';

interface HistoryViewProps {
  transactions: TransactionRecord[];
  onSelectTransaction: (tx: TransactionRecord) => void;
  onNavigate: (tab: 'dashboard' | 'history' | 'add' | 'reports' | 'settings') => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  transactions,
  onSelectTransaction,
  onNavigate
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      // Type filter
      if (filterType !== 'all' && t.type !== filterType) {
        return false;
      }
      // Search term
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase().trim();
        const matchTitle = t.title?.toLowerCase().includes(query);
        const matchVendor = t.vendorOrCustomer?.toLowerCase().includes(query);
        const matchCategory = t.categoryLabel?.toLowerCase().includes(query);
        const matchNote = t.note?.toLowerCase().includes(query);
        const matchDate = t.date?.includes(query);
        const matchAmount = t.amount?.toString().includes(query);
        return (
          matchTitle ||
          matchVendor ||
          matchCategory ||
          matchNote ||
          matchDate ||
          matchAmount
        );
      }
      return true;
    });
  }, [transactions, filterType, searchTerm]);

  // Group transactions by date
  const groupedByDate = useMemo(() => {
    const groups: { [dateStr: string]: TransactionRecord[] } = {};
    // Sort all filtered items by date desc, time desc
    const sorted = [...filteredTransactions].sort((a, b) => {
      const dtA = `${a.date}T${a.time || '00:00'}`;
      const dtB = `${b.date}T${b.time || '00:00'}`;
      return dtB.localeCompare(dtA);
    });

    sorted.forEach((item) => {
      const d = item.date || 'ไม่ระบุวันที่';
      if (!groups[d]) {
        groups[d] = [];
      }
      groups[d].push(item);
    });

    return Object.entries(groups).map(([dateKey, items]) => ({
      dateKey,
      items
    }));
  }, [filteredTransactions]);

  // Calculate quick stats of filtered items
  const totalFilteredIncome = filteredTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const totalFilteredExpense = filteredTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  return (
    <div className="pb-28 pt-2 max-w-2xl mx-auto">
      {/* Header & Filter Section */}
      <div className="mb-5">
        <h2 className="font-thai-title font-bold text-2xl text-[#2D2926] mb-3">
          ประวัติรายการ
        </h2>

        {/* Search Field */}
        <div className="relative w-full mb-3">
          <div className="bg-white rounded-2xl px-4 pt-3.5 pb-2.5 border border-[#E8E2D9] focus-within:border-[#E27D60] shadow-sm transition-colors relative">
            <label className="text-[11px] font-thai-title font-bold text-[#7D746D] block mb-0.5">
              ตัวกรองรายการ
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ค้นหาตามวันที่ รายการ หรือชื่อคู่ค้า..."
              className="w-full bg-transparent border-none p-0 outline-none text-xs font-thai-title text-[#2D2926] placeholder-[#8E867E]/60 pr-8"
            />
            {searchTerm ? (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7D746D] hover:text-[#2D2926] p-1"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            ) : (
              <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-[#7D746D] text-[20px] pointer-events-none">
                search
              </span>
            )}
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
          <button
            onClick={() => setFilterType('all')}
            className={`font-thai-title text-xs font-bold px-3.5 py-1.5 rounded-xl shrink-0 whitespace-nowrap transition-all ${
              filterType === 'all'
                ? 'bg-[#2D2926] text-white shadow-xs'
                : 'bg-white text-[#7D746D] hover:bg-[#FAF7F2] border border-[#E8E2D9]'
            }`}
          >
            ทั้งหมด ({transactions.length})
          </button>
          <button
            onClick={() => setFilterType('income')}
            className={`font-thai-title text-xs font-bold px-3.5 py-1.5 rounded-xl shrink-0 whitespace-nowrap transition-all ${
              filterType === 'income'
                ? 'bg-[#859481] text-white shadow-xs'
                : 'bg-white text-[#859481] hover:bg-[#F0F4F2] border border-[#859481]/30'
            }`}
          >
            รายรับ (Income)
          </button>
          <button
            onClick={() => setFilterType('expense')}
            className={`font-thai-title text-xs font-bold px-3.5 py-1.5 rounded-xl shrink-0 whitespace-nowrap transition-all ${
              filterType === 'expense'
                ? 'bg-[#E27D60] text-white shadow-xs'
                : 'bg-white text-[#E27D60] hover:bg-[#FDF2F0] border border-[#E27D60]/30'
            }`}
          >
            รายจ่าย (Expense)
          </button>
        </div>

        {/* Filter Summary Stats */}
        <div className="flex justify-between items-center bg-white px-4 py-2.5 rounded-2xl mt-3 border border-[#E8E2D9] shadow-sm text-xs">
          <div>
            <span className="text-[#8E867E]">รับรวม: </span>
            <span className="font-bold text-[#859481]">
              +฿{formatCurrency(totalFilteredIncome)}
            </span>
          </div>
          <div className="h-3 w-px bg-[#E8E2D9]"></div>
          <div>
            <span className="text-[#8E867E]">จ่ายรวม: </span>
            <span className="font-bold text-[#E27D60]">
              -฿{formatCurrency(totalFilteredExpense)}
            </span>
          </div>
          <div className="h-3 w-px bg-[#E8E2D9]"></div>
          <div>
            <span className="text-[#8E867E]">สุทธิ: </span>
            <span className="font-bold text-[#2D2926]">
              ฿{formatCurrency(totalFilteredIncome - totalFilteredExpense)}
            </span>
          </div>
        </div>
      </div>

      {/* Transaction List by Date Group */}
      {groupedByDate.length === 0 ? (
        <div className="bg-white rounded-[24px] p-8 text-center border border-[#E8E2D9] shadow-sm my-6">
          <div className="w-12 h-12 rounded-2xl bg-[#FAF7F2] flex items-center justify-center mx-auto mb-3 text-[#7D746D] border border-[#E8E2D9]">
            <span className="material-symbols-outlined text-[28px]">search_off</span>
          </div>
          <h3 className="font-thai-title font-bold text-sm text-[#2D2926] mb-1">
            ไม่พบรายการที่ค้นหา
          </h3>
          <p className="text-xs text-[#8E867E] mb-4">
            ลองปรับเปลี่ยนคำค้นหา หรือเลือกตัวกรองประเภทรายการใหม่
          </p>
          <div className="flex justify-center gap-2">
            <button
              onClick={() => {
                setSearchTerm('');
                setFilterType('all');
              }}
              className="py-2 px-3.5 rounded-xl border border-[#E8E2D9] font-thai-title text-xs font-semibold text-[#7D746D] hover:bg-[#FAF7F2]"
            >
              ล้างตัวกรอง
            </button>
            <button
              onClick={() => onNavigate('add')}
              className="py-2 px-4 rounded-xl bg-[#E27D60] text-white font-thai-title text-xs font-semibold hover:bg-[#D46C51]"
            >
              + เพิ่มรายการใหม่
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {groupedByDate.map((group) => (
            <section key={group.dateKey}>
              {/* Date Section Header */}
              <h3 className="font-thai-title font-semibold text-xs text-[#8E867E] mb-2 border-b border-[#E8E2D9] pb-1">
                {formatThaiDate(group.dateKey)}
              </h3>

              {/* Transactions in Date */}
              <div className="space-y-2.5">
                {group.items.map((item, idx) => {
                  const isIncome = item.type === 'income';
                  return (
                    <div
                      key={item.id || `${group.dateKey}-${idx}`}
                      onClick={() => onSelectTransaction(item)}
                      className="relative bg-white rounded-2xl overflow-hidden flex items-center px-3.5 py-3 shadow-sm border border-[#E8E2D9] hover:border-[#E27D60]/40 active:scale-[0.99] transition-all cursor-pointer group"
                    >
                      {/* Left accent vertical line */}
                      <div
                        className={`absolute left-0 top-0 bottom-0 w-1 ${
                          isIncome ? 'bg-[#859481]' : 'bg-[#E27D60]'
                        }`}
                      />

                      {/* Icon */}
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center mr-3 shrink-0 border ${
                          isIncome
                            ? 'bg-[#F0F4F2] text-[#859481] border-[#859481]/20'
                            : 'bg-[#FDF2F0] text-[#E27D60] border-[#E27D60]/20'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {getCategoryIcon(item.category, item.type)}
                        </span>
                      </div>

                      {/* Content Info */}
                      <div className="flex-1 min-w-0 mr-2">
                        <span className="font-thai-title font-bold text-xs text-[#2D2926] block truncate group-hover:text-[#E27D60] transition-colors">
                          {item.title || item.vendorOrCustomer || item.categoryLabel}
                        </span>
                        <span className="text-[11px] text-[#8E867E] block truncate">
                          {item.vendorOrCustomer ? `${item.vendorOrCustomer}` : item.categoryLabel}
                        </span>
                      </div>

                      {/* Amount & Time */}
                      <div className="flex flex-col items-end mr-1 shrink-0">
                        <span
                          className={`font-thai-title font-bold text-xs sm:text-sm ${
                            isIncome ? 'text-[#859481]' : 'text-[#E27D60]'
                          }`}
                        >
                          {isIncome ? '+฿' : '-฿'}
                          {formatCurrency(item.amount)}
                        </span>
                        <span className="text-[10px] text-[#8E867E]">
                          {item.time ? `${item.time} น.` : ''}
                        </span>
                      </div>

                      {/* Chevron icon */}
                      <span className="material-symbols-outlined text-[#9A9188] text-[18px] group-hover:text-[#2D2926] transition-colors shrink-0">
                        chevron_right
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
