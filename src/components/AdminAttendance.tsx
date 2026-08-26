import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { format, parseISO } from 'date-fns';
import { Search, Clock, Save, Trash2, XCircle } from 'lucide-react';
import { AttendanceStatus, Attendance, LeaveType } from '../types';
import { getLeaveTypeLabel, LEAVE_TYPES } from '../utils/leaveTypes';

export const AdminAttendance: React.FC = () => {
  const { users } = useAuth();
  const { attendances, leaveRequests, updateAttendance, deleteAttendance, fetchDataByMonth, submitLeaveRequest, deleteLeaveRequest } = useData();

  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [searchTerm, setSearchTerm] = useState('');
  
  const [historicalAttendances, setHistoricalAttendances] = useState<Attendance[]>([]);
  const [historicalLeaves, setHistoricalLeaves] = useState<any[]>([]);
  const [isFetchingHistory, setIsFetchingHistory] = useState(false);

  useEffect(() => {
    const currentMonthStr = format(new Date(), 'yyyy-MM');
    const selectedMonthStr = selectedDate.substring(0, 7);
    
    if (selectedMonthStr !== currentMonthStr) {
      setIsFetchingHistory(true);
      fetchDataByMonth(selectedMonthStr).then(data => {
        setHistoricalAttendances(data.attendances);
        setHistoricalLeaves(data.leaveRequests || []);
        setIsFetchingHistory(false);
      });
    } else {
      setHistoricalAttendances([]);
      setHistoricalLeaves([]);
    }
  }, [selectedDate]);

  const displayAttendances = historicalAttendances.length > 0 || selectedDate.substring(0, 7) !== format(new Date(), 'yyyy-MM') 
    ? historicalAttendances 
    : attendances;

  const displayLeaves = historicalLeaves.length > 0 || selectedDate.substring(0, 7) !== format(new Date(), 'yyyy-MM')
    ? historicalLeaves
    : leaveRequests;

  const allStaff = users.filter(u => u.role !== 'admin');
  
  const [editingUid, setEditingUid] = useState<string | null>(null);
  const [confirmDeleteUid, setConfirmDeleteUid] = useState<string | null>(null);
  const [editTime, setEditTime] = useState<string>('');
  const [editOutTime, setEditOutTime] = useState<string>('');
  const [editStatus, setEditStatus] = useState<string>('on_time');

  const handleEditClick = (uid: string, currentAttendance?: any) => {
    setEditingUid(uid);
    const currentLeave = displayLeaves.find(l => l.uid === uid && l.status === 'approved' && selectedDate >= l.startDate && selectedDate <= l.endDate);

    if (currentLeave) {
      setEditTime('');
      setEditOutTime('');
      setEditStatus(`leave_${currentLeave.leaveType}`);
    } else if (currentAttendance) {
      setEditTime(format(currentAttendance.timestampIn, 'HH:mm'));
      
      let initialOutTime = '';
      if (currentAttendance.timestampOut) {
        initialOutTime = format(currentAttendance.timestampOut, 'HH:mm');
      } else {
        const now = new Date();
        const [year, month, day] = selectedDate.split('-');
        const cutoffTime = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 17, 0, 0);
        if (now > cutoffTime) {
          initialOutTime = '17:00';
        }
      }
      setEditOutTime(initialOutTime);
      setEditStatus(currentAttendance.status);
    } else {
      setEditTime('08:00');
      setEditOutTime('');
      setEditStatus('on_time');
    }
  };
  
  const handleSave = async (uid: string) => {
    if (editStatus.startsWith('leave_')) {
      const leaveType = editStatus.replace('leave_', '') as LeaveType;
      
      // Delete any existing attendance
      await deleteAttendance(uid, selectedDate);
      
      // Create or update a 1-day leave request
      const existingLeave = displayLeaves.find(l => l.uid === uid && l.startDate === selectedDate && l.endDate === selectedDate);
      
      if (!existingLeave) {
        await submitLeaveRequest({
          uid,
          leaveType,
          startDate: selectedDate,
          endDate: selectedDate,
          reason: 'เพิ่มโดยแอดมิน (แก้ไขผ่านแผงควบคุม)',
          status: 'approved'
        });
      } else if (existingLeave.leaveType !== leaveType || existingLeave.status !== 'approved') {
        await deleteLeaveRequest(existingLeave.id);
        await submitLeaveRequest({
          uid,
          leaveType,
          startDate: selectedDate,
          endDate: selectedDate,
          reason: existingLeave.reason || 'เพิ่มโดยแอดมิน (แก้ไขผ่านแผงควบคุม)',
          status: 'approved'
        });
      }
      setEditingUid(null);
      return;
    }

    // Otherwise they selected on_time or late
    const existingLeave = displayLeaves.find(l => l.uid === uid && l.startDate === selectedDate && l.endDate === selectedDate);
    if (existingLeave) {
      await deleteLeaveRequest(existingLeave.id);
    }

    let inDateObjTime: number | null = null;
    if (editTime) {
      const dateObj = parseISO(selectedDate);
      const [hours, minutes] = editTime.split(':').map(Number);
      dateObj.setHours(hours, minutes, 0, 0);
      inDateObjTime = dateObj.getTime();
    }
    
    let outDateObjTime: number | null = null;
    if (editOutTime) {
      const outDateObj = parseISO(selectedDate);
      const [outHours, outMinutes] = editOutTime.split(':').map(Number);
      outDateObj.setHours(outHours, outMinutes, 0, 0);
      outDateObjTime = outDateObj.getTime();
    }
    
    if (inDateObjTime === null && outDateObjTime === null) {
      // If both times are cleared, delete the attendance record
      await deleteAttendance(uid, selectedDate);
    } else {
      await updateAttendance(uid, selectedDate, inDateObjTime, outDateObjTime, editStatus as AttendanceStatus);
    }
    setEditingUid(null);
  };
  
  const handleDelete = async (uid: string) => {
    await deleteAttendance(uid, selectedDate);
    setConfirmDeleteUid(null);
    setEditingUid(null);
  };
  
  const filteredStaff = allStaff.filter(s => {
    // Check search term
    const matchSearch = s.firstName.includes(searchTerm) || 
      s.lastName.includes(searchTerm) ||
      (s.employeeId && s.employeeId.includes(searchTerm));
    
    if (!matchSearch) return false;

    // Check work days
    const dateObj = new Date(selectedDate);
    const dayOfWeek = dateObj.getDay();
    const wd = s.workDays || [1, 2, 3, 4, 5];
    
    const hasAttendance = displayAttendances.some(a => a.uid === s.uid && a.date === selectedDate);
    const hasLeave = displayLeaves.some(l => 
      l.uid === s.uid && 
      l.status === 'approved' && 
      selectedDate >= l.startDate && 
      selectedDate <= l.endDate
    );

    return wd.includes(dayOfWeek) || hasAttendance || hasLeave;
  }).sort((a, b) => (a.employeeId || '').localeCompare(b.employeeId || '', undefined, { numeric: true }));

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-800">แก้ไขเวลาการทำงานย้อนหลัง</h2>
        <div className="flex gap-4">
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
          />
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="ค้นหาชื่อ..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200 text-sm text-gray-500 uppercase tracking-wider">
              <th className="pb-3 px-4">รหัส</th>
              <th className="pb-3 px-4">ชื่อ-สกุล</th>
              <th className="pb-3 px-4">เวลาลงชื่อเข้า</th>
              <th className="pb-3 px-4">เวลาลงชื่อออก</th>
              <th className="pb-3 px-4">สถานะ</th>
              <th className="pb-3 px-4 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredStaff.map(u => {
              const attendance = displayAttendances.find(a => a.uid === u.uid && a.date === selectedDate);
              const isEditing = editingUid === u.uid;
              
              return (
                <tr key={u.uid} className="hover:bg-gray-50/50 transition-colors">
                  <td className="py-3 px-4 text-sm text-gray-600">{u.employeeId}</td>
                  <td className="py-3 px-4 text-sm font-medium text-gray-900">
                    {u.firstName} {u.lastName}
                  </td>
                  
                  {isEditing ? (
                    <>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <input 
                            type="time" 
                            value={editTime}
                            onChange={e => setEditTime(e.target.value)}
                            className="border border-gray-300 rounded-lg px-2 py-1 text-sm outline-none focus:border-indigo-500"
                          />
                          {editTime && (
                            <button onClick={() => setEditTime('')} className="text-gray-400 hover:text-rose-500 transition-colors" title="ลบเวลาเข้า">
                              <XCircle size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <input 
                            type="time" 
                            value={editOutTime}
                            onChange={e => setEditOutTime(e.target.value)}
                            className="border border-gray-300 rounded-lg px-2 py-1 text-sm outline-none focus:border-indigo-500"
                          />
                          {editOutTime && (
                            <button onClick={() => setEditOutTime('')} className="text-gray-400 hover:text-rose-500 transition-colors" title="ลบเวลาออก">
                              <XCircle size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <select 
                          value={editStatus}
                          onChange={e => setEditStatus(e.target.value)}
                          className="border border-gray-300 rounded-lg px-2 py-1 text-sm outline-none focus:border-indigo-500"
                        >
                          <option value="on_time">มาปกติ</option>
                          <option value="late">มาสาย</option>
                          <optgroup label="การลา">
                            {LEAVE_TYPES.map(type => (
                              <option key={type.value} value={`leave_${type.value}`}>{type.label}</option>
                            ))}
                          </optgroup>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right flex justify-end gap-2">
                        <button onClick={() => setEditingUid(null)} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm">
                          ยกเลิก
                        </button>
                        <button onClick={() => handleSave(u.uid)} className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-sm flex items-center gap-1">
                          <Save size={14} /> บันทึก
                        </button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="py-3 px-4 text-sm">
                        {attendance ? format(attendance.timestampIn, 'HH:mm') : '-'}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {(() => {
                          if (attendance?.timestampOut) {
                            return format(attendance.timestampOut, 'HH:mm');
                          }
                          if (attendance) {
                            const now = new Date();
                            const [year, month, day] = selectedDate.split('-');
                            const cutoffTime = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 17, 0, 0);
                            if (now > cutoffTime) {
                              return '17:00';
                            }
                          }
                          return '-';
                        })()}
                      </td>
                      <td className="py-3 px-4">
                        {(() => {
                          const leaveData = displayLeaves.find(l => 
                            l.uid === u.uid && 
                            l.status === 'approved' && 
                            selectedDate >= l.startDate && 
                            selectedDate <= l.endDate
                          );

                          if (leaveData) {
                            return (
                              <span className="px-2 py-1 text-xs rounded-lg font-medium bg-sky-100 text-sky-700 border border-sky-200">
                                {getLeaveTypeLabel(leaveData.leaveType)}
                              </span>
                            );
                          } else if (attendance) {
                            return (
                              <span className={`px-2 py-1 text-xs rounded-lg font-medium ${attendance.status === 'late' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                {attendance.status === 'late' ? 'มาสาย' : 'มาปกติ'}
                              </span>
                            );
                          } else {
                            return (
                              <span className="px-2 py-1 text-xs rounded-lg font-medium bg-gray-100 text-gray-600">
                                ขาด/ยังไม่ลงเวลา
                              </span>
                            );
                          }
                        })()}
                      </td>
                      <td className="py-3 px-4 text-right flex justify-end gap-2">
                        <button onClick={() => handleEditClick(u.uid, attendance)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="แก้ไขเวลา">
                          <Clock size={16} />
                        </button>
                        {attendance && (
                          confirmDeleteUid === u.uid ? (
                            <div className="flex items-center gap-1">
                              <button onClick={() => handleDelete(u.uid)} className="px-2 py-1 text-xs bg-rose-600 text-white rounded-lg hover:bg-rose-700 font-medium">
                                ยืนยันลบ
                              </button>
                              <button onClick={() => setConfirmDeleteUid(null)} className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium">
                                ยกเลิก
                              </button>
                            </div>
                          ) : (
                            <button onClick={() => setConfirmDeleteUid(u.uid)} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" title="ลบข้อมูล">
                              <Trash2 size={16} />
                            </button>
                          )
                        )}
                      </td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
