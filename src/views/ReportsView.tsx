import React, { useState, useMemo } from 'react';
import { TransactionRecord } from '../lib/firebase';
import { formatCurrency, formatThaiDate, getCategoryIcon } from '../data/initialData';

interface ReportsViewProps {
  transactions: TransactionRecord[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({ transactions }) => {
  const [period, setPeriod] = useState<'thisMonth' | 'lastMonth' | 'all'>('thisMonth');

  const now = new Date();
  const currentMonthStr = now.toISOString().substring(0, 7); // '2026-08'
  
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthStr = `${lastMonthDate.getFullYear()}-${String(lastMonthDate.getMonth() + 1).padStart(2, '0')}`;

  const periodTransactions = useMemo(() => {
    if (period === 'thisMonth') {
      return transactions.filter((t) => t.date?.startsWith(currentMonthStr));
    } else if (period === 'lastMonth') {
      return transactions.filter((t) => t.date?.startsWith(lastMonthStr));
    }
    return transactions;
  }, [transactions, period, currentMonthStr, lastMonthStr]);

  const totalIncome = useMemo(() => {
    return periodTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  }, [periodTransactions]);

  const totalExpense = useMemo(() => {
    return periodTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  }, [periodTransactions]);

  const netProfit = totalIncome - totalExpense;

  // Group by Expense Category
  const expenseByCategory = useMemo(() => {
    const map: { [cat: string]: { label: string; total: number; count: number } } = {};
    periodTransactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const catKey = t.category || 'other';
        const label = t.categoryLabel || catKey;
        if (!map[catKey]) {
          map[catKey] = { label, total: 0, count: 0 };
        }
        map[catKey].total += Number(t.amount) || 0;
        map[catKey].count += 1;
      });

    return Object.entries(map)
      .map(([key, data]) => ({
        key,
        ...data,
        percentage: totalExpense > 0 ? (data.total / totalExpense) * 100 : 0
      }))
      .sort((a, b) => b.total - a.total);
  }, [periodTransactions, totalExpense]);

  // Group by Income Category
  const incomeByCategory = useMemo(() => {
    const map: { [cat: string]: { label: string; total: number; count: number } } = {};
    periodTransactions
      .filter((t) => t.type === 'income')
      .forEach((t) => {
        const catKey = t.category || 'other';
        const label = t.categoryLabel || catKey;
        if (!map[catKey]) {
          map[catKey] = { label, total: 0, count: 0 };
        }
        map[catKey].total += Number(t.amount) || 0;
        map[catKey].count += 1;
      });

    return Object.entries(map)
      .map(([key, data]) => ({
        key,
        ...data,
        percentage: totalIncome > 0 ? (data.total / totalIncome) * 100 : 0
      }))
      .sort((a, b) => b.total - a.total);
  }, [periodTransactions, totalIncome]);

