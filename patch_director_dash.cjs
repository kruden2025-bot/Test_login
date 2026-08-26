const fs = require('fs');
let code = fs.readFileSync('src/pages/DirectorDashboard.tsx', 'utf8');

code = code.replace(
  'ยินดีต้อนรับ, {user.firstName} {user.lastName} (ผู้อำนวยการโรงเรียนบ้านลำดวน)',
  'ยินดีต้อนรับ, {user.firstName} {user.lastName} ({user.position || "ผู้อำนวยการโรงเรียน"})'
);

fs.writeFileSync('src/pages/DirectorDashboard.tsx', code);
