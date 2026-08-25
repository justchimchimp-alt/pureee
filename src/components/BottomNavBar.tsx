import React from 'react';

export type TabType = 'dashboard' | 'history' | 'add' | 'reports' | 'settings';

interface BottomNavBarProps {
  currentTab: TabType;
  onChangeTab: (tab: TabType) => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({ currentTab, onChangeTab }) => {
  const tabs = [
    { id: 'dashboard' as TabType, label: 'แดชบอร์ด', icon: 'dashboard' },
    { id: 'history' as TabType, label: 'ประวัติ', icon: 'history' },
    { id: 'add' as TabType, label: 'เพิ่ม', icon: 'add_circle' },
    { id: 'reports' as TabType, label: 'รายงาน', icon: 'analytics' },
    { id: 'settings' as TabType, label: 'ตั้งค่า', icon: 'settings' }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#FFFFFF]/98 backdrop-blur-lg border-t border-[#E8E2D9] rounded-t-2xl shadow-[0_-4px_20px_rgba(45,41,38,0.06)] px-2 py-2 max-w-lg md:max-w-2xl lg:max-w-4xl mx-auto flex justify-around items-center">
      {tabs.map((tab) => {
        const isActive = currentTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChangeTab(tab.id)}
            className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all duration-200 active:scale-90 ${
              isActive
                ? 'bg-[#F4F1ED] text-[#E27D60] font-bold shadow-xs'
                : 'text-[#7D746D] hover:bg-[#FDFBF7] font-medium'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[24px] transition-transform ${
                isActive ? 'icon-fill scale-105 text-[#E27D60]' : ''
              }`}
            >
              {tab.icon}
            </span>
            <span className="font-thai-title text-[11px] leading-tight mt-0.5 whitespace-nowrap">
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
