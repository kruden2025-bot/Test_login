const fs = require('fs');
let code = fs.readFileSync('src/pages/DirectorDashboard.tsx', 'utf8');

const target1 = `          {/* Check Out Button */}
          <div className="relative group">`;
const replacement1 = `          {/* Check Out Button */}
          {todayAttendance?.timestampIn && (
          <div className="relative group">`;

const target2 = `                    </span>
                  </div>
                </>
              )}
            </button>
          </div>
        </div>
      </div>`;
const replacement2 = `                    </span>
                  </div>
                </>
              )}
            </button>
          </div>
          )}
        </div>
      </div>`;

code = code.replace(target1, replacement1);
code = code.replace(target2, replacement2);

fs.writeFileSync('src/pages/DirectorDashboard.tsx', code);
