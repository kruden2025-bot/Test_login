const fs = require('fs');
let code = fs.readFileSync('src/pages/StaffPortal.tsx', 'utf8');

const replacement = `{(() => {
                        if (record.timestampOut) return \` • ออก: \${format(new Date(record.timestampOut), 'HH:mm')} น.\`;
                        
                        const now = new Date();
                        const [year, month, day] = record.date.split('-');
                        const cutoffTime = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 17, 0, 0);
                        
                        if (now > cutoffTime) return \` • ออก: 17:00 น.\`;
                        return '';
                      })()}`;

code = code.replace(/\{record\.timestampOut \? \` • ออก: \$\{format\(new Date\(record\.timestampOut\), 'HH:mm'\)\} น\.\` : ''\}/g, replacement);

fs.writeFileSync('src/pages/StaffPortal.tsx', code);
