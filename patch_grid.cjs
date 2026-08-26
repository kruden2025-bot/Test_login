const fs = require('fs');
let code = fs.readFileSync('src/pages/DirectorDashboard.tsx', 'utf8');

code = code.replace(
  '<div className="grid grid-cols-1 md:grid-cols-2 gap-4">',
  '<div className={clsx("grid grid-cols-1 gap-4", todayAttendance?.timestampIn ? "md:grid-cols-2" : "")}>'
);

fs.writeFileSync('src/pages/DirectorDashboard.tsx', code);
