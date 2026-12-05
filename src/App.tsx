import { Navigate, Route, Routes } from 'react-router-dom';
import { MainMenu } from '@/components/gta/MainMenu';
import { Profile } from '@/components/gta/Profile';
import { Contact, Education, Experience, Projects } from '@/components/gta/Sections';
import { Skills } from '@/components/gta/Skills';
import { PiedPiper } from '@/components/gta/PiedPiper';
import { ProjectPage } from '@/pages/ProjectPage';

function App() {
  return (
    <div className="gta">
      <Routes>
        <Route element={<MainMenu />}>
          <Route index element={<Profile />} />
          <Route path="skills" element={<Skills />} />
          <Route path="experience" element={<Experience />} />
          <Route path="education" element={<Education />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:slug" element={<ProjectPage />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      <PiedPiper />
    </div>
  );
}

export default App;
