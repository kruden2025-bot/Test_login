import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Settings, Trash2, Edit2, Plus, AlertCircle, KeyRound } from 'lucide-react';
import { User, Role } from '../types';
import { SignatureImage } from './SignatureImage';

const compressImage = (file: File, callback: (dataUrl: string) => void) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const MAX_WIDTH = 400;
      const MAX_HEIGHT = 200;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > MAX_WIDTH) {
          height *= MAX_WIDTH / width;
          width = MAX_WIDTH;
        }
      } else {
        if (height > MAX_HEIGHT) {
          width *= MAX_HEIGHT / height;
          height = MAX_HEIGHT;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      
      const dataUrl = canvas.toDataURL('image/png');
      callback(dataUrl);
    };
    img.src = e.target?.result as string;
  };
  reader.readAsDataURL(file);
};

export const AdminPanel: React.FC = () => {
  const { users, addUser, updateUser, deleteUser, clearAllUsers } = useAuth();
  const { clearAllData } = useData();
  
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<User>>({});
  const [isAdding, setIsAdding] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  
  const [deleteModalOpen, setDeleteModalOpen] = useState<string | null>(null);
  const [resetPwdModalOpen, setResetPwdModalOpen] = useState<string | null>(null);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetConfirmation, setResetConfirmation] = useState('');
  const [notification, setNotification] = useState<string | null>(null);

  const handleEdit = (user: User) => {
    setIsEditing(user.uid);
    setFormData(user);
    setIsAdding(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAdding) {
      if (formData.firstName && formData.lastName && formData.employeeId && formData.position && formData.role) {
        addUser(formData as Omit<User, 'uid' | 'isActive'>);
        setIsAdding(false);
        setNotification('เพิ่มบุคลากรเรียบร้อยแล้ว');
        setTimeout(() => setNotification(null), 3000);
      }
    } else if (isEditing) {
      updateUser(isEditing, formData);
      setIsEditing(null);
      setNotification('แก้ไขข้อมูลเรียบร้อยแล้ว');
      setTimeout(() => setNotification(null), 3000);
    }
  };

  const confirmDelete = () => {
    if (deleteModalOpen) {
      deleteUser(deleteModalOpen);
      setDeleteModalOpen(null);
      setNotification('ลบบุคลากรเรียบร้อยแล้ว');
      setTimeout(() => setNotification(null), 3000);
    }
  };

  const confirmReset = async () => {
    if (resetConfirmation === 'ยืนยัน') {
      setIsResetting(true);
      try {
        await clearAllData();
        setNotification('ลบข้อมูลและรีเซ็ตระบบเรียบร้อยแล้ว');
      } catch (error) {
        console.error("Error resetting data:", error);
        setNotification('เกิดข้อผิดพลาดในการลบข้อมูล');
      } finally {
        setIsResetting(false);
        setResetModalOpen(false);
        setResetConfirmation('');
        setTimeout(() => setNotification(null), 3000);
      }
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 mt-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Settings size={18} />
            </div>
            จัดการระบบและบุคลากร
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            โรงเรียนบ้านลำดวน • จัดการบัญชี รายชื่อบุคลากร สิทธิ์ และลายมือชื่อดิจิทัล
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => { setIsAdding(true); setIsEditing(null); setFormData({ role: 'staff' }); }}
            className="bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm shadow-orange-500/20"
          >
            <Plus size={16} /> เพิ่มบุคลากร
          </button>
          <button 
            onClick={() => setResetModalOpen(true)}
            disabled={isResetting}
            className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition-all"
          >
            <AlertCircle size={16} /> {isResetting ? 'กำลังลบ...' : 'ลบข้อมูลทั้งหมด'}
          </button>
        </div>
      </div>

      {(isEditing || isAdding) && (
        <div className="mb-6 p-4 border border-gray-200 rounded-xl bg-gray-50">
          <h4 className="font-bold text-gray-900 mb-4">{isAdding ? 'เพิ่มบุคลากรใหม่' : 'แก้ไขข้อมูลบุคลากร'}</h4>
          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">รหัสประจำตัว</label>
              <input type="text" value={formData.employeeId || ''} onChange={e => setFormData({...formData, employeeId: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">ชื่อ</label>
              <input type="text" value={formData.firstName || ''} onChange={e => setFormData({...formData, firstName: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">นามสกุล</label>
              <input type="text" value={formData.lastName || ''} onChange={e => setFormData({...formData, lastName: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">ตำแหน่ง</label>
              <select value={formData.position || ''} onChange={e => setFormData({...formData, position: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" required>
                <option value="" disabled>-- เลือกตำแหน่ง --</option>
                <option value="นักศึกษาฝึกสอน">นักศึกษาฝึกสอน</option>
                <option value="ครูอัตราจ้าง">ครูอัตราจ้าง</option>
                <option value="พนักงานราชการ">พนักงานราชการ</option>
                <option value="ครูพี่เลี้ยงเด็กพิการ">ครูพี่เลี้ยงเด็กพิการ</option>
                <option value="ครูธุรการ">ครูธุรการ</option>
                <option value="ครูผู้ช่วย">ครูผู้ช่วย</option>
                <option value="ครู คศ.1">ครู คศ.1</option>
                <option value="ครู คศ.2">ครู คศ.2</option>
                <option value="ครู คศ.3">ครู คศ.3</option>
                <option value="ครู คศ.4">ครู คศ.4</option>
                <option value="ครู คศ.5">ครู คศ.5</option>
                <option value="รองผู้อำนวยการสถานศึกษา">รองผู้อำนวยการสถานศึกษา</option>
                <option value="ผู้อำนวยการสถานศึกษา">ผู้อำนวยการสถานศึกษา</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">บทบาท (Role)</label>
              <select value={formData.role || ''} onChange={e => setFormData({...formData, role: e.target.value as Role})} className="w-full border rounded-lg px-3 py-2 text-sm" required>
                <option value="staff">บุคลากรทั่วไป (Staff)</option>
                <option value="director">ผู้บริหาร (Director)</option>
                <option value="admin">ผู้ดูแลระบบ (Admin)</option>
              </select>
            </div>
            <div className="sm:col-span-2 border-t pt-4 mt-2 border-gray-100">
              <label className="block text-xs font-medium text-gray-700 mb-1">รูปลายเซ็น (อัปโหลดรูปภาพ) - สำหรับประทับในเอกสาร</label>
              <input 
                type="file" 
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    compressImage(file, (dataUrl) => {
                      setFormData({ ...formData, signatureUrl: dataUrl });
                    });
                  }
                }}
                className="w-full border rounded-lg px-3 py-2 text-sm bg-white text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" 
              />
              {formData.signatureUrl && (
                <div className="mt-3 bg-gray-50 p-3 rounded-lg border border-gray-100 inline-block relative">
                  <div className="flex justify-between items-center mb-2 gap-4">
                    <p className="text-xs text-gray-500">ตัวอย่างลายเซ็น:</p>
                    <button 
                      type="button"
                      onClick={() => setFormData({ ...formData, signatureUrl: '' })}
                      className="text-xs text-rose-600 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 px-2 py-1 rounded transition-colors"
                    >
                      ลบลายเซ็น
                    </button>
                  </div>
                  <SignatureImage src={formData.signatureUrl} alt="Preview" className="h-12 object-contain" />
                </div>
              )}
            </div>
            
            <div className="sm:col-span-2 border-t pt-4 mt-2 border-gray-100">
              <label className="block text-xs font-medium text-gray-700 mb-2">วันปฏิบัติงาน (สำหรับกำหนดให้บางคนไม่ต้องมาทุกวัน เช่น นศ.ฝึกสอน)</label>
              <div className="flex flex-wrap gap-3">
                {[{id: 1, label: 'จันทร์'}, {id: 2, label: 'อังคาร'}, {id: 3, label: 'พุธ'}, {id: 4, label: 'พฤหัสฯ'}, {id: 5, label: 'ศุกร์'}, {id: 6, label: 'เสาร์'}, {id: 0, label: 'อาทิตย์'}].map(day => (
                  <label key={day.id} className="flex items-center gap-1.5 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      checked={(formData.workDays || [1, 2, 3, 4, 5]).includes(day.id)}
                      onChange={(e) => {
                        const currentDays = formData.workDays || [1, 2, 3, 4, 5];
                        let newDays;
                        if (e.target.checked) {
                          newDays = [...currentDays, day.id];
                        } else {
                          newDays = currentDays.filter(d => d !== day.id);
                        }
                        setFormData({...formData, workDays: newDays});
                      }}
                    />
                    {day.label}
                  </label>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2 flex justify-end gap-2 mt-2 border-t pt-4 border-gray-100">
              <button type="button" onClick={() => { setIsEditing(null); setIsAdding(false); }} className="px-4 py-2 border rounded-lg text-sm font-medium hover:bg-gray-100">ยกเลิก</button>
              <button type="submit" className="px-4 py-2 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600 shadow-sm shadow-orange-500/20">บันทึกข้อมูล</button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              <th className="pb-3 px-4">รหัส</th>
              <th className="pb-3 px-4">ชื่อ-สกุล</th>
              <th className="pb-3 px-4">ตำแหน่ง</th>
              <th className="pb-3 px-4">ลายเซ็น</th>
              <th className="pb-3 px-4">บทบาท</th>
              <th className="pb-3 px-4 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {[...users].sort((a, b) => (a.employeeId || '').localeCompare(b.employeeId || '', undefined, { numeric: true })).map(u => (
              <tr key={u.uid} className="hover:bg-gray-50/50 transition-colors">
                <td className="py-3 px-4 text-sm text-gray-600">{u.employeeId}</td>
                <td className="py-3 px-4 text-sm font-medium text-gray-900">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden border border-gray-200">
                      <img src={u.avatar || (u.role === "director" ? "https://cdn-icons-png.flaticon.com/512/4140/4140037.png" : "https://cdn-icons-png.flaticon.com/512/4140/4140048.png")} alt={u.firstName} className="w-full h-full object-cover p-0.5" referrerPolicy="no-referrer" />
                    </div>
                    {u.firstName} {u.lastName}
                  </div>
                </td>
                <td className="py-3 px-4 text-sm text-gray-600">{u.position}</td>
                <td className="py-3 px-4 text-sm">
                  {u.signatureUrl ? (
                    <div className="flex flex-col items-start gap-1">
                      <div className="flex items-center gap-2">
                        <SignatureImage src={u.signatureUrl} alt="ลายเซ็น" className="h-8 object-contain bg-white border rounded p-0.5" />
                        <label className="cursor-pointer text-xs text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-2 py-1 rounded">
                          เปลี่ยน
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                compressImage(file, (dataUrl) => {
                                  updateUser(u.uid, { signatureUrl: dataUrl });
                                  if (isEditing === u.uid) {
                                    setFormData(prev => ({ ...prev, signatureUrl: dataUrl }));
                                  }
                                  setNotification('อัปเดตลายเซ็นเรียบร้อยแล้ว');
                                  setTimeout(() => setNotification(null), 3000);
                                });
                              }
                            }}
                          />
                        </label>
                        <button 
                          onClick={() => {
                            updateUser(u.uid, { signatureUrl: '' });
                            if (isEditing === u.uid) {
                              setFormData(prev => ({ ...prev, signatureUrl: '' }));
                            }
                            setNotification('ลบลายเซ็นเรียบร้อยแล้ว');
                            setTimeout(() => setNotification(null), 3000);
                          }}
                          className="cursor-pointer text-xs text-rose-600 hover:text-rose-800 bg-rose-50 px-2 py-1 rounded"
                        >
                          ลบ
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="cursor-pointer text-xs text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-2 py-1 rounded inline-flex items-center gap-1">
                      <Plus size={14} /> เพิ่มลายเซ็น
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            compressImage(file, (dataUrl) => {
                              updateUser(u.uid, { signatureUrl: dataUrl });
                              if (isEditing === u.uid) {
                                setFormData(prev => ({ ...prev, signatureUrl: dataUrl }));
                              }
                              setNotification('เพิ่มลายเซ็นเรียบร้อยแล้ว');
                              setTimeout(() => setNotification(null), 3000);
                            });
                          }
                        }}
                      />
                    </label>
                  )}
                </td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-1 text-xs rounded-lg font-medium ${u.role === 'admin' ? 'bg-rose-100 text-rose-700' : u.role === 'director' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'}`}>
                    {u.role === 'admin' ? 'ผู้ดูแลระบบ' : u.role === 'director' ? 'ผู้บริหาร' : 'บุคลากร'}
                  </span>
                </td>
                <td className="py-3 px-4 text-right flex justify-end gap-2">
                  <button 
                    onClick={() => setResetPwdModalOpen(u.uid)} 
                    className="p-1.5 text-orange-500 hover:bg-orange-50 rounded-lg transition-colors"
                    title="รีเซ็ตรหัสผ่าน"
                  >
                    <KeyRound size={16} />
                  </button>
                  <button onClick={() => handleEdit(u)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="แก้ไข">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => setDeleteModalOpen(u.uid)} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" title="ลบ">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modals and Notification */}
      {notification && (
        <div className="fixed bottom-4 right-4 bg-gray-900 text-white px-6 py-3 rounded-xl shadow-xl z-50 animate-fade-in">
          {notification}
        </div>
      )}


      {resetPwdModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm text-center">
            <h3 className="text-lg font-bold text-gray-900 mb-2">ยืนยันรีเซ็ตรหัสผ่าน</h3>
            <p className="text-gray-500 mb-6">คุณแน่ใจหรือไม่ว่าต้องการล้างรหัสผ่านของบุคลากรท่านนี้? ระบบจะบังคับให้ตั้งรหัสผ่านใหม่เมื่อเข้าสู่ระบบครั้งถัดไป</p>
            <div className="flex gap-3">
              <button onClick={() => setResetPwdModalOpen(null)} className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl font-medium transition-colors">ยกเลิก</button>
              <button onClick={() => {
                updateUser(resetPwdModalOpen, { password: '' });
                setResetPwdModalOpen(null);
                setNotification('รีเซ็ตรหัสผ่านเรียบร้อยแล้ว');
                setTimeout(() => setNotification(null), 3000);
              }} className="flex-1 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium transition-colors">ยืนยัน</button>
            </div>
          </div>
        </div>
      )}
      {deleteModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm text-center">
            <h3 className="text-lg font-bold text-gray-900 mb-2">ยืนยันการลบ</h3>
            <p className="text-gray-500 mb-6">คุณแน่ใจหรือไม่ว่าต้องการลบบุคลากรนี้? การกระทำนี้ไม่สามารถยกเลิกได้</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteModalOpen(null)} className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium">ยกเลิก</button>
              <button onClick={confirmDelete} className="flex-1 px-4 py-2 bg-rose-600 text-white rounded-xl font-medium">ยืนยันการลบ</button>
            </div>
          </div>
        </div>
      )}

      {resetModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-rose-600 mb-2">ลบข้อมูลทั้งหมด</h3>
            <p className="text-gray-600 mb-4">การกระทำนี้จะลบข้อมูลการลงเวลา และการลาทั้งหมดออกจากระบบ! (ข้อมูลบัญชีผู้ใช้และลายเซ็นจะยังคงอยู่)</p>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">พิมพ์ "ยืนยัน" เพื่อดำเนินการต่อ</label>
              <input 
                type="text" 
                value={resetConfirmation}
                onChange={e => setResetConfirmation(e.target.value)}
                className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-rose-500 outline-none"
                placeholder="ยืนยัน"
              />
            </div>
            <div className="flex justify-end gap-3">
              <button onClick={() => { setResetModalOpen(false); setResetConfirmation(''); }} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium">ยกเลิก</button>
              <button 
                onClick={confirmReset} 
                disabled={resetConfirmation !== 'ยืนยัน' || isResetting}
                className="px-4 py-2 bg-rose-600 text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isResetting ? 'กำลังลบข้อมูล...' : 'ลบข้อมูลทั้งหมด'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
