import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, UserPlus, KeyRound, Lock, User as UserIcon } from 'lucide-react';
import { Footer } from '../components/Footer';
import { User } from '../types';

const AVATAR_OPTIONS = [
  "https://cdn-icons-png.flaticon.com/512/4140/4140048.png", // Man 1
  "https://cdn-icons-png.flaticon.com/512/4140/4140037.png", // Man 2
  "https://cdn-icons-png.flaticon.com/512/8345/8345328.png", // Woman 1
  "https://cdn-icons-png.flaticon.com/512/8345/8345383.png", // Woman 2
  "https://cdn-icons-png.flaticon.com/512/4140/4140047.png", // Woman 3
  "https://cdn-icons-png.flaticon.com/512/4140/4140051.png"  // Woman 4
];

export const Login: React.FC = () => {
  const { login, updateUser, user, users } = useAuth();
  const navigate = useNavigate();
  
  const [selectedUid, setSelectedUid] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState('');
  
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_OPTIONS[0]);
  
  const [errorMsg, setErrorMsg] = useState('');

  const selectedUser = users.find(u => u.uid === selectedUid);
  const isFirstTimeLogin = selectedUser && !selectedUser.password;

  React.useEffect(() => {
    if (user) {
      navigate(user.role === 'admin' ? '/admin' : user.role === 'director' ? '/director' : '/staff');
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUid || !selectedUser) return;
    
    setErrorMsg('');

    if (isFirstTimeLogin) {
      if (newPassword !== confirmPassword) {
        setErrorMsg('รหัสผ่านไม่ตรงกัน กรุณาตรวจสอบอีกครั้ง');
        return;
      }
      if (newPassword.length < 4) {
        setErrorMsg('รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร');
        return;
      }
      
      const updateData: Partial<User> = { password: newPassword, avatar: selectedAvatar };
      await updateUser(selectedUid, updateData);
      
      const updatedUser = { ...selectedUser, ...updateData };
      try {
        localStorage.setItem('auth_user_v2', JSON.stringify(updatedUser));
      } catch(e) {
        console.error(e);
      }
      window.location.reload();
    } else {
      if (selectedUser.password !== loginPassword) {
        setErrorMsg('รหัสผ่านไม่ถูกต้อง');
        return;
      }
      login(selectedUid);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200 font-sans text-slate-800 antialiased selection:bg-indigo-500 selection:text-white relative overflow-hidden">
      {/* Decorative subtle background elements */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-200/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -right-32 w-96 h-96 bg-indigo-200/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-64 h-64 bg-indigo-100/30 rounded-full blur-3xl pointer-events-none" />

      <div className="flex-1 flex flex-col justify-center items-center p-4 sm:p-6 z-10">
        <div className="max-w-md w-full bg-white/80 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-indigo-200/50 border border-white p-6 sm:p-8 transition-all">
          
          {/* Header & Logo */}
          <div className="text-center mb-8">
            <div className="relative inline-block mb-4">
              <div className="w-24 h-24 sm:w-28 sm:h-28 mx-auto rounded-3xl bg-gradient-to-br from-indigo-50 to-indigo-100 p-3 border border-white shadow-md flex items-center justify-center">
                <img 
                  src="https://www.sp2.go.th/pic/uploads/6a7a910e183bd.png" 
                  alt="โลโก้โรงเรียนบ้านลำดวน" 
                  className="w-full h-full object-contain drop-shadow-xs" 
                  referrerPolicy="no-referrer" 
                />
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              โรงเรียนบ้านลำดวน
            </h1>
            <p className="text-slate-500 font-medium text-sm mt-1.5 flex items-center justify-center gap-1.5">
              <span>ระบบลงเวลาปฏิบัติราชการ</span>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <UserIcon size={14} className="text-indigo-600" />
                เลือกบัญชีผู้ใช้
              </label>
              <div className="relative">
                <select
                  value={selectedUid}
                  onChange={(e) => {
                    setSelectedUid(e.target.value);
                    setErrorMsg('');
                    setLoginPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
                  }}
                  className="w-full border border-slate-200 rounded-2xl px-4 py-3.5 bg-slate-50/70 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all text-sm font-medium text-slate-900 cursor-pointer appearance-none pr-10 shadow-2xs"
                  required
                >
                  <option value="" disabled>-- กรุณาเลือกชื่อของคุณ --</option>
                  {[...users].sort((a, b) => (a.employeeId || '').localeCompare(b.employeeId || '', undefined, { numeric: true })).map(u => (
                    <option key={u.uid} value={u.uid}>
                      {u.firstName} {u.lastName} ({u.position})
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
            </div>

            {selectedUser && (
              <>
                {isFirstTimeLogin ? (
                  <div className="space-y-4 animate-fade-in border-t border-slate-100 pt-5">
                    <div className="bg-indigo-50/80 border border-indigo-100 text-indigo-900 p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed">
                      <strong>✨ เข้าใช้งานครั้งแรก:</strong> กรุณาตั้งรหัสผ่าน และเลือกรูปโปรไฟล์ประจำตัวของคุณเพื่อลงทะเบียนเข้าสู่ระบบ
                    </div>
                    
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                        เลือกรูปโปรไฟล์
                      </label>
                      <div className="grid grid-cols-6 gap-2">
                        {AVATAR_OPTIONS.map((avatar, index) => (
                          <button
                            key={index}
                            type="button"
                            onClick={() => setSelectedAvatar(avatar)}
                            className={`w-full aspect-square rounded-xl border-2 transition-all p-1.5 flex items-center justify-center ${selectedAvatar === avatar ? 'border-indigo-600 bg-indigo-50 shadow-xs scale-105' : 'border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-white'}`}
                          >
                            <img src={avatar} alt={`Avatar ${index + 1}`} className="w-full h-full object-contain" />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 mt-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                          <KeyRound size={13} className="text-indigo-600" />
                          ตั้งรหัสผ่านใหม่
                        </label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50/70 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all text-sm font-medium"
                          placeholder="อย่างน้อย 4 ตัวอักษร"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                          <Lock size={13} className="text-indigo-600" />
                          ยืนยันรหัสผ่าน
                        </label>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50/70 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all text-sm font-medium"
                          placeholder="พิมพ์รหัสผ่านอีกครั้ง"
                          required
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="animate-fade-in border-t border-slate-100 pt-4">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Lock size={14} className="text-indigo-600" />
                      รหัสผ่าน
                    </label>
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full border border-slate-200 rounded-2xl px-4 py-3.5 bg-slate-50/70 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all text-sm font-medium"
                      placeholder="กรอกรหัสผ่านของคุณ"
                      required
                    />
                  </div>
                )}
              </>
            )}

            {errorMsg && (
              <div className="text-rose-600 text-xs font-semibold bg-rose-50/80 border border-rose-200/60 p-3 rounded-2xl animate-fade-in">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={!selectedUid}
              className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 active:from-indigo-800 active:to-indigo-900 text-white font-bold py-3.5 px-4 rounded-2xl shadow-lg shadow-indigo-300/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4 active:scale-[0.98]"
            >
              {isFirstTimeLogin ? <UserPlus size={18} /> : <ShieldCheck size={18} />}
              <span>{isFirstTimeLogin ? 'ลงทะเบียนและเข้าสู่ระบบ' : 'เข้าสู่ระบบ'}</span>
            </button>
          </form>
          
          <div className="mt-6 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={() => {
                const adminUser = users.find(u => u.role === 'admin');
                if (adminUser) {
                  setSelectedUid(adminUser.uid);
                  setErrorMsg('');
                  setLoginPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                }
              }}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 text-slate-700 text-xs font-semibold rounded-2xl border border-slate-200/80 transition-all active:scale-[0.99]"
            >
              <ShieldCheck size={16} className="text-slate-500" />
              เข้าสู่ระบบสำหรับผู้ดูแลระบบ (Admin)
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};


