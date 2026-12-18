import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Main-menu tabs, in order. Each is its own route so tabs can be linked to.
export const tabs = [
  { id: 'profile', label: 'Profile', path: '/', title: 'Profile' },
  { id: 'skills', label: 'Skills', path: '/skills', title: 'Skills' },
  { id: 'experience', label: 'Experience', path: '/experience', title: 'Experience' },
  { id: 'education', label: 'Education', path: '/education', title: 'Education' },
  { id: 'projects', label: 'Projects', path: '/projects', title: 'Projects' },
  { id: 'articles', label: 'Articles', path: '/articles', title: 'Articles' },
  { id: 'contact', label: 'Contact', path: '/contact', title: 'Contact' },
] as const;

export type TabId = (typeof tabs)[number]['id'];

// The tab a path belongs to (project pages live under Projects).
export const tabFor = (pathname: string) =>
  tabs.find((t) => (t.path === '/' ? pathname === '/' : pathname === t.path || pathname.startsWith(t.path + '/'))) ??
  tabs[0];

export function useGoTo() {
  const navigate = useNavigate();
  return useCallback((id: TabId) => navigate(tabs.find((t) => t.id === id)!.path), [navigate]);
}

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}
