import React from 'react';

const SkipLink: React.FC<{ targetId?: string; className?: string }> = ({ targetId = 'main', className }) => (
  <a href={`#${targetId}`} className={className ?? 'sr-only focus:not-sr-only fixed left-4 top-4 z-[11000] rounded bg-white/90 px-3 py-2 shadow outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-600'}>
    Перейти к основному содержимому
  </a>
);

export default SkipLink;