  return (
    <div className="pb-28 pt-2 max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="font-thai-title font-bold text-2xl text-[#2D2926]">
            รายงานสรุปผล
          </h2>
          <p className="text-xs text-[#8E867E]">
            วิเคราะห์โครงสร้างรายรับ-รายจ่ายและกำไรสุทธิ
          </p>
        </div>

        {/* Period Selector Tabs */}
        <div className="bg-white p-1 rounded-2xl border border-[#E8E2D9] flex text-xs font-thai-title font-semibold shadow-xs">
          <button
            onClick={() => setPeriod('thisMonth')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              period === 'thisMonth'
                ? 'bg-[#2D2926] text-white'
                : 'text-[#7D746D] hover:text-[#2D2926]'
            }`}
          >
            เดือนนี้
          </button>
          <button
            onClick={() => setPeriod('lastMonth')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              period === 'lastMonth'
                ? 'bg-[#2D2926] text-white'
                : 'text-[#7D746D] hover:text-[#2D2926]'
            }`}
          >
            เดือนที่แล้ว
          </button>
          <button
            onClick={() => setPeriod('all')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              period === 'all'
                ? 'bg-[#2D2926] text-white'
                : 'text-[#7D746D] hover:text-[#2D2926]'
            }`}
          >
            ทั้งหมด
          </button>
        </div>
      </div>

      {/* Main KPI Card */}
      <div className="bg-white rounded-[24px] p-6 shadow-sm border border-[#E8E2D9] mb-6">
        <div className="text-center pb-4 border-b border-[#E8E2D9]">
          <span className="text-xs text-[#8E867E] block mb-1">
            กำไรสุทธิ (Net Profit)
          </span>
          <span
            className={`font-thai-title font-bold text-3xl md:text-4xl ${
              netProfit >= 0 ? 'text-[#2D2926]' : 'text-[#E27D60]'
            }`}
          >
            ฿ {formatCurrency(netProfit)}
          </span>
          <span
            className={`inline-block mt-2 px-3 py-0.5 rounded-full text-xs font-bold ${
              netProfit >= 0
                ? 'bg-[#F0F4F2] text-[#859481]'
                : 'bg-[#FDF2F0] text-[#E27D60]'
            }`}
          >
            {netProfit >= 0 ? 'มีกำไรจากการดำเนินงาน' : 'ขาดทุนสะสม'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4">
          <div className="p-3.5 rounded-2xl bg-[#F0F4F2] border border-[#859481]/20">
            <div className="flex items-center gap-1.5 text-[#859481] mb-1">
              <span className="material-symbols-outlined text-[18px]">trending_up</span>
              <span className="text-xs font-thai-title font-bold">ยอดรับรวม</span>
            </div>
            <p className="font-thai-title font-bold text-lg text-[#2D2926]">
              ฿{formatCurrency(totalIncome)}
            </p>
            <span className="text-[10px] text-[#8E867E]">
              {periodTransactions.filter((t) => t.type === 'income').length} รายการ
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#FDF2F0] border border-[#E27D60]/20">
            <div className="flex items-center gap-1.5 text-[#E27D60] mb-1">
              <span className="material-symbols-outlined text-[18px]">trending_down</span>
              <span className="text-xs font-thai-title font-bold">ยอดจ่ายรวม</span>
            </div>
            <p className="font-thai-title font-bold text-lg text-[#2D2926]">
              ฿{formatCurrency(totalExpense)}
            </p>
            <span className="text-[10px] text-[#8E867E]">
              {periodTransactions.filter((t) => t.type === 'expense').length} รายการ
            </span>
          </div>
        </div>
      </div>

      {/* Expense Breakdown */}
      <div className="bg-white rounded-[24px] p-5 shadow-sm border border-[#E8E2D9] mb-5">
        <h3 className="font-thai-title font-bold text-base text-[#2D2926] mb-3 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#E27D60]"></span>
          สัดส่วนรายจ่ายแยกตามหมวดหมู่
        </h3>

        {expenseByCategory.length === 0 ? (
          <p className="text-xs text-[#8E867E] py-4 text-center">ไม่มีข้อมูลรายจ่ายในงวดนี้</p>
        ) : (
          <div className="space-y-4">
            {expenseByCategory.map((cat) => (
              <div key={cat.key}>
                <div className="flex justify-between items-center text-xs mb-1">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px] text-[#E27D60]">
                      {getCategoryIcon(cat.key, 'expense')}
                    </span>
                    <span className="font-semibold text-[#2D2926]">{cat.label}</span>
                    <span className="text-[11px] text-[#8E867E]">({cat.count} รายการ)</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-[#2D2926]">฿{formatCurrency(cat.total)}</span>
                    <span className="text-[11px] text-[#8E867E] ml-1.5">
                      ({cat.percentage.toFixed(1)}%)
                    </span>
                  </div>
                </div>
                <div className="w-full bg-[#F4F1ED] h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-[#E27D60] h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(cat.percentage, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Income Breakdown */}
      <div className="bg-white rounded-[24px] p-5 shadow-sm border border-[#E8E2D9]">
        <h3 className="font-thai-title font-bold text-base text-[#2D2926] mb-3 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#859481]"></span>
          สัดส่วนรายรับแยกตามหมวดหมู่
        </h3>

        {incomeByCategory.length === 0 ? (
          <p className="text-xs text-[#8E867E] py-4 text-center">ไม่มีข้อมูลรายรับในงวดนี้</p>
        ) : (
          <div className="space-y-4">
            {incomeByCategory.map((cat) => (
              <div key={cat.key}>
                <div className="flex justify-between items-center text-xs mb-1">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px] text-[#859481]">
                      {getCategoryIcon(cat.key, 'income')}
                    </span>
                    <span className="font-semibold text-[#2D2926]">{cat.label}</span>
                    <span className="text-[11px] text-[#8E867E]">({cat.count} รายการ)</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-[#2D2926]">฿{formatCurrency(cat.total)}</span>
                    <span className="text-[11px] text-[#8E867E] ml-1.5">
                      ({cat.percentage.toFixed(1)}%)
                    </span>
                  </div>
                </div>
                <div className="w-full bg-[#F4F1ED] h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-[#859481] h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(cat.percentage, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
