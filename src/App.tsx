import { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { MainMenu } from '@/components/gta/MainMenu';
import { Profile } from '@/components/gta/Profile';
import { Contact, Education, Experience, Projects } from '@/components/gta/Sections';
import { Skills } from '@/components/gta/Skills';
import { Achievements } from '@/components/gta/Achievements';
import { AiPopup } from '@/components/gta/AiPopup';
import { Recruiter } from '@/pages/Recruiter';
import { ProjectPage } from '@/pages/ProjectPage';
import { ArticlesRoute } from '@/pages/ArticlesRoute';

const Cheats = lazy(() => import('@/components/gta/Cheats').then((m) => ({ default: m.Cheats })));

// Every page. The build also renders this to plain HTML (src/static.tsx).
export function Pages() {
  return (
    <Routes>
      <Route path="recruiter" element={<Recruiter />} />
      <Route element={<MainMenu />}>
        <Route index element={<Profile />} />
        <Route path="skills" element={<Skills />} />
        <Route path="experience" element={<Experience />} />
        <Route path="education" element={<Education />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:slug" element={<ProjectPage />} />
        <Route path="articles" element={<ArticlesRoute />} />
        <Route path="articles/:slug" element={<ArticlesRoute />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

function App() {
  // The cheats are a lot of code that nobody needs in the first second.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSettled(true), 1200);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="gta">
      <Pages />
      {settled && (
        <Suspense fallback={null}>
          <Cheats />
        </Suspense>
      )}
      <Achievements />
      <AiPopup />
    </div>
  );
}

export default App;
