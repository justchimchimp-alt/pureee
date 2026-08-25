import { TransactionRecord } from '../lib/firebase';

export interface CategoryDef {
  id: string;
  label: string;
  type: 'income' | 'expense';
  icon: string;
}

export const DEFAULT_CATEGORIES: CategoryDef[] = [
  // Income
  { id: 'wholesale', label: 'ขายส่งไก่สด', type: 'income', icon: 'payments' },
  { id: 'retail', label: 'ขายปลีกหน้าร้าน', type: 'income', icon: 'storefront' },
  { id: 'bank_transfer', label: 'โอนเงินเข้าบัญชีหลัก', type: 'income', icon: 'account_balance' },
  { id: 'other_income', label: 'รายรับอื่นๆ', type: 'income', icon: 'monetization_on' },
  
  // Expense
  { id: 'chicken_stock', label: 'ค่าไก่สด/วัตถุดิบ', type: 'expense', icon: 'inventory' },
  { id: 'transport', label: 'ค่าขนส่งและโลจิสติกส์ / น้ำมัน', type: 'expense', icon: 'local_gas_station' },
  { id: 'packaging', label: 'อุปกรณ์แพ็คสินค้าและบรรจุภัณฑ์', type: 'expense', icon: 'inventory_2' },
  { id: 'labor', label: 'ค่าแรงพนักงาน', type: 'expense', icon: 'badge' },
  { id: 'utility', label: 'ค่าสาธารณูปโภค (น้ำ/ไฟ)', type: 'expense', icon: 'bolt' },
  { id: 'other_expense', label: 'รายจ่ายอื่นๆ', type: 'expense', icon: 'receipt_long' }
];

export const getCategoryIcon = (category: string, type: 'income' | 'expense'): string => {
  const match = DEFAULT_CATEGORIES.find(c => c.id === category || c.label === category);
  if (match) return match.icon;
  return type === 'income' ? 'payments' : 'receipt_long';
};

// Formats a number to Thai currency format ฿ XX,XXX.00
export const formatCurrency = (val: number): string => {
  return new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(val);
};

// Formats a date string (YYYY-MM-DD) into Thai readable date
export const formatThaiDate = (dateStr: string): string => {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const target = new Date(d);
    target.setHours(0, 0, 0, 0);
    
    const thaiMonths = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];
    
    const day = d.getDate();
    const month = thaiMonths[d.getMonth()];
    const year = d.getFullYear() + 543; // Buddhist Era
    
    if (target.getTime() === today.getTime()) {
      return `วันนี้, ${day} ${month} ${year}`;
    } else if (target.getTime() === yesterday.getTime()) {
      return `เมื่อวาน, ${day} ${month} ${year}`;
    }
    return `${day} ${month} ${year}`;
  } catch {
    return dateStr;
  }
};

export const SAMPLE_INITIAL_TRANSACTIONS: TransactionRecord[] = [
  {
    type: 'income',
    amount: 15000,
    category: 'wholesale',
    categoryLabel: 'ขายส่งไก่สด',
    title: 'รับชำระค่าไก่สด',
    vendorOrCustomer: 'ร้านอาหารเจ๊พร',
    date: new Date().toISOString().split('T')[0],
    time: '10:45',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    note: 'ส่งไก่เนื้อ 150 กก. เกรด A'
  },
  {
    type: 'expense',
    amount: 2500,
    category: 'transport',
    categoryLabel: 'ค่าขนส่งและโลจิสติกส์ / น้ำมัน',
    title: 'เติมน้ำมันรถขนส่ง',
    vendorOrCustomer: 'ปตท. สาขาหลัก',
    date: new Date().toISOString().split('T')[0],
    time: '09:30',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    note: 'เติมดีเซลรถกระบะห้องเย็น ทะเบียน 2ฒข-4891'
  },
  {
    type: 'income',
    amount: 8500,
    category: 'wholesale',
    categoryLabel: 'ขายส่งไก่สด',
    title: 'ขายส่งไก่สด (ร้านเจ๊แดง)',
    vendorOrCustomer: 'ร้านเจ๊แดง ตลาดสดเทศบาล',
    date: new Date().toISOString().split('T')[0],
    time: '08:15',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    note: 'ชำระเงินสดหน้าร้าน'
  },
  {
    type: 'expense',
    amount: 850,
    category: 'packaging',
    categoryLabel: 'อุปกรณ์แพ็คสินค้าและบรรจุภัณฑ์',
    title: 'ซื้ออุปกรณ์แพ็คสินค้า',
    vendorOrCustomer: 'ร้านกิจเจริญแพ็คเกจจิ้ง',
    date: new Date().toISOString().split('T')[0],
    time: '14:20',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    note: 'ถุงพลาสติกแช่แข็งและเทปกาว 2 ลัง'
  },
  {
    type: 'income',
    amount: 45000,
    category: 'bank_transfer',
    categoryLabel: 'โอนเงินเข้าบัญชีหลัก',
    title: 'โอนเงินเข้าบัญชีหลัก',
    vendorOrCustomer: 'ธนาคารกสิกรไทย',
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    time: '16:45',
    createdAt: new Date(Date.now() - 86400000 - 1000 * 60 * 30).toISOString(),
    note: 'ยอดชำระตามบิลรอบประจำสัปดาห์'
  },
  {
    type: 'expense',
    amount: 146160,
    category: 'transport',
    categoryLabel: 'ค่าขนส่งและโลจิสติกส์ / น้ำมัน',
    title: 'ค่าขนส่งและโลจิสติกส์รายเดือน',
    vendorOrCustomer: 'บริษัท สยามโลจิสติกส์ จำกัด',
    date: new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0],
    time: '11:00',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    note: 'ค่าขนส่งกระจายสินค้า 4 ภาค'
  },
  {
    type: 'expense',
    amount: 97440,
    category: 'chicken_stock',
    categoryLabel: 'ค่าไก่สด/วัตถุดิบ',
    title: 'วัตถุดิบและบรรจุภัณฑ์ล็อตใหญ่',
    vendorOrCustomer: 'ฟาร์มไก่ชัยมงคล',
    date: new Date(Date.now() - 86400000 * 5).toISOString().split('T')[0],
    time: '07:30',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    note: 'รับลูกไก่และไก่เนื้อเข้าฟาร์ม'
  },
  {
    type: 'expense',
    amount: 48720,
    category: 'utility',
    categoryLabel: 'ค่าสาธารณูปโภค (น้ำ/ไฟ)',
    title: 'ค่าไฟฟ้าห้องเย็นและโรงชำแหละ',
    vendorOrCustomer: 'การไฟฟ้านครหลวง',
    date: new Date(Date.now() - 86400000 * 7).toISOString().split('T')[0],
    time: '15:10',
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    note: 'ค่าไฟประจำเดือนระบบรักษาความเย็น'
  },
  {
    type: 'income',
    amount: 125000,
    category: 'wholesale',
    categoryLabel: 'ขายส่งไก่สด',
    title: 'รับชำระบิลศูนย์อาหารเซ็นทรัล',
    vendorOrCustomer: 'บริษัท เซ็นทรัล เรสเตอรองส์ จำกัด',
    date: new Date(Date.now() - 86400000 * 8).toISOString().split('T')[0],
    time: '13:00',
    createdAt: new Date(Date.now() - 86400000 * 8).toISOString(),
    note: 'ชำระเช็คธนาคารกรุงเทพ'
  }
];
