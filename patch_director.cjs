const fs = require('fs');
let code = fs.readFileSync('src/pages/DirectorDashboard.tsx', 'utf8');

const importAdd = `
import { getCurrentLocation, getDistance, SCHOOL_LOCATION, ALLOWED_RADIUS } from '../utils/location';
import { useState, useEffect } from 'react';
import { MapPin, Sparkles, AlertTriangle } from 'lucide-react';
`;

// Insert imports after the last import
code = code.replace(/import { Link } from 'react-router';/, "import { Link } from 'react-router';\n" + importAdd);

const stateAdd = `
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isCheckingLocation, setIsCheckingLocation] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const { checkIn, checkOut } = useData();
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
        setLocationError(\`คุณอยู่นอกพื้นที่โรงเรียน (ห่างออกไป \${Math.round(distance)} เมตร)\`);
      }
    } catch (error: any) {
      setLocationError(error.message || 'ไม่สามารถดึงตำแหน่งปัจจุบันได้ กรุณาเปิด GPS');
    } finally {
      setIsCheckingLocation(false);
    }
  };

  const handleCheckOutWithGPS = async () => {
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
        await checkOut(user.uid);
      } else {
        setLocationError(\`คุณอยู่นอกพื้นที่โรงเรียน (ห่างออกไป \${Math.round(distance)} เมตร)\`);
      }
    } catch (error: any) {
      setLocationError(error.message || 'ไม่สามารถดึงตำแหน่งปัจจุบันได้ กรุณาเปิด GPS');
    } finally {
      setIsCheckingLocation(false);
    }
  };
`;

code = code.replace(/const getLeaveTypeText = \(type: string\) => \{/, stateAdd + '\n  const getLeaveTypeText = (type: string) => {');

const uiAdd = `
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-amber-500 rounded-3xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-300"></div>
            <button 
              onClick={handleCheckOutWithGPS}
              disabled={isCheckingLocation || !todayAttendance?.timestampIn || !!todayAttendance?.timestampOut}
              className={clsx(
                "relative w-full h-full flex flex-col items-center justify-center gap-3 py-8 rounded-3xl border-2 transition-all duration-300 shadow-sm",
                !todayAttendance?.timestampIn || todayAttendance?.timestampOut
                  ? "bg-slate-50 border-slate-200 opacity-70 cursor-not-allowed" 
                  : "bg-white border-amber-100 hover:border-amber-400 hover:bg-amber-50/50 hover:shadow-md hover:-translate-y-1 active:translate-y-0"
              )}
            >
              {todayAttendance?.timestampOut ? (
                <>
                  <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                    <Check size={28} strokeWidth={2.5} />
                  </div>
                  <div className="text-center">
                    <span className="block font-bold text-slate-800 text-lg">ลงเวลากลับแล้ว</span>
                    <span className="block text-sm text-slate-500 mt-1 font-medium">{format(new Date(todayAttendance.timestampOut), 'HH:mm')} น.</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-14 h-14 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-xs border border-amber-100">
                    <Clock size={28} strokeWidth={2.5} />
                  </div>
                  <div className="text-center">
                    <span className="block font-bold text-slate-800 text-lg group-hover:text-amber-700 transition-colors">ลงเวลากลับ (Check-out)</span>
                    <span className="flex items-center justify-center gap-1.5 text-xs text-slate-500 mt-1.5 font-medium">
                      {isCheckingLocation ? (
                        <span className="flex items-center gap-1 text-amber-600"><Sparkles size={12} className="animate-pulse" /> กำลังตรวจสอบตำแหน่ง...</span>
                      ) : (
                        <><MapPin size={12} /> ต้องอยู่ในรัศมีโรงเรียน</>
                      )}
                    </span>
                  </div>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
`;

code = code.replace(/\{.*\/\* Summary Cards \*\//, uiAdd + '\n      {/* Summary Cards */');

fs.writeFileSync('src/pages/DirectorDashboard.tsx', code);
