import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";

// Lazy Loaded Pages
const WelcomePage = lazy(() => import("./pages/WelcomePage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const NotificationsHistoryPage = lazy(() => import("./pages/NotificationsHistoryPage"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Trainer
const TrainerLayout = lazy(() => import("./components/trainer/TrainerLayout"));
const TrainerDashboard = lazy(() => import("./pages/trainer/TrainerDashboard"));
const ExerciseLibrary = lazy(() => import("./pages/trainer/ExerciseLibrary"));
const StudentsPage = lazy(() => import("./pages/trainer/StudentsPage"));
const StudentWorkoutsPage = lazy(() => import("./pages/trainer/StudentWorkoutsPage"));
const MessagesPage = lazy(() => import("./pages/trainer/MessagesPage"));
const ChatWithStudentPage = lazy(() => import("./pages/trainer/ChatWithStudentPage"));

const TrainerProfilePage = lazy(() => import("./pages/trainer/TrainerProfilePage"));
const EditProfilePage = lazy(() => import("./pages/trainer/EditProfilePage"));
const PrivacySecurityPage = lazy(() => import("./pages/trainer/PrivacySecurityPage"));
const HelpSupportPage = lazy(() => import("./pages/trainer/HelpSupportPage"));
const NotificationsPage = lazy(() => import("./pages/trainer/NotificationsPage"));

// Student
const StudentLayout = lazy(() => import("./components/student/StudentLayout"));
const StudentWorkoutsPageStudent = lazy(() => import("./pages/student/StudentWorkoutsPage"));
const StudentChatPage = lazy(() => import("./pages/student/StudentChatPage"));
const StudentProgressPage = lazy(() => import("./pages/student/StudentProgressPage"));
const StudentProfilePage = lazy(() => import("./pages/student/StudentProfilePage"));

const queryClient = new QueryClient();

// Loading state component simplified for clarity
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-background">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
  </div>
);

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<WelcomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/notifications" element={<NotificationsHistoryPage />} />

        {/* Trainer Routes */}
        <Route path="/trainer" element={<TrainerLayout />}>
          <Route index element={<TrainerDashboard />} />
          <Route path="library" element={<ExerciseLibrary />} />
          <Route path="students" element={<StudentsPage />} />
          <Route path="students/:studentId/workouts" element={<StudentWorkoutsPage />} />
          <Route path="students/:studentId/progress" element={<StudentProgressPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="chat/:userId" element={<ChatWithStudentPage />} />

          <Route path="profile" element={<TrainerProfilePage />} />
          <Route path="profile/edit" element={<EditProfilePage />} />
          <Route path="profile/privacy" element={<PrivacySecurityPage />} />
          <Route path="profile/help" element={<HelpSupportPage />} />
          <Route path="profile/notifications" element={<NotificationsPage />} />
          <Route path="profile/terms" element={<HelpSupportPage />} />
        </Route>

        {/* Student Routes */}
        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<StudentWorkoutsPageStudent />} />
          <Route path="chat" element={<StudentChatPage />} />
          <Route path="progress" element={<StudentProgressPage />} />
          <Route path="profile" element={<StudentProfilePage />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;

