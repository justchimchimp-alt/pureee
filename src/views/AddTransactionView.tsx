import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { TransactionRecord } from '../lib/firebase';
import { DEFAULT_CATEGORIES } from '../data/initialData';
import { User } from 'firebase/auth';

interface AddTransactionViewProps {
  onSave: (transaction: TransactionRecord) => Promise<void>;
  onNavigate: (tab: 'dashboard' | 'history' | 'add' | 'reports' | 'settings') => void;
  user: User | null;
}

export const AddTransactionView: React.FC<AddTransactionViewProps> = ({
  onSave,
  onNavigate,
  user
}) => {
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [vendorOrCustomer, setVendorOrCustomer] = useState<string>('');
  const [category, setCategory] = useState<string>('chicken_stock');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState<string>(
    new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false })
  );
  const [note, setNote] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successToast, setSuccessToast] = useState(false);

  // Available categories based on selected type
  const availableCategories = DEFAULT_CATEGORIES.filter((c) => c.type === type);

  // Update default category when switching types
  const handleTypeChange = (newType: 'expense' | 'income') => {
    setType(newType);
    if (newType === 'expense') {
      setCategory('chicken_stock');
    } else {
      setCategory('wholesale');
    }
  };

  const handleQuickAddAmount = (addValue: number) => {
    const current = parseFloat(amount) || 0;
    setAmount((current + addValue).toString());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!numAmount || isNaN(numAmount) || numAmount <= 0) {
      alert('กรุณาระบุจำนวนเงินที่ถูกต้อง');
      return;
    }

    const matchedCat = DEFAULT_CATEGORIES.find((c) => c.id === category);
    const categoryLabel = matchedCat ? matchedCat.label : (type === 'income' ? 'รายรับทั่วไป' : 'รายจ่ายทั่วไป');
    const computedTitle = title.trim() || (vendorOrCustomer ? `${categoryLabel} (${vendorOrCustomer})` : categoryLabel);

    setIsSubmitting(true);
    try {
      const newRecord: TransactionRecord = {
        type,
        amount: numAmount,
        category,
        categoryLabel,
        title: computedTitle,
        vendorOrCustomer: vendorOrCustomer.trim() || undefined,
        note: note.trim() || undefined,
        date: date || new Date().toISOString().split('T')[0],
        time: time || '12:00',
        createdAt: new Date().toISOString(),
        createdBy: user?.email || user?.uid || 'anonymous',
        creatorName: user?.displayName || user?.email?.split('@')[0] || 'เจ้าหน้าที่'
      };

      await onSave(newRecord);

      // Trigger slight confetti celebration
      try {
        confetti({
          particleCount: 30,
          spread: 60,
          origin: { y: 0.8 },
          colors: type === 'income' ? ['#859481', '#E6B01E', '#F0F4F2'] : ['#E27D60', '#D46C51', '#FDF2F0']
        });
      } catch (e) {
        // ignore confetti errors
      }

      setSuccessToast(true);
      // Reset form
      setAmount('');
      setTitle('');
      setVendorOrCustomer('');
      setNote('');

      setTimeout(() => {
        setSuccessToast(false);
        onNavigate('dashboard');
      }, 1000);
    } catch (err: any) {
      alert('เกิดข้อผิดพลาดในการบันทึก: ' + (err.message || 'กรุณาลองใหม่อีกครั้ง'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pb-28 pt-2 max-w-md mx-auto">
      {/* Page Header */}
      <div className="mb-5">
        <h2 className="font-thai-title font-bold text-2xl text-[#2D2926] mb-1">
          เพิ่มรายการใหม่
        </h2>
        <p className="text-xs text-[#8E867E]">บันทึกรายรับหรือรายจ่ายของวันนี้</p>
      </div>

      {successToast && (
        <div className="mb-4 p-3 rounded-2xl bg-[#F0F4F2] border border-[#859481]/30 text-[#859481] text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <span className="material-symbols-outlined text-[18px]">check_circle</span>
          บันทึกข้อมูลเรียบร้อยแล้ว
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type Selector (รายจ่าย vs รายรับ) */}
        <div className="bg-[#F4F1ED] p-1 rounded-2xl flex border border-[#E8E2D9] relative">
          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-thai-title font-bold transition-all duration-200 ${
              type === 'expense'
                ? 'bg-[#E27D60] text-white shadow-md shadow-[#E27D60]/20'
                : 'text-[#7D746D] hover:text-[#2D2926]'
            }`}
          >
            รายจ่าย
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('income')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-thai-title font-bold transition-all duration-200 ${
              type === 'income'
                ? 'bg-[#859481] text-white shadow-md shadow-[#859481]/20'
                : 'text-[#7D746D] hover:text-[#2D2926]'
            }`}
          >
            รายรับ
          </button>
        </div>

        {/* Amount Input Card */}
        <div className="bg-white rounded-[24px] p-5 shadow-sm border border-[#E8E2D9] relative overflow-hidden">
          <div
            className={`absolute left-0 top-0 bottom-0 w-2 transition-colors duration-300 ${
              type === 'expense' ? 'bg-[#E27D60]' : 'bg-[#859481]'
            }`}
          />
          <label
            htmlFor="amount"
            className="block text-xs font-thai-title font-bold text-[#7D746D] mb-1 pl-1"
          >
            จำนวนเงิน (บาท)
          </label>
          <div className="flex items-end gap-1 border-b-2 border-[#E8E2D9] focus-within:border-[#E27D60] pb-1 transition-colors pl-1">
            <span className="font-thai-title font-bold text-2xl text-[#2D2926] mb-1">
              ฿
            </span>
            <input
              id="amount"
              type="number"
              step="any"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
              className="w-full bg-transparent border-none p-0 focus:ring-0 font-thai-title font-bold text-3xl text-right text-[#2D2926] placeholder-[#9A9188]/40 outline-none"
            />
          </div>

          {/* Quick amount chips */}
          <div className="flex gap-1.5 mt-3 pt-1 overflow-x-auto hide-scrollbar">
            {[100, 500, 1000, 5000, 10000].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => handleQuickAddAmount(val)}
                className="py-1.5 px-3 rounded-xl bg-[#FAF7F2] hover:bg-[#F4F1ED] border border-[#E8E2D9] text-[#4A443F] text-[11px] font-thai-title font-semibold shrink-0 active:scale-95 transition-all"
              >
                +{val.toLocaleString()}
              </button>
            ))}
          </div>
        </div>

        {/* Date & Category Grid */}
        <div className="grid grid-cols-2 gap-3">
          {/* Date Picker */}
          <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-[#E8E2D9]">
            <label
              htmlFor="date"
              className="block text-[11px] font-thai-title font-bold text-[#7D746D] mb-1"
            >
              วันที่
            </label>
            <div className="relative flex items-center bg-[#FAF7F2] rounded-xl px-2.5 py-2 border border-[#E8E2D9]">
              <span className="material-symbols-outlined text-[#7D746D] text-[18px] mr-1.5 pointer-events-none">
                calendar_today
              </span>
              <input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full bg-transparent border-none p-0 text-xs font-thai-title text-[#2D2926] outline-none"
              />
            </div>
          </div>

          {/* Category Dropdown */}
          <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-[#E8E2D9]">
            <label
              htmlFor="category"
              className="block text-[11px] font-thai-title font-bold text-[#7D746D] mb-1"
            >
              หมวดหมู่
            </label>
            <div className="relative flex items-center bg-[#FAF7F2] rounded-xl px-2.5 py-2 border border-[#E8E2D9]">
              <span className="material-symbols-outlined text-[#7D746D] text-[18px] mr-1.5 pointer-events-none">
                category
              </span>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-transparent border-none p-0 text-xs font-thai-title text-[#2D2926] outline-none appearance-none cursor-pointer pr-4"
              >
                {availableCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <span className="material-symbols-outlined absolute right-1.5 text-[#7D746D] text-[18px] pointer-events-none">
                arrow_drop_down
              </span>
            </div>
          </div>
        </div>

        {/* Title / Description */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#E8E2D9]">
          <label
            htmlFor="title"
            className="block text-xs font-thai-title font-bold text-[#7D746D] mb-1"
          >
            ชื่อรายการ / หัวข้อ (เช่น ขายส่งไก่สด ร้านเจ๊แดง)
          </label>
          <div className="bg-[#FAF7F2] rounded-xl px-3 py-2.5 border border-[#E8E2D9]">
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={type === 'income' ? 'เช่น ขายส่งไก่สด (ร้านเจ๊แดง)' : 'เช่น ค่าน้ำมันรถขนส่ง'}
              className="w-full bg-transparent border-none p-0 text-xs font-thai-title text-[#2D2926] placeholder-[#8E867E]/60 outline-none"
            />
          </div>
        </div>

        {/* Customer / Vendor Name */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#E8E2D9]">
          <label
            htmlFor="vendorOrCustomer"
            className="block text-xs font-thai-title font-bold text-[#7D746D] mb-1"
          >
            {type === 'income' ? 'ชื่อลูกค้า / ร้านค้าที่สั่งซื้อ' : 'ร้านค้า / ปั๊ม / ผู้รับเงิน'}
          </label>
          <div className="bg-[#FAF7F2] rounded-xl px-3 py-2.5 border border-[#E8E2D9]">
            <input
              id="vendorOrCustomer"
              type="text"
              value={vendorOrCustomer}
              onChange={(e) => setVendorOrCustomer(e.target.value)}
              placeholder={type === 'income' ? 'เช่น ร้านอาหารเจ๊พร, เจ๊แดง' : 'เช่น ปตท. สาขาหลัก, กิจเจริญ'}
              className="w-full bg-transparent border-none p-0 text-xs font-thai-title text-[#2D2926] placeholder-[#8E867E]/60 outline-none"
            />
          </div>
        </div>

        {/* Note / Memo */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#E8E2D9]">
          <label
            htmlFor="note"
            className="block text-xs font-thai-title font-bold text-[#7D746D] mb-1"
          >
            บันทึกเพิ่มเติม (ไม่บังคับ)
          </label>
          <div className="bg-[#FAF7F2] rounded-xl p-2.5 border border-[#E8E2D9]">
            <textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="รายละเอียดเพิ่มเติม เช่น น้ำหนักไก่ เลขทะเบียนรถ หรือเงื่อนไขชำระ..."
              className="w-full bg-transparent border-none p-0 text-xs font-thai-title text-[#2D2926] placeholder-[#8E867E]/60 outline-none resize-none"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full mt-4 text-white font-thai-title font-bold text-base py-3.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 active:scale-98 ${
            type === 'expense'
              ? 'bg-[#E27D60] hover:bg-[#D46C51] shadow-[#E27D60]/30'
              : 'bg-[#859481] hover:bg-[#748370] shadow-[#859481]/30'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">
            {isSubmitting ? 'sync' : 'save'}
          </span>
          {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกรายการ'}
        </button>
      </form>
    </div>
  );
};
