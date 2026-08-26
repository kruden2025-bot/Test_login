const fs = require('fs');
let code = fs.readFileSync('src/pages/Report.tsx', 'utf8');

code = code.replace(
  '<p className="mt-1">ผู้อำนวยการสถานศึกษา</p>',
  '<p className="mt-1">{directors[0]?.position || "ผู้อำนวยการสถานศึกษา"}</p>'
);

fs.writeFileSync('src/pages/Report.tsx', code);
