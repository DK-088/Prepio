import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { ProtectedRoute } from '../../components/layout/ProtectedRoute';
import { AnalyticsPage } from '../../pages/analytics/AnalyticsPage';
import { LoginPage } from '../../pages/auth/LoginPage';
import { RegisterPage } from '../../pages/auth/RegisterPage';
import { CalendarPage } from '../../pages/calendar/CalendarPage';
import { DashboardPage } from '../../pages/dashboard/DashboardPage';
import { IdePage } from '../../pages/ide/IdePage';
import { InterviewsPage } from '../../pages/interviews/InterviewsPage';
import { TopicLearningPage } from '../../pages/learning/TopicLearningPage';
import { NoteDetailPage } from '../../pages/notes/NoteDetailPage';
import { NotesPage } from '../../pages/notes/NotesPage';
import { PracticeListPage } from '../../pages/practice/PracticeListPage';
import { ProblemDetailPage } from '../../pages/practice/ProblemDetailPage';
import { RevisionPage } from '../../pages/revision/RevisionPage';
import { LearningPathDetailPage } from '../../pages/roadmaps/LearningPathDetailPage';
import { RoadmapsPage } from '../../pages/roadmaps/RoadmapsPage';
import { SettingsPage } from '../../pages/settings/SettingsPage';

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/roadmaps" element={<RoadmapsPage />} />
          <Route path="/roadmaps/:pathSlug" element={<LearningPathDetailPage />} />
          <Route path="/learn/:pathSlug/:topicSlug" element={<TopicLearningPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/practice" element={<PracticeListPage />} />
          <Route path="/practice/:problemSlug" element={<ProblemDetailPage />} />
          <Route path="/ide" element={<IdePage />} />
          <Route path="/notes" element={<NotesPage />} />
          <Route path="/notes/:noteId" element={<NoteDetailPage />} />
          <Route path="/revision" element={<RevisionPage />} />
          <Route path="/interviews" element={<InterviewsPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
