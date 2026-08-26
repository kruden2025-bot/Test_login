import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { format, eachDayOfInterval, parseISO } from 'date-fns';
import { th } from 'date-fns/locale';
import { Navigate } from 'react-router';
import { SignatureImage } from '../components/SignatureImage';
import { User, ReportStats, Attendance, LeaveRequest } from '../types';
import { getLeaveTypeLabel } from '../utils/leaveTypes';

export const Report: React.FC = () => {
  const { user, users } = useAuth();
  const { attendances, leaveRequests, reportStats, updateReportStat, fetchDataByMonth } = useData();

  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const [historicalAttendances, setHistoricalAttendances] = useState<Attendance[]>([]);
  const [historicalLeaves, setHistoricalLeaves] = useState<LeaveRequest[]>([]);
  const [isFetchingHistory, setIsFetchingHistory] = useState(false);

  useEffect(() => {
    const fetchHistory = async () => {
      const currentMonthStr = format(new Date(), 'yyyy-MM');
      const startMonthStr = startDate.substring(0, 7);
      const endMonthStr = endDate.substring(0, 7);
      
      if (startMonthStr !== currentMonthStr || endMonthStr !== currentMonthStr) {
        setIsFetchingHistory(true);
        const monthsToFetch = Array.from(new Set([startMonthStr, endMonthStr])).filter(m => m !== currentMonthStr);
        
        let allAtt: Attendance[] = [];
        let allLeaves: LeaveRequest[] = [];
        
        for (const month of monthsToFetch) {
          const data = await fetchDataByMonth(month);
          allAtt = [...allAtt, ...data.attendances];
          allLeaves = [...allLeaves, ...data.leaveRequests];
        }
        
        setHistoricalAttendances(allAtt);
        setHistoricalLeaves(allLeaves);
        setIsFetchingHistory(false);
      } else {
        setHistoricalAttendances([]);
        setHistoricalLeaves([]);
      }
    };
    
    fetchHistory();
  }, [startDate, endDate]);

  const displayAttendances = [...attendances, ...historicalAttendances];
  const displayLeaves = [...leaveRequests, ...historicalLeaves];

  if (!user) return <Navigate to="/" replace />;

  const allMembers = users.filter(u => u.role !== 'admin').sort((a, b) => (a.employeeId || '').localeCompare(b.employeeId || '', undefined, { numeric: true }));
  
  const directors = allMembers.filter(u => u.role === 'director');
  const staffMembers = allMembers.filter(u => u.role === 'staff');
    
  let days: Date[] = [];
  try {
    const start = parseISO(startDate);
    const end = parseISO(endDate);
    if (start <= end) {
      days = eachDayOfInterval({ start, end });
    } else {
      days = [start];
    }
  } catch (e) {
    days = [new Date()];
  }

  const handleStatChange = (dateStr: string, field: keyof ReportStats, value: number) => {
    updateReportStat(dateStr, field, value);
  };

  const renderDailyReport = (dateObj: Date, index: number) => {
    const dateStr = format(dateObj, 'yyyy-MM-dd');
    const dayOfWeek = dateObj.getDay();
    const todayAttendances = displayAttendances.filter(a => a.date === dateStr);

    const onLeaveUsers = displayLeaves.filter(r => {
      if (r.status !== 'approved') return false;
      return dateStr >= r.startDate && dateStr <= r.endDate;
    });

    const expectedDirectors = directors.filter(u => {
      const wd = u.workDays || [1, 2, 3, 4, 5];
      const hasAttendance = todayAttendances.some(a => a.uid === u.uid);
      const hasLeave = onLeaveUsers.some(l => l.uid === u.uid);
      return wd.includes(dayOfWeek) || hasAttendance || hasLeave;
    });

    const expectedStaffMembers = staffMembers.filter(u => {
      const wd = u.workDays || [1, 2, 3, 4, 5];
      const hasAttendance = todayAttendances.some(a => a.uid === u.uid);
      const hasLeave = onLeaveUsers.some(l => l.uid === u.uid);
      return wd.includes(dayOfWeek) || hasAttendance || hasLeave;
    });

    const expectedAllMembers = [...expectedDirectors, ...expectedStaffMembers];

    const presentCount = todayAttendances.filter(a => (a.status === 'on_time' || a.status === 'late') && expectedAllMembers.some(eu => eu.uid === a.uid)).length;
    const lateCount = todayAttendances.filter(a => a.status === 'late' && expectedAllMembers.some(eu => eu.uid === a.uid)).length;
    
    const officialTripCount = onLeaveUsers.filter(l => l.leaveType === 'official' && expectedAllMembers.some(eu => eu.uid === l.uid)).length;
    const otherLeaveCount = onLeaveUsers.filter(l => l.leaveType !== 'official' && expectedAllMembers.some(eu => eu.uid === l.uid)).length;
    
    const absentCount = Math.max(0, expectedAllMembers.length - presentCount - (officialTripCount + otherLeaveCount));
    
    const dailyStat = reportStats.find(s => s.id === dateStr) || {
      vacantCount: 0,
      borrowedCount: 0,
      officialTripCount: 0
    };

    const renderRow = (staffUser: User, idx: number) => {
      const attendance = todayAttendances.find(a => a.uid === staffUser.uid);
      const isOnLeave = onLeaveUsers.find(l => l.uid === staffUser.uid);
    
    let remark = '';
    if (isOnLeave) {
      remark = getLeaveTypeLabel(isOnLeave.leaveType);
    } else if (attendance?.status === 'late') {
      remark = 'มาสาย';
    } else if (!attendance) {
      remark = 'ขาด';
    }


      let outTimeDisplay = '';
      let hasOutSignature = false;

      if (attendance?.timestampOut) {
        outTimeDisplay = format(new Date(attendance.timestampOut), 'HH:mm');
        hasOutSignature = true;
      } else if (attendance?.timestampIn) {
        const now = new Date();
        const [year, month, day] = dateStr.split('-');
        const cutoffTime = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 17, 0, 0);

        if (now > cutoffTime) {
          outTimeDisplay = '17:00';
          hasOutSignature = true;
        }
      }

    return (
      <tr key={staffUser.uid}>
        <td className="border border-black p-2 text-center">{idx + 1}</td>
        <td className="border border-black p-2">{staffUser.firstName} {staffUser.lastName}</td>
        <td className="border border-black p-2 text-center">
          {attendance?.timestampIn ? format(new Date(attendance.timestampIn), 'HH:mm') : ''}
        </td>
        <td className="border border-black p-2 text-center">
          {attendance?.timestampIn && staffUser.signatureUrl ? (
            <SignatureImage src={staffUser.signatureUrl} alt="signature" className="h-6 mx-auto" />
          ) : ''}
        </td>
        <td className="border border-black p-2 text-center">
          {outTimeDisplay}
        </td>
        <td className="border border-black p-2 text-center">
          {hasOutSignature && staffUser.signatureUrl ? (
            <SignatureImage src={staffUser.signatureUrl} alt="signature" className="h-6 mx-auto" />
          ) : ''}
        </td>
        <td className="border border-black p-2 text-center">{remark}</td>
      </tr>
    );
  };

    return (
      <div key={dateStr} className={`w-full ${index > 0 ? 'mt-8 print:mt-0 print:break-before-page' : ''}`}>
        <div className="text-center mb-6">
          <h2 className="text-lg font-bold mb-2">บัญชีลงเวลาการปฏิบัติราชการของโรงเรียนบ้านลำดวน</h2>
          <p className="text-md">
            วันที่ {format(dateObj, 'd MMMM yyyy', { locale: th })}
          </p>
        </div>

        <table className="w-full border-collapse border border-black mb-8">
          <thead>
            <tr className="bg-gray-50 font-semibold">
              <th className="border border-black p-2">ลำดับที่</th>
              <th className="border border-black p-2">ชื่อ-ชื่อสกุล</th>
              <th className="border border-black p-2">เวลามา</th>
              <th className="border border-black p-2">ลายมือชื่อ</th>
              <th className="border border-black p-2">เวลากลับ</th>
              <th className="border border-black p-2">ลายมือชื่อ</th>
              <th className="border border-black p-2">หมายเหตุ</th>
            </tr>
          </thead>
          <tbody>
            {expectedDirectors.length > 0 && (
              <>
                <tr>
                  <td colSpan={7} className="border border-black p-2 font-bold bg-gray-100 text-left">
                    ผู้บริหาร
                  </td>
                </tr>
                {expectedDirectors.map((staff, idx) => renderRow(staff, idx))}
              </>
            )}
            
            {expectedStaffMembers.length > 0 && (
              <>
                <tr>
                  <td colSpan={7} className="border border-black p-2 font-bold bg-gray-100 text-left">
                    ครูและบุคลากรทางการศึกษา
                  </td>
                </tr>
                {expectedStaffMembers.map((staff, idx) => renderRow(staff, idx + expectedDirectors.length))}
              </>
            )}
          </tbody>
        </table>
        <div className="mt-8 px-8 flex flex-col items-center">
          <div className="w-80 space-y-2 mb-12">
            <div className="flex justify-between items-center">
              <span className="w-40 text-right mr-4">ทั้งหมด</span>
              <span className="w-24 text-center border-b border-dotted border-gray-500 py-0.5">{expectedAllMembers.length}</span>
              <span className="w-12 text-left ml-2">คน</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="w-40 text-right mr-4">ตำแหน่งว่าง</span>
              <input 
                type="number" 
                className="w-24 text-center border-b border-dotted border-gray-500 bg-transparent focus:outline-none print:appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" 
                value={dailyStat.vacantCount === 0 && !reportStats.find(s => s.id === dateStr) ? '' : dailyStat.vacantCount} 
                onChange={(e) => handleStatChange(dateStr, 'vacantCount', Number(e.target.value) || 0)} 
                min="0"
                placeholder="0"
              />
              <span className="w-12 text-left ml-2">คน</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="w-40 text-right mr-4">ยืมตัวมาช่วยราชการ</span>
              <input 
                type="number" 
                className="w-24 text-center border-b border-dotted border-gray-500 bg-transparent focus:outline-none print:appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" 
                value={dailyStat.borrowedCount === 0 && !reportStats.find(s => s.id === dateStr) ? '' : dailyStat.borrowedCount} 
                onChange={(e) => handleStatChange(dateStr, 'borrowedCount', Number(e.target.value) || 0)} 
                min="0"
                placeholder="0"
              />
              <span className="w-12 text-left ml-2">คน</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="w-40 text-right mr-4">มาปฏิบัติราชการ</span>
              <span className="w-24 text-center border-b border-dotted border-gray-500 py-0.5">{presentCount}</span>
              <span className="w-12 text-left ml-2">คน</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="w-40 text-right mr-4">ไปราชการ</span>
              <span className="w-24 text-center border-b border-dotted border-gray-500 py-0.5">{officialTripCount}</span>
              <span className="w-12 text-left ml-2">คน</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="w-40 text-right mr-4">ลา (ป่วย/กิจ/อื่นๆ)</span>
              <span className="w-24 text-center border-b border-dotted border-gray-500 py-0.5">{otherLeaveCount}</span>
              <span className="w-12 text-left ml-2">คน</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="w-40 text-right mr-4">มาสาย</span>
              <span className="w-24 text-center border-b border-dotted border-gray-500 py-0.5">{lateCount}</span>
              <span className="w-12 text-left ml-2">คน</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="w-40 text-right mr-4">ขาดราชการ</span>
              <span className="w-24 text-center border-b border-dotted border-gray-500 py-0.5">{absentCount}</span>
              <span className="w-12 text-left ml-2">คน</span>
            </div>
          </div>

          <div className="text-center flex flex-col items-center">
            <div className="flex items-end justify-center mb-2">
              <span className="mr-4">ผู้ตรวจ</span>
              <div className="border-b border-dotted border-black min-w-[200px] flex justify-center items-end pb-1 h-12">
                {directors[0]?.signatureUrl && (
                  <SignatureImage src={directors[0].signatureUrl} alt="director signature" className="h-10 object-contain" />
                )}
              </div>
            </div>
            <p className="mt-2">({directors[0] ? `${directors[0].firstName} ${directors[0].lastName}` : '......................................................'})</p>
            <p className="mt-1">{directors[0]?.position || "ผู้อำนวยการสถานศึกษา"}</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div id="report-container" className="bg-white min-h-screen text-black p-8 print:p-0 font-sans text-[14px]" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-end sm:items-center print:hidden bg-gray-50 p-4 rounded-lg border border-gray-200">
        <div className="flex flex-col sm:flex-row gap-4 mb-4 sm:mb-0 w-full sm:w-auto">
          <div>
            <label className="block text-xs text-gray-500 mb-1">ตั้งแต่วันที่</label>
            <input 
              type="date" 
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1.5 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">ถึงวันที่</label>
            <input 
              type="date" 
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1.5 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>
        <button 
          onClick={() => window.print()} 
          className="bg-indigo-600 text-white px-4 py-2 rounded shadow hover:bg-indigo-700 whitespace-nowrap"
        >
          พิมพ์รายงาน
        </button>
      </div>

      {days.map((dateObj, index) => renderDailyReport(dateObj, index))}

      {/* Global styles for printing */}
      <style>{`
        @media print {
          @page {
            margin: 10mm;
          }
          body * {
            visibility: hidden;
          }
          .print\\:hidden {
            display: none !important;
          }
          #report-container, #report-container * {
            visibility: visible;
          }
          #report-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            font-size: 12px !important;
          }
          table {
            font-size: 12px !important;
          }
          th, td {
            padding: 2px 4px !important;
            line-height: 1.2 !important;
          }
          h2 {
            font-size: 16px !important;
            margin-bottom: 4px !important;
          }
          .mb-8 {
            margin-bottom: 12px !important;
          }
          .mt-8 {
            margin-top: 12px !important;
          }
          .mb-6 {
            margin-bottom: 8px !important;
          }
          .h-10 {
            height: 32px !important;
          }
          .h-6 {
            height: 20px !important;
          }
          .print\\:break-before-page {
            page-break-before: always;
            break-before: page;
          }
        }
      `}</style>
    </div>
  );
};
