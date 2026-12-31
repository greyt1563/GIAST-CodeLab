import { Route, Routes } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { AboutPage } from '../pages/AboutPage';
import { CoursePage } from '../pages/CoursePage';
import { CoursesPage } from '../pages/CoursesPage';
import { HomePage } from '../pages/HomePage';
import { LessonPage } from '../pages/LessonPage';
import { ModulePage } from '../pages/ModulePage';
import { MyWorkPage } from '../pages/MyWorkPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { PrivacyPage } from '../pages/PrivacyPage';
import { PythonLabPage } from '../pages/PythonLabPage';
import { ScratchLabPage } from '../pages/ScratchLabPage';
import { SourcePage } from '../pages/SourcePage';
import { WebLabPage } from '../pages/WebLabPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="courses" element={<CoursesPage />} />
        <Route path="courses/:courseId" element={<CoursePage />} />
        <Route path="courses/:courseId/modules/:moduleSlug" element={<ModulePage />} />
        <Route path="courses/:courseId/modules/:moduleSlug/:weekSlug" element={<LessonPage />} />
        <Route path="scratch-lab" element={<ScratchLabPage />} />
        <Route path="python-lab" element={<PythonLabPage />} />
        <Route path="web-lab" element={<WebLabPage />} />
        <Route path="my-work" element={<MyWorkPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="privacy" element={<PrivacyPage />} />
        <Route path="source" element={<SourcePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
