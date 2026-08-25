import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { auth, googleProvider, signInWithPopup, signInWithRedirect, signOut } from '../lib/firebase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, user }) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      await signInWithPopup(auth, googleProvider);
      onClose();
    } catch (err: any) {
      console.warn('Popup sign in error, trying redirect:', err);
      if (err.code === 'auth/popup-blocked' || err.code === 'auth/popup-closed-by-user') {
        try {
          await signInWithRedirect(auth, googleProvider);
        } catch (redirectErr: any) {
          setErrorMsg(redirectErr.message || 'ไม่สามารถเปิดหน้าต่างเข้าสู่ระบบได้');
        }
      } else {
        setErrorMsg(err.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบด้วย Google');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setLoading(true);
    try {
      await signOut(auth);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'เกิดข้อผิดพลาดในการออกจากระบบ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2926]/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-[24px] w-full max-w-sm p-6 shadow-xl border border-[#E8E2D9] relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#7D746D] hover:bg-[#F4F1ED] p-1.5 rounded-full transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-xl bg-[#FDF2F0] flex items-center justify-center text-[#E27D60] border border-[#E27D60]/20">
            <span className="material-symbols-outlined text-[28px]">lock_person</span>
          </div>
          <div>
            <h3 className="font-thai-title font-bold text-lg text-[#2D2926]">
              บัญชีผู้ใช้งาน
            </h3>
            <p className="text-xs text-[#8E867E]">Lucky Chicken • Firebase Cloud</p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-[#FDF2F0] text-[#D46C51] border border-[#E27D60]/20 text-xs font-medium">
            {errorMsg}
          </div>
        )}

        {user ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#FDFBF7] border border-[#E8E2D9]">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Google Profile'}
                  className="w-12 h-12 rounded-xl border-2 border-[#E27D60] object-cover"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-[#859481] text-white font-bold flex items-center justify-center text-lg shadow-sm">
                  {user.email?.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="overflow-hidden">
                <h4 className="font-thai-title font-semibold text-sm text-[#2D2926] truncate">
                  {user.displayName || 'ผู้ใช้งาน'}
                </h4>
                <p className="text-xs text-[#7D746D] truncate">{user.email}</p>
                <div className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-[#F0F4F2] text-[#859481] text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#859481]"></span>
                  Firebase Project Active
                </div>
              </div>
            </div>

            <div className="text-xs text-[#7D746D] bg-[#F4F1ED] p-3 rounded-xl border border-[#E8E2D9]/60">
              ข้อมูลบัญชีและรายการรายรับ-รายจ่ายของคุณจะถูกบันทึกและซิงค์แบบเรียลไทม์ไว้ที่ฐานข้อมูล Firestore (Project: Lucky Chicken)
            </div>

            <button
              onClick={handleSignOut}
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl border border-[#E27D60] text-[#E27D60] font-thai-title font-semibold text-sm hover:bg-[#FDF2F0] active:scale-98 transition-all flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              ออกจากระบบ
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-[#7D746D]">
              เข้าสู่ระบบด้วยบัญชี Gmail / Google เพื่อบันทึกและซิงค์ข้อมูลรายรับ-รายจ่ายของ บริษัท ไก่นำโชค จำกัด ไปยังฐานข้อมูล Firebase แบบเรียลไทม์
            </p>

            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-white border border-[#E8E2D9] hover:bg-[#FDFBF7] active:scale-98 transition-all shadow-sm flex items-center justify-center gap-3 font-medium text-sm text-[#2D2926]"
            >
              {/* Google G Logo */}
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{loading ? 'กำลังเชื่อมต่อ...' : 'เข้าสู่ระบบด้วย Gmail'}</span>
            </button>

            <div className="text-[11px] text-center text-[#9A9188] pt-2 font-medium">
              ฐานข้อมูลคลาวด์ Firebase Firestore • ปลอดภัย 100%
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
