import React from 'react';
import { TransactionRecord } from '../lib/firebase';
import { formatCurrency, getCategoryIcon } from '../data/initialData';

interface DashboardViewProps {
  transactions: TransactionRecord[];
  onNavigate: (tab: 'dashboard' | 'history' | 'add' | 'reports' | 'settings') => void;
  onSelectTransaction: (tx: TransactionRecord) => void;
  companyName: string;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  transactions,
  onNavigate,
  onSelectTransaction,
  companyName
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const currentMonthStr = todayStr.substring(0, 7); // YYYY-MM

  // Calculate Today Totals
  const todayTransactions = transactions.filter((t) => t.date === todayStr);
  const todayIncome = todayTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const todayExpense = todayTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  // Calculate Month Totals
  const monthTransactions = transactions.filter((t) => t.date?.startsWith(currentMonthStr));
  const monthIncome = monthTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const monthExpense = monthTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const monthProfit = monthIncome - monthExpense;

  // Recent transactions (sorted by date desc, time desc)
  const recentTransactions = [...transactions]
    .sort((a, b) => {
      const dtA = `${a.date}T${a.time || '00:00'}`;
      const dtB = `${b.date}T${b.time || '00:00'}`;
      return dtB.localeCompare(dtA);
    })
    .slice(0, 5);

  return (
    <div className="pb-24 pt-2">
      {/* Company Header */}
      <section className="py-4 flex justify-between items-end">
        <div>
          <h2 className="font-thai-title font-bold text-2xl text-[#2D2926] tracking-tight">
            {companyName}
          </h2>
          <p className="text-xs text-[#8E867E] mt-0.5 font-medium">
            ภาพรวมยอดขายและค่าใช้จ่าย • ซิงค์กับ Firebase คลาวด์
          </p>
        </div>
      </section>

      {/* Dashboard Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* Today Summary Card */}
        <div className="bg-white rounded-[24px] p-5 shadow-sm border border-[#E8E2D9] border-l-4 border-l-[#E27D60] transition-all">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-[#FDF2F0] rounded-lg text-[#E27D60]">
                <span className="material-symbols-outlined text-[20px]">today</span>
              </div>
              <h3 className="font-thai-title font-semibold text-base text-[#2D2926]">
                ยอดรวมวันนี้
              </h3>
            </div>
            <span className="text-xs font-bold text-[#859481] bg-[#F0F4F2] px-2.5 py-0.5 rounded-full">
              Today
            </span>
          </div>
          <div className="space-y-2.5">
            <div className="flex justify-between items-center">
              <span className="text-xs text-[#8E867E]">รายรับ</span>
              <span className="font-thai-title font-bold text-base text-[#859481]">
                ฿ {formatCurrency(todayIncome)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-[#8E867E]">รายจ่าย</span>
              <span className="font-thai-title font-bold text-base text-[#E27D60]">
                ฿ {formatCurrency(todayExpense)}
              </span>
            </div>
          </div>
        </div>

        {/* Month Summary Card */}
        <div className="bg-white rounded-[24px] p-5 shadow-sm border border-[#E8E2D9] border-l-4 border-l-[#859481] transition-all">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-[#F0F4F2] rounded-lg text-[#859481]">
                <span className="material-symbols-outlined text-[20px]">calendar_month</span>
              </div>
              <h3 className="font-thai-title font-semibold text-base text-[#2D2926]">
                ยอดรวมเดือนนี้
              </h3>
            </div>
            <span className="text-xs font-bold text-[#859481] bg-[#F0F4F2] px-2.5 py-0.5 rounded-full">
              Monthly
            </span>
          </div>
          <div className="space-y-2.5">
            <div className="flex justify-between items-center">
              <span className="text-xs text-[#8E867E]">รายรับ</span>
              <span className="font-thai-title font-bold text-base text-[#859481]">
                ฿ {formatCurrency(monthIncome)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-[#8E867E]">รายจ่าย</span>
              <span className="font-thai-title font-bold text-base text-[#E27D60]">
                ฿ {formatCurrency(monthExpense)}
              </span>
            </div>
            <div className="h-px bg-[#E8E2D9] w-full my-1"></div>
            <div className="flex justify-between items-center pt-0.5">
              <span className="font-thai-title font-bold text-xs text-[#2D2926]">
                กำไร
              </span>
              <span
                className={`font-thai-title font-bold text-lg ${
                  monthProfit >= 0 ? 'text-[#2D2926]' : 'text-[#E27D60]'
                }`}
              >
                ฿ {formatCurrency(monthProfit)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <section className="mb-6">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-thai-title font-bold text-base text-[#2D2926]">
            รายการล่าสุด
          </h3>
          <button
            onClick={() => onNavigate('history')}
            className="font-thai-title text-xs font-bold text-[#E27D60] hover:text-[#D46C51] flex items-center gap-0.5"
          >
            ดูทั้งหมด{' '}
            <span className="material-symbols-outlined text-[16px]">
              chevron_right
            </span>
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="bg-white rounded-[24px] p-8 text-center border border-[#E8E2D9] text-xs text-[#8E867E] shadow-sm">
            ยังไม่มีรายการบันทึกสำหรับวันนี้
            <button
              onClick={() => onNavigate('add')}
              className="mt-3 block mx-auto py-2.5 px-5 rounded-xl bg-[#E27D60] text-white font-thai-title font-semibold text-xs shadow-md shadow-[#E27D60]/20 hover:bg-[#D46C51]"
            >
              + เพิ่มรายการแรก
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {recentTransactions.map((item, idx) => {
              const isIncome = item.type === 'income';
              return (
                <div
                  key={item.id || idx}
                  onClick={() => onSelectTransaction(item)}
                  className="bg-white rounded-2xl p-3.5 shadow-sm border border-[#E8E2D9] hover:border-[#E27D60]/40 active:scale-[0.99] transition-all flex items-center gap-3.5 cursor-pointer"
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                      isIncome
                        ? 'bg-[#F0F4F2] text-[#859481] border-[#859481]/20'
                        : 'bg-[#FDF2F0] text-[#E27D60] border-[#E27D60]/20'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {getCategoryIcon(item.category, item.type)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-thai-title font-semibold text-xs text-[#2D2926] truncate">
                      {item.title || item.vendorOrCustomer || item.categoryLabel}
                    </h4>
                    <p className="text-[11px] text-[#8E867E] truncate">
                      {item.time ? `${item.time} น. • ` : ''}
                      {isIncome ? 'รายรับ' : 'รายจ่าย'}
                      {item.vendorOrCustomer && item.title !== item.vendorOrCustomer
                        ? ` (${item.vendorOrCustomer})`
                        : ''}
                    </p>
                  </div>
                  <div
                    className={`font-thai-title font-bold text-xs sm:text-sm shrink-0 ${
                      isIncome ? 'text-[#859481]' : 'text-[#E27D60]'
                    }`}
                  >
                    {isIncome ? '+฿ ' : '-฿ '}
                    {formatCurrency(item.amount)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Floating Action Button */}
      <button
        onClick={() => onNavigate('add')}
        aria-label="เพิ่มรายการ"
        className="fixed bottom-[84px] right-5 w-14 h-14 bg-[#E27D60] hover:bg-[#D46C51] text-white rounded-2xl shadow-lg shadow-[#E27D60]/30 flex items-center justify-center z-40 active:scale-95 transition-all"
      >
        <span className="material-symbols-outlined text-[30px]">add</span>
      </button>
    </div>
  );
};
