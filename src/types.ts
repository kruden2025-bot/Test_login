export type Role = 'staff' | 'director' | 'admin';

export interface User {
  uid: string;
  employeeId: string;
  password?: string;
  avatar?: string;
  signatureUrl?: string;
  firstName: string;
  lastName: string;
  position: string;
  role: Role;
  isActive: boolean;
  workDays?: number[]; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
}

export type AttendanceStatus = 'on_time' | 'late' | 'absent' | 'on_leave';

export interface Attendance {
  id: string; // YYYYMMDD_UID
  uid: string;
  date: string; // YYYY-MM-DD
  month: string; // YYYY-MM
  timestampIn: number | null;
  timestampOut: number | null;
  status: AttendanceStatus;
  note: string;
}

export interface ReportStats {
  id: string; // YYYY-MM-DD
  date: string;
  vacantCount: number;
  borrowedCount: number;
  officialTripCount: number;
}

export type LeaveStatus = 'pending' | 'approved' | 'rejected';
export type LeaveType = 
  | 'sick' 
  | 'personal' 
  | 'maternity' 
  | 'paternity' 
  | 'ordination' 
  | 'military_service' 
  | 'study_training' 
  | 'international_org' 
  | 'spouse_follow' 
  | 'rehabilitation' 
  | 'vacation' 
  | 'official';

export interface LeaveRequest {
  id: string;
  uid: string;
  month?: string; // YYYY-MM
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
  createdAt: number;
}
