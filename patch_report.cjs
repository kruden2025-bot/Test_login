const fs = require('fs');
let code = fs.readFileSync('src/pages/Report.tsx', 'utf8');

const logicAdd = `
      let outTimeDisplay = '';
      let hasOutSignature = false;

      if (attendance?.timestampOut) {
        outTimeDisplay = format(new Date(attendance.timestampOut), 'HH:mm');
        hasOutSignature = true;
      } else if (attendance?.timestampIn) {
        const now = new Date();
        const [year, month, day] = dateStr.split('-');
        const cutoffTime = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 17, 0, 0);

        if (now > cutoffTime) {
          outTimeDisplay = '17:00';
          hasOutSignature = true;
        }
      }
`;

code = code.replace(
  /    return \(\n      <tr key=\{staffUser.uid\}>/,
  logicAdd + '\n    return (\n      <tr key={staffUser.uid}>'
);

code = code.replace(
  /\{attendance\?\.timestampOut \? format\(new Date\(attendance\.timestampOut\), 'HH:mm'\) : ''\}/,
  "{outTimeDisplay}"
);

code = code.replace(
  /\{attendance\?\.timestampOut && staffUser\.signatureUrl \? \(/,
  "{hasOutSignature && staffUser.signatureUrl ? ("
);

fs.writeFileSync('src/pages/Report.tsx', code);
