const fs = require('fs');
let code = fs.readFileSync('src/components/AdminPanel.tsx', 'utf8');

// Replace the key button onClick
code = code.replace(
`onClick={() => {
                      if(window.confirm(\`ต้องการรีเซ็ตรหัสผ่านของ \${u.firstName} \${u.lastName} ใช่หรือไม่?\`)) {
                        updateUser(u.uid, { password: '' });
                        setNotification('รีเซ็ตรหัสผ่านเรียบร้อยแล้ว');
                        setTimeout(() => setNotification(null), 3000);
                      }
                    }}`,
`onClick={() => setResetPwdModalOpen(u.uid)}`
);

// Add the modal HTML before deleteModalOpen
const modalHtml = `
      {resetPwdModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm text-center">
            <h3 className="text-lg font-bold text-gray-900 mb-2">ยืนยันรีเซ็ตรหัสผ่าน</h3>
            <p className="text-gray-500 mb-6">คุณแน่ใจหรือไม่ว่าต้องการล้างรหัสผ่านของบุคลากรท่านนี้? ระบบจะบังคับให้ตั้งรหัสผ่านใหม่เมื่อเข้าสู่ระบบครั้งถัดไป</p>
            <div className="flex gap-3">
              <button onClick={() => setResetPwdModalOpen(null)} className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl font-medium transition-colors">ยกเลิก</button>
              <button onClick={() => {
                updateUser(resetPwdModalOpen, { password: '' });
                setResetPwdModalOpen(null);
                setNotification('รีเซ็ตรหัสผ่านเรียบร้อยแล้ว');
                setTimeout(() => setNotification(null), 3000);
              }} className="flex-1 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium transition-colors">ยืนยัน</button>
            </div>
          </div>
        </div>
      )}
`;

code = code.replace(`      {deleteModalOpen && (`, modalHtml + `      {deleteModalOpen && (`);

fs.writeFileSync('src/components/AdminPanel.tsx', code);
