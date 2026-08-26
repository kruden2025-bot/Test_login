import { LeaveType } from '../types';

export const LEAVE_TYPES: { value: LeaveType; label: string }[] = [
  { value: 'sick', label: 'ลาป่วย' },
  { value: 'personal', label: 'ลากิจส่วนตัว' },
  { value: 'maternity', label: 'ลาคลอดบุตร' },
  { value: 'paternity', label: 'ลาไปช่วยเหลือภริยาที่คลอดบุตร' },
  { value: 'ordination', label: 'ลาอุปสมบท/ประกอบพิธีฮัจย์' },
  { value: 'military_service', label: 'ลาเข้ารับการตรวจเลือก/เตรียมพล' },
  { value: 'study_training', label: 'ลาศึกษา ฝึกอบรม วิจัย ดูงาน' },
  { value: 'international_org', label: 'ลาปฏิบัติงานในองค์การระหว่างประเทศ' },
  { value: 'spouse_follow', label: 'ลาติดตามคู่สมรส' },
  { value: 'rehabilitation', label: 'ลาไปฟื้นฟูสมรรถภาพด้านอาชีพ' },
  { value: 'vacation', label: 'ลาพักผ่อน' },
  { value: 'official', label: 'ไปราชการ' }
];

export const getLeaveTypeLabel = (value: string): string => {
  const found = LEAVE_TYPES.find(type => type.value === value);
  return found ? found.label : value;
};
