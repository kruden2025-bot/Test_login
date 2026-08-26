import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { format, differenceInDays } from 'date-fns';
import { LogIn, LogOut, Clock, Calendar, CheckCircle2, FileText, Printer, MapPin, Sparkles, AlertTriangle, ShieldCheck, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';
import { th } from 'date-fns/locale';
import { Link } from 'react-router';
import { getCurrentLocation, getDistance, SCHOOL_LOCATION, ALLOWED_RADIUS } from '../utils/location';
import { LeaveType } from '../types';
import { getLeaveTypeLabel, LEAVE_TYPES } from '../utils/leaveTypes';

export const StaffPortal: React.FC = () => {
  const { user } = useAuth();
  const { attendances, leaveRequests, checkIn, checkOut, submitLeaveRequest, deleteLeaveRequest } = useData();
  
  const [leaveForm, setLeaveForm] = useState({ type: 'sick', start: '', end: '', reason: '' });
  const [showLeaveForm, setShowLeaveForm] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isCheckingLocation, setIsCheckingLocation] = useState(false);
  const [showCheckoutConfirm, setShowCheckoutConfirm] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!user) return null;

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todayAttendance = attendances.find(a => a.uid === user.uid && a.date === todayStr);
  const myAttendances = attendances.filter(a => a.uid === user.uid).sort((a, b) => b.timestampIn! - a.timestampIn!);
  const myLeaves = leaveRequests.filter(r => r.uid === user.uid).sort((a, b) => b.createdAt - a.createdAt);

  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitLeaveRequest({
      uid: user.uid,
      leaveType: leaveForm.type as LeaveType,
      startDate: leaveForm.start,
      endDate: leaveForm.end,
      reason: leaveForm.reason
    });
    setShowLeaveForm(false);
    setLeaveForm({ type: 'sick', start: '', end: '', reason: '' });
  };

  const getStatusText = (status: string) => {
    switch(status) {
      case 'on_time': return 'ตรงเวลา';
      case 'late': return 'สาย';
      case 'absent': return 'ขาด';
      case 'on_leave': return 'ลา';
      default: return status;
    }
  };

  const getLeaveTypeText = (type: string) => {
    return getLeaveTypeLabel(type);
  };

  const getLeaveStatusBadge = (status: string) => {
    switch(status) {
      case 'approved': return { text: 'อนุมัติแล้ว', style: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
      case 'rejected': return { text: 'ปฏิเสธ', style: 'bg-rose-50 text-rose-700 border-rose-200' };
      case 'pending': return { text: 'รออนุมัติ', style: 'bg-amber-50 text-amber-700 border-amber-200' };
      default: return { text: status, style: 'bg-slate-50 text-slate-700 border-slate-200' };
    }
  };

  const handleCheckInWithGPS = async () => {
    setIsCheckingLocation(true);
    setLocationError(null);
    try {
      const position = await getCurrentLocation();
      const distance = getDistance(
        position.coords.latitude,
        position.coords.longitude,
        SCHOOL_LOCATION.latitude,
        SCHOOL_LOCATION.longitude
      );

      if (distance <= ALLOWED_RADIUS) {
        await checkIn(user.uid);
      } else {
        setLocationError(`คุณอยู่นอกพื้นที่โรงเรียน (ห่างออกไป ${Math.round(distance)} เมตร)`);
      }
    } catch (error: any) {
      setLocationError(error.message || 'ไม่สามารถดึงตำแหน่งปัจจุบันได้ กรุณาเปิด GPS');
    } finally {
      setIsCheckingLocation(false);
    }
  };

  const handleCheckOutWithoutGPS = async () => {
    try {
      await checkOut(user.uid);
    } catch (error: any) {
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Attendance Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-indigo-800 text-white rounded-3xl p-6 sm:p-8 shadow-lg shadow-indigo-200 border border-white/20">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white/20 rounded-full blur-3xl pointer-events-none mix-blend-overlay" />
        <div className="absolute bottom-0 left-1/4 -mb-16 w-80 h-80 bg-indigo-400/30 rounded-full blur-3xl pointer-events-none mix-blend-overlay" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          {/* User Info & Clock */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/10 backdrop-blur-md p-1 border border-white/20 shrink-0 overflow-hidden shadow-inner">
              {user.avatar ? (
                <img src={user.avatar} alt="Profile" className="w-full h-full object-cover rounded-xl" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-full h-full bg-indigo-500 text-white font-bold flex items-center justify-center text-xl">
                  {user.firstName?.charAt(0)}
                </div>
              )}
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-indigo-200 mb-2">
                <Sparkles size={12} className="text-amber-300" />
                <span>{format(currentTime, 'EEEEที่ d MMMM yyyy', { locale: th })}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                สวัสดี, {user.firstName} {user.lastName}
              </h2>
              <p className="text-xs sm:text-sm text-indigo-200/90 font-medium mt-0.5">
                {user.position}
              </p>
            </div>
          </div>

          {/* Clock Display */}
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-5 py-3 text-center self-start md:self-auto min-w-[160px]">
            <p className="text-[10px] uppercase font-bold text-indigo-200 tracking-wider">เวลาปัจจุบัน</p>
            <p className="text-2xl sm:text-3xl font-extrabold tracking-wider font-mono text-white mt-0.5">
              {format(currentTime, 'HH:mm:ss')} <span className="text-xs font-normal text-indigo-200">น.</span>
            </p>
          </div>
        </div>

        {/* Action Button Area */}
        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col items-center">
          <div className="flex items-center gap-2 text-xs font-medium text-indigo-200/80 mb-4 bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <MapPin size={13} className="text-emerald-400" />
            <span>พิกัด GPS โรงเรียนบ้านลำดวน (รัศมี {ALLOWED_RADIUS} เมตร)</span>
          </div>

          {!todayAttendance ? (
            <div className="flex flex-col items-center gap-3 w-full sm:w-auto">
              <button
                onClick={handleCheckInWithGPS}
                disabled={isCheckingLocation}
                className="w-full sm:w-72 h-16 sm:h-20 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 disabled:opacity-50 text-slate-950 font-bold text-lg sm:text-xl shadow-lg shadow-emerald-500/30 transition-all active:scale-[0.98] flex items-center justify-center gap-3 cursor-pointer"
              >
                {isCheckingLocation ? <MapPin className="animate-bounce" size={26} /> : <LogIn size={26} />}
                <span>{isCheckingLocation ? 'กำลังตรวจสอบพิกัด GPS...' : 'ลงเวลาเข้าปฏิบัติงาน'}</span>
              </button>
            </div>
          ) : !todayAttendance.timestampOut ? (
            <div className="flex flex-col items-center gap-4 w-full sm:w-auto">
              <div className="bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 px-5 py-2.5 rounded-full font-semibold text-sm flex items-center gap-2">
                <CheckCircle2 size={18} className="text-emerald-400" />
                <span>ลงเวลาเข้าปฏิบัติงานแล้ว เมื่อ {format(new Date(todayAttendance.timestampIn!), 'HH:mm')} น.</span>
              </div>
              
              {(() => {
                const now = new Date();
                const [year, month, day] = todayAttendance.date.split('-');
                const cutoffTime = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 17, 0, 0);
                
                if (now > cutoffTime) {
                  return (
                    <div className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-8 py-5 rounded-2xl flex flex-col items-center gap-2 text-center mt-2">
                      <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                        <ShieldCheck size={24} />
                      </div>
                      <span className="font-bold text-lg">ลงเวลาปฏิบัติงานครบถ้วนแล้ว</span>
                      <span className="text-sm text-indigo-200">
                        เข้า: {format(new Date(todayAttendance.timestampIn!), 'HH:mm')} น. | ออก: 17:00 น.
                      </span>
                    </div>
                  );
                }

                return (
                  <button
                    onClick={() => setShowCheckoutConfirm(true)}
                    className="w-full sm:w-72 h-16 sm:h-20 rounded-2xl bg-rose-500 hover:bg-rose-400 active:bg-rose-600 disabled:opacity-50 text-white font-bold text-lg sm:text-xl shadow-lg shadow-rose-500/30 transition-all active:scale-[0.98] flex items-center justify-center gap-3 cursor-pointer"
                  >
                    <LogOut size={26} />
                    <span>ลงเวลาออกปฏิบัติงาน</span>
                  </button>
                );
              })()}
            </div>
          ) : (
            <div className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-8 py-5 rounded-2xl flex flex-col items-center gap-2 text-center">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <ShieldCheck size={24} />
              </div>
              <span className="font-bold text-lg">ลงเวลาปฏิบัติงานครบถ้วนแล้ว</span>
              <span className="text-sm text-indigo-200">
                เข้า: {format(new Date(todayAttendance.timestampIn!), 'HH:mm')} น. | ออก: {format(new Date(todayAttendance.timestampOut!), 'HH:mm')} น.
              </span>
            </div>
          )}

          {locationError && (
            <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-rose-300 bg-rose-950/60 border border-rose-800/80 px-4 py-2.5 rounded-xl animate-fade-in">
              <AlertTriangle size={15} className="text-rose-400 shrink-0" />
              <span>{locationError}</span>
            </div>
          )}
        </div>
      </div>

      {/* Grid: Attendance History & Leave Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Attendance History */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-xl shadow-slate-200/40 border border-white p-6 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Clock size={18} />
              </div>
              ประวัติการลงเวลา
            </h3>
            <Link 
              to="/report" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center gap-1.5 text-xs bg-indigo-50 hover:bg-indigo-100/80 text-indigo-700 px-3 py-2 rounded-xl transition-colors font-bold border border-indigo-100"
            >
              <Printer size={14} /> 
              <span>พิมพ์รายงาน</span>
            </Link>
          </div>
          
          <div className="space-y-2.5 flex-1">
            {myAttendances.length === 0 ? (
              <div className="text-slate-400 text-center py-10 text-xs bg-slate-50/60 rounded-2xl border border-dashed border-slate-200">
                ยังไม่มีประวัติการลงเวลา
              </div>
            ) : (
              myAttendances.slice(0, 5).map(record => (
                <div key={record.id} className="flex justify-between items-center p-3.5 rounded-2xl bg-slate-50/60 border border-slate-100 hover:border-slate-200 transition-colors">
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">
                      {format(new Date(record.date), 'd MMMM yyyy', { locale: th })}
                    </p>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      เข้า: {format(new Date(record.timestampIn!), 'HH:mm')} น.
                      {(() => {
                        if (record.timestampOut) return ` • ออก: ${format(new Date(record.timestampOut), 'HH:mm')} น.`;
                        
                        const now = new Date();
                        const [year, month, day] = record.date.split('-');
                        const cutoffTime = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 17, 0, 0);
                        
                        if (now > cutoffTime) return ` • ออก: 17:00 น.`;
                        return '';
                      })()}
                    </p>
                  </div>
                  <span className={clsx(
                    "px-3 py-1 rounded-full text-xs font-bold border",
                    record.status === 'on_time' ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                    record.status === 'late' ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-slate-100 text-slate-700 border-slate-200"
                  )}>
                    {getStatusText(record.status)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Leave Requests */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-xl shadow-slate-200/40 border border-white p-6 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Calendar size={18} />
              </div>
              คำขอลาหยุด
            </h3>
            <button 
              onClick={() => setShowLeaveForm(!showLeaveForm)}
              className="text-xs bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white px-3.5 py-2 rounded-xl font-bold transition-all shadow-sm shadow-orange-500/20"
            >
              {showLeaveForm ? 'ยกเลิก' : '+ สร้างคำขอลา'}
            </button>
          </div>

          {showLeaveForm ? (
            <form onSubmit={handleLeaveSubmit} className="space-y-4 bg-slate-50/80 p-5 rounded-2xl border border-slate-200/80 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">ประเภทการลา</label>
                  <select 
                    value={leaveForm.type} 
                    onChange={e => setLeaveForm({...leaveForm, type: e.target.value})}
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 bg-white text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 font-medium"
                  >
                    {LEAVE_TYPES.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">วันที่เริ่มต้น</label>
                  <input 
                    type="date" 
                    required 
                    value={leaveForm.start} 
                    onChange={e => setLeaveForm({...leaveForm, start: e.target.value})} 
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 bg-white text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 font-medium" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">วันที่สิ้นสุด</label>
                  <input 
                    type="date" 
                    required 
                    value={leaveForm.end} 
                    onChange={e => setLeaveForm({...leaveForm, end: e.target.value})} 
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 bg-white text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 font-medium" 
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">เหตุผลการลา</label>
                  <textarea 
                    required 
                    value={leaveForm.reason} 
                    onChange={e => setLeaveForm({...leaveForm, reason: e.target.value})} 
                    rows={2} 
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 bg-white text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 resize-none font-medium"
                    placeholder="ระบุเหตุผลการลา..."
                  />
                </div>
              </div>
              <button 
                type="submit" 
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl transition-colors text-sm shadow-md shadow-orange-500/20"
              >
                ส่งคำขอเสนอผู้บริหาร
              </button>
            </form>
          ) : (
            <div className="space-y-3 flex-1">
              {myLeaves.length === 0 ? (
                <div className="text-slate-400 text-center py-10 text-xs bg-slate-50/60 rounded-2xl border border-dashed border-slate-200">
                  ไม่พบประวัติการขอลา
                </div>
              ) : (
                myLeaves.map(leave => {
                  const statusInfo = getLeaveStatusBadge(leave.status);
                  const durationDays = differenceInDays(new Date(leave.endDate), new Date(leave.startDate)) + 1;
                  return (
                    <div key={leave.id} className="p-4 rounded-2xl bg-slate-50/60 border border-slate-100 space-y-2">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <FileText size={16} className="text-indigo-600" />
                          <span className="font-bold text-slate-900 text-sm">{getLeaveTypeText(leave.leaveType)} ({durationDays} วัน)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusInfo.style}`}>
                            {statusInfo.text}
                          </span>
                          <button 
                            onClick={async () => {
                              if (window.confirm('คุณต้องการยกเลิกคำขอลาใช่หรือไม่?')) {
                                await deleteLeaveRequest(leave.id);
                              }
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                            title="ยกเลิกการลา"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs font-medium text-slate-600">
                        {format(new Date(leave.startDate), 'd MMM yyyy', { locale: th })} - {format(new Date(leave.endDate), 'd MMM yyyy', { locale: th })}
                      </p>
                      <p className="text-xs text-slate-600 bg-white p-2.5 rounded-xl border border-slate-200/60 italic">
                        เหตุผล: "{leave.reason}"
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      {/* Checkout Confirmation Modal */}
      {showCheckoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl animate-scale-in">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mb-4">
                <LogOut size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">ยืนยันการลงเวลาออก?</h3>
              <p className="text-slate-600 mb-6 font-medium leading-relaxed">
                ท่านกำลังลงเวลาออกในเวลา <span className="font-bold text-rose-600">{format(currentTime, 'HH:mm')} น.</span><br />
                ยืนยันที่จะลงเวลาออกหรือไม่?
              </p>
              <div className="flex gap-3 w-full">
                <button
                  onClick={() => setShowCheckoutConfirm(false)}
                  className="flex-1 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={() => {
                    setShowCheckoutConfirm(false);
                    handleCheckOutWithoutGPS();
                  }}
                  className="flex-1 py-3 rounded-xl font-bold text-white bg-rose-500 hover:bg-rose-600 transition-colors shadow-lg shadow-rose-500/20"
                >
                  ยืนยันลงเวลา
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

