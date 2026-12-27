import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { MainMenu } from '@/components/gta/MainMenu';
import { Profile } from '@/components/gta/Profile';
import { Contact, Education, Experience, Projects } from '@/components/gta/Sections';
import { Skills } from '@/components/gta/Skills';
import { Cheats } from '@/components/gta/Cheats';
import { Achievements } from '@/components/gta/Achievements';
import { AiPopup } from '@/components/gta/AiPopup';
import { Recruiter } from '@/pages/Recruiter';
import { ProjectPage } from '@/pages/ProjectPage';

// Loaded on demand: the Markdown renderer isn't needed anywhere else.
const Articles = lazy(() => import('@/pages/Articles').then((m) => ({ default: m.Articles })));

function App() {
  return (
    <div className="gta">
      <Routes>
        <Route path="recruiter" element={<Recruiter />} />
        <Route element={<MainMenu />}>
          <Route index element={<Profile />} />
          <Route path="skills" element={<Skills />} />
          <Route path="experience" element={<Experience />} />
          <Route path="education" element={<Education />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:slug" element={<ProjectPage />} />
          {['articles', 'articles/:slug'].map((path) => (
            <Route
              key={path}
              path={path}
              element={
                <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
                  <Articles />
                </Suspense>
              }
            />
          ))}
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      <Cheats />
      <Achievements />
      <AiPopup />
    </div>
  );
}

export default App;
