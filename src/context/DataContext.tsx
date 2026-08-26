import React, { createContext, useContext, useState, useEffect } from 'react';
import { Attendance, LeaveRequest, AttendanceStatus, LeaveStatus, User, ReportStats } from '../types';
import { db } from '../firebase';
import { collection, query, where, onSnapshot, doc, setDoc, updateDoc, addDoc, Query, getDocs, deleteDoc, getDoc } from 'firebase/firestore';
import { format } from 'date-fns';
import { useAuth } from './AuthContext';

interface DataContextType {
  attendances: Attendance[];
  leaveRequests: LeaveRequest[];
  staffMembers: User[];
  reportStats: ReportStats[];
  checkIn: (uid: string, note?: string) => Promise<void>;
  checkOut: (uid: string) => Promise<void>;
  submitLeaveRequest: (request: Omit<LeaveRequest, 'id' | 'status' | 'createdAt'> & { status?: LeaveStatus }) => Promise<void>;
  updateLeaveRequestStatus: (id: string, status: 'approved' | 'rejected') => Promise<void>;
  deleteLeaveRequest: (id: string) => Promise<void>;
  updateReportStat: (date: string, field: keyof ReportStats, value: number) => Promise<void>;
  updateAttendance: (uid: string, dateStr: string, timestampIn: number | null, timestampOut: number | null, status: AttendanceStatus, note?: string) => Promise<void>;
  deleteAttendance: (uid: string, dateStr: string) => Promise<void>;
  fetchDataByMonth: (monthStr: string) => Promise<{ attendances: Attendance[], leaveRequests: LeaveRequest[] }>;
  clearAllData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, users } = useAuth();
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [staffMembers, setStaffMembers] = useState<User[]>([]);
  const [reportStats, setReportStats] = useState<ReportStats[]>([]);

  useEffect(() => {
    setStaffMembers(users.filter(u => u.role === 'staff' || u.role === 'director'));
  }, [users]);

  // Fetch attendances & leave requests
  useEffect(() => {
    if (!user) return;
    
    const currentMonthStr = format(new Date(), 'yyyy-MM');
    let attendancesQuery: Query = query(collection(db, 'attendance'), where('month', '==', currentMonthStr));
    let leavesQuery: Query = query(collection(db, 'leave_requests'), where('month', '==', currentMonthStr));
    
    const unsubAttendances = onSnapshot(attendancesQuery, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Attendance));
      setAttendances(data);
    });

    const unsubLeaves = onSnapshot(leavesQuery, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LeaveRequest));
      setLeaveRequests(data);
    });

    const unsubStats = onSnapshot(collection(db, 'report_stats'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ReportStats));
      setReportStats(data);
    });

    return () => {
      unsubAttendances();
      unsubLeaves();
      unsubStats();
    };
  }, [user]);

  const checkIn = async (uid: string, note: string = '') => {
    const now = new Date();
    const dateStr = format(now, 'yyyy-MM-dd');
    const monthStr = format(now, 'yyyy-MM');
    const id = `${dateStr}_${uid}`;

    const isLate = now.getHours() > 8 || (now.getHours() === 8 && now.getMinutes() > 30);
    const status: AttendanceStatus = isLate ? 'late' : 'on_time';

    const attendanceRef = doc(db, 'attendance', id);
    await setDoc(attendanceRef, {
      uid,
      date: dateStr,
      month: monthStr,
      timestampIn: now.getTime(),
      timestampOut: null,
      status,
      note
    });
  };

  const checkOut = async (uid: string) => {
    const now = new Date();
    const dateStr = format(now, 'yyyy-MM-dd');
    const id = `${dateStr}_${uid}`;

    const attendanceRef = doc(db, 'attendance', id);
    await updateDoc(attendanceRef, {
      timestampOut: now.getTime()
    });
  };

  const submitLeaveRequest = async (request: Omit<LeaveRequest, 'id' | 'status' | 'createdAt'> & { status?: LeaveStatus }) => {
    const monthStr = request.startDate.substring(0, 7);
    await addDoc(collection(db, 'leave_requests'), {
      ...request,
      month: monthStr,
      status: request.status || 'pending',
      createdAt: Date.now()
    });
  };

  const updateLeaveRequestStatus = async (id: string, status: 'approved' | 'rejected') => {
    const leaveRef = doc(db, 'leave_requests', id);
    await updateDoc(leaveRef, { status });
  };

  const deleteLeaveRequest = async (id: string) => {
    await deleteDoc(doc(db, 'leave_requests', id));
  };

  const updateReportStat = async (date: string, field: keyof ReportStats, value: number) => {
    const statRef = doc(db, 'report_stats', date);
    const statDoc = await getDoc(statRef);
    if (statDoc.exists()) {
      await updateDoc(statRef, { [field]: value });
    } else {
      await setDoc(statRef, {
        date,
        vacantCount: 0,
        borrowedCount: 0,
        officialTripCount: 0,
        [field]: value
      });
    }
  };

  const updateAttendance = async (uid: string, dateStr: string, timestampIn: number | null, timestampOut: number | null, status: AttendanceStatus, note: string = '') => {
    const id = `${dateStr}_${uid}`;
    const monthStr = dateStr.substring(0, 7);
    const attendanceRef = doc(db, 'attendance', id);
    const dataToUpdate: any = {
      uid,
      date: dateStr,
      month: monthStr,
      status,
      note
    };
    if (timestampIn !== null) {
      dataToUpdate.timestampIn = timestampIn;
    } else {
      dataToUpdate.timestampIn = null;
    }
    if (timestampOut !== null) {
      dataToUpdate.timestampOut = timestampOut;
    } else {
      dataToUpdate.timestampOut = null; // Important to remove the field if it was checked out previously
    }
    await setDoc(attendanceRef, dataToUpdate, { merge: true });
  };

  const deleteAttendance = async (uid: string, dateStr: string) => {
    const id = `${dateStr}_${uid}`;
    await deleteDoc(doc(db, 'attendance', id));
  };

  const fetchDataByMonth = async (monthStr: string) => {
    let attQuery = query(collection(db, 'attendance'), where('month', '==', monthStr));
    let leavesQuery = query(collection(db, 'leave_requests'), where('month', '==', monthStr));
    
    const [attSnap, leavesSnap] = await Promise.all([
      getDocs(attQuery),
      getDocs(leavesQuery)
    ]);
    
    return {
      attendances: attSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Attendance)),
      leaveRequests: leavesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as LeaveRequest))
    };
  };

  const clearAllData = async () => {
    const attendancesSnap = await getDocs(collection(db, 'attendance'));
    const leaveRequestsSnap = await getDocs(collection(db, 'leave_requests'));
    
    const deletePromises: Promise<void>[] = [];
    
    attendancesSnap.forEach(document => {
      deletePromises.push(deleteDoc(doc(db, 'attendance', document.id)));
    });
    
    leaveRequestsSnap.forEach(document => {
      deletePromises.push(deleteDoc(doc(db, 'leave_requests', document.id)));
    });
    
    await Promise.all(deletePromises);
  };

  return (
    <DataContext.Provider value={{ attendances, leaveRequests, staffMembers, reportStats, checkIn, checkOut, submitLeaveRequest, updateLeaveRequestStatus, deleteLeaveRequest, updateReportStat, updateAttendance, deleteAttendance, fetchDataByMonth, clearAllData }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
