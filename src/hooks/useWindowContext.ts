'use client';

import { useState } from 'react';

export function useWindowContext() {
  const [shouldAutoHide, setShouldAutoHide] = useState(true);

  return {
    shouldAutoHide,
    setShouldAutoHide,
  };
}
