import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { TransactionRecord } from '../lib/firebase';
import { formatCurrency } from '../data/initialData';

interface SettingsViewProps {
  user: User | null;
  onOpenAuth: () => void;
  transactions: TransactionRecord[];
  companyName: string;
  onUpdateCompanyName: (name: string) => void;
  onResetData: () => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  user,
  onOpenAuth,
  transactions,
  companyName,
  onUpdateCompanyName,
  onResetData
}) => {
  const [editingName, setEditingName] = useState(companyName);
  const [isSavedToast, setIsSavedToast] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const handleSaveCompanyName = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingName.trim()) {
      onUpdateCompanyName(editingName.trim());
      setIsSavedToast(true);
      setTimeout(() => setIsSavedToast(false), 2000);
    }
  };

  const handleExportCSV = () => {
    if (transactions.length === 0) {
      alert('ไม่มีข้อมูลสำหรับส่งออก');
      return;
    }

    const headers = ['วันที่', 'เวลา', 'ประเภท', 'หมวดหมู่', 'รายการ', 'คู่ค้า/ลูกค้า', 'จำนวนเงิน(บาท)', 'ผู้บันทึก', 'หมายเหตุ'];
    const rows = transactions.map((t) => [
      `"${t.date || ''}"`,
      `"${t.time || ''}"`,
      `"${t.type === 'income' ? 'รายรับ' : 'รายจ่าย'}"`,
      `"${t.categoryLabel || t.category || ''}"`,
      `"${(t.title || '').replace(/"/g, '""')}"`,
      `"${(t.vendorOrCustomer || '').replace(/"/g, '""')}"`,
      t.amount || 0,
      `"${(t.creatorName || '').replace(/"/g, '""')}"`,
      `"${(t.note || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `lucky_chicken_transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleResetDataClick = async () => {
    if (confirm('คุณต้องการรีเซ็ตข้อมูลตัวอย่างกลับเป็นค่าเริ่มต้นหรือไม่? ข้อมูลปัจจุบันจะถูกเขียนทับ')) {
      setIsResetting(true);
      await onResetData();
      setIsResetting(false);
      alert('รีเซ็ตข้อมูลตัวอย่างเรียบร้อยแล้ว');
    }
  };

  return (
    <div className="pb-28 pt-2 max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-5">
        <h2 className="font-thai-title font-bold text-2xl text-[#2D2926]">
          การตั้งค่า
        </h2>
        <p className="text-xs text-[#8E867E]">
          จัดการข้อมูลบริษัท ผู้ใช้งาน และระบบคลาวด์ Firebase
        </p>
      </div>

      {isSavedToast && (
        <div className="mb-4 p-3 rounded-2xl bg-[#F0F4F2] border border-[#859481]/30 text-[#859481] text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <span className="material-symbols-outlined text-[18px]">check_circle</span>
          บันทึกชื่อบริษัทเรียบร้อยแล้ว
        </div>
      )}

      {/* Account / Auth Card */}
      <div className="bg-white rounded-[24px] p-5 shadow-sm border border-[#E8E2D9] mb-4">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-thai-title font-bold text-base text-[#2D2926] flex items-center gap-2">
            <span className="material-symbols-outlined text-[#E27D60] text-[20px]">account_circle</span>
            บัญชีผู้ใช้งาน Google / Gmail
          </h3>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F0F4F2] text-[#859481]">
            Firebase Auth
          </span>
        </div>

        {user ? (
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E8E2D9]">
            <div className="flex items-center gap-3">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  className="w-10 h-10 rounded-xl object-cover border border-[#E27D60]"
                />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-[#859481] text-white flex items-center justify-center font-bold">
                  {user.email?.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <h4 className="font-thai-title font-bold text-xs text-[#2D2926]">
                  {user.displayName || 'ผู้ใช้งาน'}
                </h4>
                <p className="text-[11px] text-[#8E867E] truncate max-w-[180px] sm:max-w-xs">
                  {user.email}
                </p>
              </div>
            </div>
            <button
              onClick={onOpenAuth}
              className="py-1.5 px-3 rounded-xl border border-[#E8E2D9] text-xs font-semibold text-[#7D746D] hover:bg-white transition-colors"
            >
              จัดการ
            </button>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E8E2D9] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <p className="font-thai-title font-bold text-xs text-[#2D2926]">ยังไม่ได้เข้าสู่ระบบ</p>
              <p className="text-[11px] text-[#8E867E]">เข้าสู่ระบบเพื่อเชื่อมต่อข้อมูลส่วนตัวบน Firebase Cloud</p>
            </div>
            <button
              onClick={onOpenAuth}
              className="py-2 px-4 rounded-xl bg-[#E27D60] text-white font-thai-title font-semibold text-xs shadow-md shadow-[#E27D60]/20 hover:bg-[#D46C51] active:scale-95 transition-all"
            >
              เข้าสู่ระบบด้วย Gmail
            </button>
          </div>
        )}
      </div>

      {/* Company Name Settings */}
      <div className="bg-white rounded-[24px] p-5 shadow-sm border border-[#E8E2D9] mb-4">
        <h3 className="font-thai-title font-bold text-base text-[#2D2926] mb-3 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#859481] text-[20px]">store</span>
          ข้อมูลธุรกิจและร้านค้า
        </h3>

        <form onSubmit={handleSaveCompanyName} className="space-y-3">
          <div>
            <label className="block text-xs font-thai-title font-bold text-[#7D746D] mb-1">
              ชื่อธุรกิจ / บริษัท
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={editingName}
                onChange={(e) => setEditingName(e.target.value)}
                placeholder="เช่น บริษัท ไก่นำโชค จำกัด"
                className="flex-1 bg-[#FAF7F2] rounded-xl px-3 py-2 border border-[#E8E2D9] outline-none focus:border-[#E27D60] text-xs font-thai-title text-[#2D2926]"
              />
              <button
                type="submit"
                className="py-2 px-4 rounded-xl bg-[#2D2926] text-white text-xs font-thai-title font-semibold hover:bg-black transition-colors"
              >
                บันทึก
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Data Management & Export */}
      <div className="bg-white rounded-[24px] p-5 shadow-sm border border-[#E8E2D9] mb-4">
        <h3 className="font-thai-title font-bold text-base text-[#2D2926] mb-3 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#E6B01E] text-[20px]">dataset</span>
          จัดการข้อมูลและส่งออก (Export)
        </h3>

        <div className="space-y-3">
          <div className="flex justify-between items-center p-3 rounded-2xl bg-[#FAF7F2] border border-[#E8E2D9]">
            <div>
              <p className="font-thai-title font-bold text-xs text-[#2D2926]">
                ส่งออกข้อมูลบัญชี (CSV / Excel)
              </p>
              <p className="text-[11px] text-[#8E867E]">
                ดาวน์โหลดไฟล์ประวัติรายการทั้งหมด {transactions.length} รายการ
              </p>
            </div>
            <button
              onClick={handleExportCSV}
              className="py-2 px-3.5 rounded-xl border border-[#859481]/40 text-[#859481] hover:bg-[#F0F4F2] text-xs font-thai-title font-bold flex items-center gap-1.5 transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">download</span>
              ส่งออก CSV
            </button>
          </div>

          <div className="flex justify-between items-center p-3 rounded-2xl bg-[#FAF7F2] border border-[#E8E2D9]">
            <div>
              <p className="font-thai-title font-bold text-xs text-[#2D2926]">
                โหลดชุดข้อมูลเริ่มต้น (Initial Data)
              </p>
              <p className="text-[11px] text-[#8E867E]">
                เติมข้อมูลตัวอย่างของ บริษัท ไก่นำโชค จำกัด
              </p>
            </div>
            <button
              onClick={handleResetDataClick}
              disabled={isResetting}
              className="py-2 px-3.5 rounded-xl border border-[#E8E2D9] text-[#7D746D] hover:bg-white text-xs font-thai-title font-semibold transition-colors"
            >
              {isResetting ? 'กำลังโหลด...' : 'โหลดตัวอย่าง'}
            </button>
          </div>
        </div>
      </div>

      {/* Cloud & System Info */}
      <div className="p-4 rounded-2xl bg-[#F4F1ED] border border-[#E8E2D9] text-xs text-[#7D746D] space-y-1.5">
        <div className="flex justify-between">
          <span>ระบบฐานข้อมูล:</span>
          <span className="font-semibold text-[#2D2926]">Google Cloud Firestore</span>
        </div>
        <div className="flex justify-between">
          <span>โปรเจกต์:</span>
          <span className="font-semibold text-[#2D2926]">Lucky Chicken (ไก่นำโชค)</span>
        </div>
        <div className="flex justify-between">
          <span>ธีมการออกแบบ:</span>
          <span className="font-semibold text-[#E27D60]">Natural Tones</span>
        </div>
        <div className="flex justify-between">
          <span>สถานะการเชื่อมต่อ:</span>
          <span className="font-semibold text-[#859481] flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#859481] animate-pulse"></span>
            ออนไลน์แบบเรียลไทม์
          </span>
        </div>
      </div>
    </div>
  );
};
