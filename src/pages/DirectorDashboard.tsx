import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { format, differenceInDays } from 'date-fns';
import { Users, UserCheck, UserX, Clock, FileText, Check, X, Printer, Calendar } from 'lucide-react';
import { clsx } from 'clsx';
import { th } from 'date-fns/locale';
import { Link } from 'react-router';

import { getCurrentLocation, getDistance, SCHOOL_LOCATION, ALLOWED_RADIUS } from '../utils/location';
import { useState, useEffect } from 'react';
import { MapPin, Sparkles, AlertTriangle, Trash2 } from 'lucide-react';
import { getLeaveTypeLabel, LEAVE_TYPES } from '../utils/leaveTypes';


export const DirectorDashboard: React.FC = () => {
  const { user } = useAuth();
  if (!user || user.role !== 'director') return null;
  const { attendances, leaveRequests, staffMembers, updateLeaveRequestStatus, submitLeaveRequest, deleteLeaveRequest, checkIn, checkOut } = useData();

  const [leaveForm, setLeaveForm] = useState({ type: 'sick', start: '', end: '', reason: '' });
  const [showLeaveForm, setShowLeaveForm] = useState(false);

  const handleLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await submitLeaveRequest({
        uid: user!.uid,
        leaveType: leaveForm.type as any,
        startDate: leaveForm.start,
        endDate: leaveForm.end,
        reason: leaveForm.reason
      });
      setLeaveForm({ type: 'sick', start: '', end: '', reason: '' });
      setShowLeaveForm(false);
      alert('ส่งคำขอลาเรียบร้อยแล้ว');
    } catch (error) {
      console.error(error);
      alert('เกิดข้อผิดพลาดในการส่งคำขอลา');
    }
  };

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const dayOfWeek = new Date().getDay();

  const expectedStaffMembers = staffMembers.filter(s => {
    const wd = s.workDays || [1, 2, 3, 4, 5];
    const hasAttendance = attendances.some(a => a.date === todayStr && a.uid === s.uid);
    const hasLeave = leaveRequests.some(r => r.uid === s.uid && r.status === 'approved' && todayStr >= r.startDate && todayStr <= r.endDate);
    return wd.includes(dayOfWeek) || hasAttendance || hasLeave;
  });

  const todayAttendances = attendances.filter(a => a.date === todayStr && expectedStaffMembers.some(s => s.uid === a.uid));
  
  const presentCount = todayAttendances.filter(a => a.status === 'on_time' || a.status === 'late').length;
  const lateCount = todayAttendances.filter(a => a.status === 'late').length;
  
  const onLeaveStaff = leaveRequests.filter(r => {
    if (r.status !== 'approved') return false;
    return todayStr >= r.startDate && todayStr <= r.endDate && expectedStaffMembers.some(s => s.uid === r.uid);
  });
  
  const absentCount = Math.max(0, expectedStaffMembers.length - presentCount - onLeaveStaff.length);

  const pendingLeaves = leaveRequests.filter(r => r.status === 'pending').sort((a, b) => b.createdAt - a.createdAt);

  
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isCheckingLocation, setIsCheckingLocation] = useState(false);
  const [showCheckoutConfirm, setShowCheckoutConfirm] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const todayAttendance = attendances.find(a => a.uid === user.uid && a.date === todayStr);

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
      {/* Header Info */}
      <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-indigo-800 rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-indigo-200/50 border border-white/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none mix-blend-overlay" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-indigo-400/20 rounded-full blur-3xl pointer-events-none mix-blend-overlay" />
        
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold text-white mb-2 border border-white/20 backdrop-blur-md">
            <Calendar size={13} />
            <span>{format(new Date(), 'EEEEที่ d MMMM yyyy', { locale: th })}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white drop-shadow-sm">
            ระบบกำกับติดตามและอนุมัติการลงเวลา
          </h1>
          <p className="text-xs sm:text-sm text-indigo-50 mt-1.5 font-medium">
            ยินดีต้อนรับ, {user.firstName} {user.lastName} ({user.position || "ผู้อำนวยการโรงเรียน"})
          </p>
        </div>

        <Link 
          to="/report" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="relative z-10 flex items-center gap-2 text-xs bg-white text-indigo-700 hover:bg-slate-50 px-4 py-3 rounded-2xl font-bold transition-all shadow-md active:scale-95"
        >
          <Printer size={16} /> 
          <span>พิมพ์บัญชีลงเวลาปฏิบัติราชการ</span>
        </Link>
      </div>

      
      {/* Check In / Out Section for Director */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">ลงเวลาปฏิบัติราชการ</h2>
            <p className="text-sm text-slate-500 font-medium mt-1">กรุณากดลงเวลาเมื่ออยู่ในบริเวณโรงเรียน</p>
          </div>
          <div className="bg-slate-50 px-4 py-2 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="text-2xl font-extrabold text-indigo-900 tracking-tight text-center">
              {format(currentTime, 'HH:mm:ss')}
            </div>
          </div>
        </div>

        {locationError && (
          <div className="mb-6 bg-rose-50/80 border border-rose-200 p-4 rounded-2xl flex items-start gap-3 animate-fade-in">
            <AlertTriangle className="text-rose-500 shrink-0 mt-0.5" size={18} />
            <div>
              <p className="text-sm font-bold text-rose-800">ไม่สามารถลงเวลาได้</p>
              <p className="text-xs text-rose-600 mt-1">{locationError}</p>
            </div>
          </div>
        )}

        <div className={clsx("grid grid-cols-1 gap-4", todayAttendance?.timestampIn ? "md:grid-cols-2" : "")}>
          {/* Check In Button */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-3xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-300"></div>
            <button 
              onClick={handleCheckInWithGPS}
              disabled={isCheckingLocation || !!todayAttendance?.timestampIn}
              className={clsx(
                "relative w-full h-full flex flex-col items-center justify-center gap-3 py-8 rounded-3xl border-2 transition-all duration-300 shadow-sm",
                todayAttendance?.timestampIn 
                  ? "bg-slate-50 border-slate-200 opacity-70 cursor-not-allowed" 
                  : "bg-white border-emerald-100 hover:border-emerald-400 hover:bg-emerald-50/50 hover:shadow-md hover:-translate-y-1 active:translate-y-0"
              )}
            >
              {todayAttendance?.timestampIn ? (
                <>
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <Check size={28} strokeWidth={2.5} />
                  </div>
                  <div className="text-center">
                    <span className="block font-bold text-slate-800 text-lg">ลงเวลามาแล้ว</span>
                    <span className="block text-sm text-slate-500 mt-1 font-medium">{format(new Date(todayAttendance.timestampIn), 'HH:mm')} น.</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-xs border border-emerald-100">
                    <Clock size={28} strokeWidth={2.5} />
                  </div>
                  <div className="text-center">
                    <span className="block font-bold text-slate-800 text-lg group-hover:text-emerald-700 transition-colors">ลงเวลามา (Check-in)</span>
                    <span className="flex items-center justify-center gap-1.5 text-xs text-slate-500 mt-1.5 font-medium">
                      {isCheckingLocation ? (
                        <span className="flex items-center gap-1 text-emerald-600"><Sparkles size={12} className="animate-pulse" /> กำลังตรวจสอบตำแหน่ง...</span>
                      ) : (
                        <><MapPin size={12} /> ต้องอยู่ในรัศมีโรงเรียน</>
                      )}
                    </span>
                  </div>
                </>
              )}
            </button>
          </div>

          {/* Check Out Button */}
          {todayAttendance?.timestampIn && (
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-amber-500 rounded-3xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-300"></div>
            <button 
              onClick={() => setShowCheckoutConfirm(true)}
              disabled={!todayAttendance?.timestampIn || !!todayAttendance?.timestampOut}
              className={clsx(
                "relative w-full h-full flex flex-col items-center justify-center gap-3 py-8 rounded-3xl border-2 transition-all duration-300 shadow-sm",
                !todayAttendance?.timestampIn || todayAttendance?.timestampOut
                  ? "bg-slate-50 border-slate-200 opacity-70 cursor-not-allowed" 
                  : "bg-white border-amber-100 hover:border-amber-400 hover:bg-amber-50/50 hover:shadow-md hover:-translate-y-1 active:translate-y-0"
              )}
            >
              {(() => {
                let isPastCutoff = false;
                if (todayAttendance?.timestampIn && !todayAttendance?.timestampOut) {
                  const now = new Date();
                  const [year, month, day] = todayAttendance.date.split('-');
                  const cutoffTime = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 17, 0, 0);
                  if (now > cutoffTime) isPastCutoff = true;
                }

                if (todayAttendance?.timestampOut || isPastCutoff) {
                  return (
                    <>
                      <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                        <Check size={28} strokeWidth={2.5} />
                      </div>
                      <div className="text-center">
                        <span className="block font-bold text-slate-800 text-lg">ลงเวลากลับแล้ว</span>
                        <span className="block text-sm text-slate-500 mt-1 font-medium">
                          {todayAttendance?.timestampOut ? format(new Date(todayAttendance.timestampOut), 'HH:mm') : '17:00'} น.
                        </span>
                      </div>
                    </>
                  );
                }

                return (
                  <>
                    <div className="w-14 h-14 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-xs border border-amber-100">
                      <Clock size={28} strokeWidth={2.5} />
                    </div>
                    <div className="text-center">
                      <span className="block font-bold text-slate-800 text-lg group-hover:text-amber-700 transition-colors">ลงเวลากลับ (Check-out)</span>
                    </div>
                  </>
                );
              })()}
            </button>
          </div>
          )}
        </div>
      </div>

      {/* Leave Requests for Director */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs mt-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Calendar size={22} className="text-indigo-600" />
            คำขอลาหยุด (สำหรับผู้บริหาร)
          </h3>
          <button 
            onClick={() => setShowLeaveForm(!showLeaveForm)}
            className="text-xs bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white px-3.5 py-2 rounded-xl font-bold transition-all shadow-sm shadow-orange-500/20"
          >
            {showLeaveForm ? 'ยกเลิก' : '+ สร้างคำขอลา'}
          </button>
        </div>

        {showLeaveForm ? (
          <form onSubmit={handleLeaveSubmit} className="space-y-4 bg-slate-50/80 p-5 rounded-2xl border border-slate-200/80 animate-fade-in mb-6">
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
              บันทึกคำขอลา
            </button>
          </form>
        ) : null}
        
        <div className="space-y-3">
          {leaveRequests.filter(r => r.uid === user.uid).sort((a, b) => b.createdAt - a.createdAt).length === 0 && !showLeaveForm ? (
            <div className="text-slate-400 text-center py-6 text-xs bg-slate-50/60 rounded-2xl border border-dashed border-slate-200">
              ไม่พบประวัติการขอลา
            </div>
          ) : (
            leaveRequests.filter(r => r.uid === user.uid).sort((a, b) => b.createdAt - a.createdAt).slice(0, 5).map(leave => {
              const durationDays = differenceInDays(new Date(leave.endDate), new Date(leave.startDate)) + 1;
              return (
              <div key={leave.id} className="flex justify-between items-center p-4 rounded-2xl bg-white border border-slate-100 hover:border-slate-200 hover:shadow-md transition-all shadow-sm">
                <div>
                  <p className="font-bold text-slate-800 text-sm">{getLeaveTypeLabel(leave.leaveType)} ({durationDays} วัน)</p>
                  <p className="text-xs text-slate-500 font-medium mt-1">
                    {format(new Date(leave.startDate), 'd MMM yy', { locale: th })} - {format(new Date(leave.endDate), 'd MMM yy', { locale: th })}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 italic">เหตุผล: {leave.reason}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={clsx(
                    "px-3 py-1.5 rounded-full text-xs font-bold border",
                    leave.status === 'approved' ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                    leave.status === 'rejected' ? "bg-rose-50 text-rose-700 border-rose-200" :
                    "bg-amber-50 text-amber-700 border-amber-200"
                  )}>
                    {leave.status === 'approved' ? 'อนุมัติแล้ว' : leave.status === 'rejected' ? 'ปฏิเสธ' : 'รออนุมัติ'}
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
              );
            })
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-100">
            <Users size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">บุคลากรทั้งหมด (วันนี้)</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{expectedStaffMembers.length} <span className="text-xs font-normal text-slate-500">คน</span></p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
            <UserCheck size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">มาปฏิบัติงาน</p>
            <p className="text-2xl font-extrabold text-emerald-600 mt-0.5">{presentCount} <span className="text-xs font-normal text-slate-500">คน</span></p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-100">
            <Clock size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">มาสาย</p>
            <p className="text-2xl font-extrabold text-amber-600 mt-0.5">{lateCount} <span className="text-xs font-normal text-slate-500">คน</span></p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-100">
            <UserX size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">ขาด / ลา</p>
            <p className="text-2xl font-extrabold text-rose-600 mt-0.5">{Math.max(0, absentCount + onLeaveStaff.length)} <span className="text-xs font-normal text-slate-500">คน</span></p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Pending Approvals */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <FileText size={18} />
                </div>
                รายการรอพิจารณาอนุมัติ
              </h3>
              {pendingLeaves.length > 0 && (
                <span className="bg-rose-100 text-rose-700 text-xs font-bold px-2.5 py-1 rounded-full border border-rose-200">
                  {pendingLeaves.length} คำขอ
                </span>
              )}
            </div>

            <div className="space-y-4">
              {pendingLeaves.length === 0 ? (
                <div className="text-slate-400 text-center py-12 text-xs bg-slate-50/60 rounded-2xl border border-dashed border-slate-200">
                  ไม่มีคำขอลาที่รออนุมัติ
                </div>
              ) : (
                pendingLeaves.map(leave => {
                  const applicant = staffMembers.find(u => u.uid === leave.uid);
                  return (
                    <div key={leave.id} className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-slate-900 text-sm">
                            {applicant ? `${applicant.firstName} ${applicant.lastName}` : 'ไม่ทราบชื่อ'}
                          </p>
                          <p className="text-xs font-medium text-slate-500 mt-0.5">
                            {applicant?.position}
                          </p>
                        </div>
                        <span className="px-2 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg text-xs font-bold">
                          {getLeaveTypeLabel(leave.leaveType)}
                        </span>
                      </div>

                      <div className="text-xs text-slate-600 bg-white p-3 rounded-xl border border-slate-200/60">
                        <p className="font-semibold text-slate-700 mb-1">
                          ระยะเวลา: {format(new Date(leave.startDate), 'd MMM yyyy', { locale: th })} - {format(new Date(leave.endDate), 'd MMM yyyy', { locale: th })}
                        </p>
                        <p className="italic text-slate-600">"{leave.reason}"</p>
                      </div>

                      {applicant?.signatureUrl && (
                        <div className="flex justify-end pt-1">
                          <div className="text-center bg-white px-3 py-1.5 rounded-xl border border-slate-200/60">
                            <img src={applicant.signatureUrl} alt="ลายเซ็น" className="h-8 object-contain mx-auto" referrerPolicy="no-referrer" />
                            <p className="text-[9px] text-slate-400 mt-0.5">(ลายมือชื่อผู้ขอลา)</p>
                          </div>
                        </div>
                      )}

                      <div className="flex gap-2 pt-1">
                        <button 
                          onClick={() => updateLeaveRequestStatus(leave.id, 'approved')}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs active:scale-[0.98]"
                        >
                          <Check size={16} /> อนุมัติ
                        </button>
                        <button 
                          onClick={() => updateLeaveRequestStatus(leave.id, 'rejected')}
                          className="flex-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all active:scale-[0.98]"
                        >
                          <X size={16} /> ไม่อนุมัติ
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Today's Roster */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 overflow-hidden flex flex-col h-full">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Users size={18} />
                </div>
                สถานะการลงเวลาของบุคลากรประจำวัน
              </h3>
            </div>

            <div className="overflow-x-auto pb-2">
              <table className="w-full text-left border-collapse min-w-[500px]">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <th className="pb-3 px-3">ชื่อ-นามสกุล</th>
                    <th className="pb-3 px-3">ตำแหน่ง</th>
                    <th className="pb-3 px-3">สถานะ</th>
                    <th className="pb-3 px-3">เวลาเข้า</th>
                    <th className="pb-3 px-3">เวลาออก</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {expectedStaffMembers.map(staff => {
                    const attendance = todayAttendances.find(a => a.uid === staff.uid);
                    const leaveData = onLeaveStaff.find(l => l.uid === staff.uid);
                    
                    let statusLabel = 'ขาด';
                    let statusStyle = 'bg-slate-100 text-slate-600 border-slate-200';
                    
                    if (leaveData) {
                      statusLabel = getLeaveTypeLabel(leaveData.leaveType);
                      statusStyle = 'bg-sky-50 text-sky-700 border-sky-200';
                    } else if (attendance) {
                      if (attendance.status === 'on_time') {
                        statusLabel = 'ตรงเวลา';
                        statusStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                      } else if (attendance.status === 'late') {
                        statusLabel = 'มาสาย';
                        statusStyle = 'bg-amber-50 text-amber-700 border-amber-200';
                      }
                    }

                    let outTimeDisplay = '-';
                    if (attendance?.timestampOut) {
                      outTimeDisplay = `${format(new Date(attendance.timestampOut), 'HH:mm')} น.`;
                    } else if (attendance?.timestampIn) {
                      const now = new Date();
                      const cutoffTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 17, 0, 0);
                      if (now > cutoffTime) {
                        outTimeDisplay = '17:00 น.';
                      }
                    }

                    return (
                      <tr key={staff.uid} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0">
                              <img src={staff.avatar || (staff.role === "director" ? "https://cdn-icons-png.flaticon.com/512/4140/4140037.png" : "https://cdn-icons-png.flaticon.com/512/4140/4140048.png")} alt={staff.firstName} className="w-full h-full object-cover p-0.5" referrerPolicy="no-referrer" />
                            </div>
                            <span className="font-semibold text-slate-900 text-sm">{staff.firstName} {staff.lastName}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-xs font-medium text-slate-500 whitespace-nowrap">
                          {staff.position}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className={clsx("px-2.5 py-1 rounded-full text-xs font-bold border inline-block", statusStyle)}>
                            {statusLabel}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-xs font-semibold text-slate-700 whitespace-nowrap">
                          {attendance?.timestampIn ? `${format(new Date(attendance.timestampIn), 'HH:mm')} น.` : '-'}
                        </td>
                        <td className="py-3 px-3 text-xs font-semibold text-slate-700 whitespace-nowrap">
                          {outTimeDisplay}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Confirmation Modal */}
      {showCheckoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl animate-scale-in">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center mb-4">
                <Clock size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">ยืนยันการลงเวลาออก?</h3>
              <p className="text-slate-600 mb-6 font-medium leading-relaxed">
                ท่านกำลังลงเวลาออกในเวลา <span className="font-bold text-amber-600">{format(currentTime, 'HH:mm')} น.</span><br />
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
                  className="flex-1 py-3 rounded-xl font-bold text-white bg-amber-500 hover:bg-amber-600 transition-colors shadow-lg shadow-amber-500/20"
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

