import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full py-6 px-4 text-center text-sm text-gray-500 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col items-center justify-center gap-1.5 sm:gap-2">
        <p className="text-xs sm:text-sm text-gray-400 flex flex-col gap-1">
          <span>พัฒนาโดย นายศิริชัย จันทะขาล</span>
          <span>รองผู้อำนวยการโรงเรียนบ้านลำดวน</span>
        </p>
      </div>
    </footer>
  );
};
