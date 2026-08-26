import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router';
import { AdminPanel } from '../components/AdminPanel';
import { AdminAttendance } from '../components/AdminAttendance';
import { AdminLeaves } from '../components/AdminLeaves';
import { Users, Clock, FileText } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'users' | 'attendance' | 'leaves'>('users');

  if (!user || user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
          แผงควบคุมระบบ (Admin)
        </h1>
        <p className="text-gray-500 mt-2">จัดการข้อมูลผู้ใช้งานและการตั้งค่าระบบ</p>
      </div>
      
      <div className="flex gap-4 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-4 px-2 font-medium flex items-center gap-2 transition-colors relative ${
            activeTab === 'users' ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Users size={18} />
          จัดการผู้ใช้
          {activeTab === 'users' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-t-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('attendance')}
          className={`pb-4 px-2 font-medium flex items-center gap-2 transition-colors relative ${
            activeTab === 'attendance' ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Clock size={18} />
          แก้ไขเวลาการทำงาน
          {activeTab === 'attendance' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-t-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('leaves')}
          className={`pb-4 px-2 font-medium flex items-center gap-2 transition-colors relative ${
            activeTab === 'leaves' ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <FileText size={18} />
          ประวัติการลาทั้งหมด
          {activeTab === 'leaves' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-t-full" />
          )}
        </button>
      </div>

      {activeTab === 'users' && <AdminPanel />}
      {activeTab === 'attendance' && <AdminAttendance />}
      {activeTab === 'leaves' && <AdminLeaves />}
    </div>
  );
};
