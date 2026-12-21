import { useEffect, useState } from 'react';
import { Logo } from './Logo';

export function LoadingIndicator() {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const timer = window.setTimeout(() => setVisible(true), 200); return () => window.clearTimeout(timer); }, []);
  return <div className="route-loader">{visible && <span className="route-loader__mark" role="status"><Logo size={28} /><span className="sr-only">Loading</span></span>}</div>;
}
