import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { format, differenceInDays } from 'date-fns';
import { th } from 'date-fns/locale';
import { Search, FileText } from 'lucide-react';
import { getLeaveTypeLabel } from '../utils/leaveTypes';
import { clsx } from 'clsx';

export const AdminLeaves: React.FC = () => {
  const { users } = useAuth();
  const { leaveRequests } = useData();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLeaves = leaveRequests.filter(leave => {
    const user = users.find(u => u.uid === leave.uid);
    const fullName = `${user?.firstName || ''} ${user?.lastName || ''}`.toLowerCase();
    const matchesSearch = fullName.includes(searchTerm.toLowerCase());
    return matchesSearch;
  }).sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-6 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-lg font-bold text-gray-900">ประวัติการลาทั้งหมด</h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="ค้นหาชื่อ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 w-full sm:w-64"
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider">
              <th className="px-6 py-4">ชื่อ-นามสกุล</th>
              <th className="px-6 py-4">ประเภทการลา</th>
              <th className="px-6 py-4">ระยะเวลา</th>
              <th className="px-6 py-4">จำนวนวัน</th>
              <th className="px-6 py-4">เหตุผล</th>
              <th className="px-6 py-4">สถานะ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredLeaves.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500 text-sm">
                  ไม่พบข้อมูลการลา
                </td>
              </tr>
            ) : (
              filteredLeaves.map(leave => {
                const user = users.find(u => u.uid === leave.uid);
                const durationDays = differenceInDays(new Date(leave.endDate), new Date(leave.startDate)) + 1;
                return (
                  <tr key={leave.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-gray-900">{user?.firstName} {user?.lastName}</div>
                      <div className="text-xs text-gray-500">{user?.position}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <FileText size={16} className="text-indigo-600" />
                        <span className="text-sm font-bold text-gray-900">{getLeaveTypeLabel(leave.leaveType)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {format(new Date(leave.startDate), 'd MMM yy', { locale: th })} - {format(new Date(leave.endDate), 'd MMM yy', { locale: th })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {durationDays} วัน
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-600 max-w-xs truncate" title={leave.reason}>{leave.reason}</p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={clsx(
                        "px-3 py-1 rounded-full text-xs font-bold border",
                        leave.status === 'approved' ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                        leave.status === 'rejected' ? "bg-rose-50 text-rose-700 border-rose-200" :
                        "bg-amber-50 text-amber-700 border-amber-200"
                      )}>
                        {leave.status === 'approved' ? 'อนุมัติแล้ว' : leave.status === 'rejected' ? 'ปฏิเสธ' : 'รออนุมัติ'}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
