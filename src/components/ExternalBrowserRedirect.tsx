import React, { useEffect, useState } from 'react';
import { ExternalLink, Compass } from 'lucide-react';

export const ExternalBrowserRedirect: React.FC = () => {
  const [isInAppBrowser, setIsInAppBrowser] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent || navigator.vendor || (window as any).opera;
    const isFB = (ua.indexOf("FBAN") > -1) || (ua.indexOf("FBAV") > -1) || (ua.indexOf("Instagram") > -1);
    const isIOS = /iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream;

    // We only need to show the overlay for iOS + FB/IG, because Android + FB/IG is handled by Intent in index.html,
    // and LINE is handled by openExternalBrowser=1 parameter.
    if (isFB && isIOS) {
      setIsInAppBrowser(true);
    }
  }, []);

  if (!isInAppBrowser) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-slate-900/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-white text-center">
      <div className="bg-white/10 p-4 rounded-full mb-6">
        <Compass size={48} className="text-blue-400" />
      </div>
      <h2 className="text-2xl font-bold mb-4">กรุณาเปิดในเบราว์เซอร์ปกติ</h2>
      <p className="mb-8 text-slate-300 text-lg">
        เพื่อให้ระบบทำงานได้อย่างสมบูรณ์ (เช่น การดาวน์โหลดไฟล์ PDF หรือการลงเวลา) กรุณาเปิดลิงก์นี้ใน <strong>Safari</strong> หรือ <strong>Chrome</strong>
      </p>
      
      <div className="bg-white/10 rounded-2xl p-6 w-full max-w-sm text-left space-y-4">
        <p className="font-semibold flex items-center gap-2">
          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm">1</span>
          แตะที่ไอคอน 3 จุด <span className="text-2xl leading-none tracking-widest -mt-2">...</span> มุมขวาบนหรือล่าง
        </p>
        <p className="font-semibold flex items-center gap-2">
          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm">2</span>
          เลือก "เปิดในเบราว์เซอร์" (Open in browser)
        </p>
      </div>
    </div>
  );
};
