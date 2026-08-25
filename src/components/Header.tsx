import React from 'react';
import { User } from 'firebase/auth';

interface HeaderProps {
  user: User | null;
  onOpenAuth: () => void;
  companyName?: string;
}

export const Header: React.FC<HeaderProps> = ({ user, onOpenAuth, companyName = 'ไก่นำโชค' }) => {
  const logoUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuBCz5629rK_c_lJ-6UmXznBGY9GnrDXbKvCxg7OrW9xmpD4_RFkqNEhPtMLJ_pGy4TL8P4722BdbCj6lEVmZaz8SoydAYJGBXcj8L6WAe6Fhp2hbY_NjNVPhI3DWx8kaL7tC2zSZ5RpBkUfsyDDpG61GfowxJ36JgfiHruU-7dvXEVtsNu98XLKZLEX_TKs_h2_RlnwYs_WEGt-vR4Nwdtn57nOp7LQKH_Y92krr63ERhHq9yb9DN5OGw";

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E8E2D9] h-[68px] flex items-center justify-between px-4 max-w-lg md:max-w-2xl lg:max-w-4xl mx-auto transition-all">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl overflow-hidden bg-[#E27D60] flex items-center justify-center shrink-0 shadow-md shadow-[#E27D60]/20 p-0.5">
          <img 
            src={logoUrl} 
            alt="ไก่นำโชค โลโก้" 
            className="w-full h-full object-contain rounded-lg bg-white/90"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
        </div>
        <div>
          <h1 className="font-thai-title font-bold text-xl md:text-2xl text-[#2D2926] leading-tight tracking-tight">
            {companyName}
          </h1>
        </div>
      </div>

      <button
        onClick={onOpenAuth}
        className="flex items-center gap-2 p-1.5 pl-2.5 rounded-xl bg-white border border-[#E8E2D9] hover:bg-[#FDFBF7] active:scale-95 transition-all text-[#2D2926] shadow-xs"
        title={user ? `เข้าสู่ระบบด้วย: ${user.email}` : "เข้าสู่ระบบด้วย Gmail / Google"}
      >
        {user ? (
          <>
            <span className="text-xs font-thai-title font-medium text-[#7D746D] hidden sm:inline max-w-[120px] truncate">
              {user.displayName || user.email?.split('@')[0]}
            </span>
            {user.photoURL ? (
              <img 
                src={user.photoURL} 
                alt="โปรไฟล์" 
                className="w-7 h-7 rounded-lg object-cover border border-[#E27D60]"
              />
            ) : (
              <div className="w-7 h-7 rounded-lg bg-[#859481] text-white flex items-center justify-center text-xs font-bold">
                {user.email?.charAt(0).toUpperCase() || 'U'}
              </div>
            )}
          </>
        ) : (
          <div className="flex items-center gap-1.5 text-xs font-thai-title font-medium text-[#E27D60]">
            <span className="material-symbols-outlined text-[20px]">account_circle</span>
            <span className="hidden sm:inline font-semibold">เข้าสู่ระบบ</span>
          </div>
        )}
      </button>
    </header>
  );
};
