import React, { useState } from 'react';
import { TransactionRecord } from '../lib/firebase';
import { formatCurrency, formatThaiDate, getCategoryIcon } from '../data/initialData';

interface TransactionDetailModalProps {
  transaction: TransactionRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onDelete: (id: string) => Promise<void>;
  onUpdate: (transaction: TransactionRecord) => Promise<void>;
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  transaction,
  isOpen,
  onClose,
  onDelete,
  onUpdate
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editVendor, setEditVendor] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editDate, setEditDate] = useState('');

  React.useEffect(() => {
    if (transaction) {
      setEditTitle(transaction.title || '');
      setEditAmount(transaction.amount?.toString() || '');
      setEditVendor(transaction.vendorOrCustomer || '');
      setEditNote(transaction.note || '');
      setEditDate(transaction.date || '');
      setIsEditing(false);
    }
  }, [transaction]);

  if (!isOpen || !transaction) return null;

  const isIncome = transaction.type === 'income';

  const handleSaveEdit = async () => {
    if (!editTitle.trim() || !editAmount || isNaN(Number(editAmount))) {
      return;
    }
    await onUpdate({
      ...transaction,
      title: editTitle.trim(),
      amount: Number(editAmount),
      vendorOrCustomer: editVendor.trim(),
      note: editNote.trim(),
      date: editDate
    });
    setIsEditing(false);
    onClose();
  };

  const handleDelete = async () => {
    if (!transaction.id) return;
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบรายการนี้?')) {
      setIsDeleting(true);
      await onDelete(transaction.id);
      setIsDeleting(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2926]/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-[24px] w-full max-w-md p-6 shadow-xl border border-[#E8E2D9] relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#7D746D] hover:bg-[#F4F1ED] p-1.5 rounded-full transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
              isIncome
                ? 'bg-[#F0F4F2] text-[#859481] border-[#859481]/30'
                : 'bg-[#FDF2F0] text-[#E27D60] border-[#E27D60]/30'
            }`}
          >
            <span className="material-symbols-outlined text-[26px]">
              {getCategoryIcon(transaction.category, transaction.type)}
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  isIncome
                    ? 'bg-[#F0F4F2] text-[#859481]'
                    : 'bg-[#FDF2F0] text-[#E27D60]'
                }`}
              >
                {isIncome ? 'รายรับ' : 'รายจ่าย'}
              </span>
              <span className="text-xs text-[#8E867E]">
                {transaction.categoryLabel || transaction.category}
              </span>
            </div>
            <h3 className="font-thai-title font-bold text-lg text-[#2D2926] mt-0.5">
              {transaction.title}
            </h3>
          </div>
        </div>

        {isEditing ? (
          <div className="space-y-3.5 mb-5 text-sm">
            <div>
              <label className="block text-xs font-bold text-[#7D746D] mb-1">
                ชื่อรายการ
              </label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full bg-[#FAF7F2] rounded-xl px-3 py-2 border border-[#E8E2D9] outline-none focus:border-[#E27D60] text-[#2D2926]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#7D746D] mb-1">
                จำนวนเงิน (บาท)
              </label>
              <input
                type="number"
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
                className="w-full bg-[#FAF7F2] rounded-xl px-3 py-2 border border-[#E8E2D9] outline-none focus:border-[#E27D60] text-[#2D2926]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#7D746D] mb-1">
                คู่ค้า / ร้านค้า / ลูกค้า
              </label>
              <input
                type="text"
                value={editVendor}
                onChange={(e) => setEditVendor(e.target.value)}
                className="w-full bg-[#FAF7F2] rounded-xl px-3 py-2 border border-[#E8E2D9] outline-none focus:border-[#E27D60] text-[#2D2926]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#7D746D] mb-1">
                วันที่
              </label>
              <input
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="w-full bg-[#FAF7F2] rounded-xl px-3 py-2 border border-[#E8E2D9] outline-none focus:border-[#E27D60] text-[#2D2926]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#7D746D] mb-1">
                บันทึกเพิ่มเติม
              </label>
              <textarea
                value={editNote}
                onChange={(e) => setEditNote(e.target.value)}
                rows={2}
                className="w-full bg-[#FAF7F2] rounded-xl px-3 py-2 border border-[#E8E2D9] outline-none focus:border-[#E27D60] text-[#2D2926]"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="flex-1 py-2.5 px-3 rounded-xl border border-[#E8E2D9] font-semibold text-xs text-[#7D746D] hover:bg-[#FAF7F2]"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="flex-1 py-2.5 px-3 rounded-xl bg-[#E27D60] hover:bg-[#D46C51] text-white font-semibold text-xs shadow-md shadow-[#E27D60]/20"
              >
                บันทึกการแก้ไข
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 mb-6">
            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E8E2D9] text-center">
              <span className="text-xs text-[#8E867E] block mb-1">ยอดเงิน</span>
              <span
                className={`font-thai-title font-bold text-2xl ${
                  isIncome ? 'text-[#859481]' : 'text-[#E27D60]'
                }`}
              >
                {isIncome ? '+' : '-'}฿ {formatCurrency(transaction.amount)}
              </span>
            </div>

            <div className="space-y-2 text-xs divide-y divide-[#F5F1EB]">
              {transaction.vendorOrCustomer && (
                <div className="pt-2 flex justify-between">
                  <span className="text-[#8E867E]">ร้านค้า / ลูกค้า:</span>
                  <span className="font-semibold text-[#2D2926]">
                    {transaction.vendorOrCustomer}
                  </span>
                </div>
              )}
              <div className="pt-2 flex justify-between">
                <span className="text-[#8E867E]">วันที่บันทึก:</span>
                <span className="font-semibold text-[#2D2926]">
                  {formatThaiDate(transaction.date)} {transaction.time ? `• ${transaction.time} น.` : ''}
                </span>
              </div>
              {transaction.note && (
                <div className="pt-2">
                  <span className="text-[#8E867E] block mb-1">บันทึกเพิ่มเติม:</span>
                  <p className="text-[#4A443F] bg-[#FAF7F2] p-2.5 rounded-xl border border-[#E8E2D9]/70">
                    {transaction.note}
                  </p>
                </div>
              )}
              {transaction.creatorName && (
                <div className="pt-2 flex justify-between">
                  <span className="text-[#8E867E]">ผู้บันทึก:</span>
                  <span className="text-[#2D2926] font-medium">{transaction.creatorName}</span>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setIsEditing(true)}
                className="flex-1 py-2.5 px-3 rounded-xl border border-[#E8E2D9] hover:bg-[#FAF7F2] font-semibold text-xs text-[#2D2926] flex items-center justify-center gap-1.5 transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">edit</span>
                แก้ไขข้อมูล
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="py-2.5 px-3 rounded-xl border border-[#E27D60]/30 text-[#E27D60] hover:bg-[#FDF2F0] font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">delete</span>
                ลบ
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
