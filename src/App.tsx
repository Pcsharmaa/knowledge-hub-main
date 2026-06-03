import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import ErrorBoundary from "@/components/ErrorBoundary";

import MainLayout from "@/components/layout/MainLayout";
import DashboardLayout from "@/components/layout/DashboardLayout";

import Home from "@/pages/Home";
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import ForgotPassword from "@/pages/auth/ForgotPassword";
import CourseList from "@/pages/courses/CourseList";
import CourseDetail from "@/pages/courses/CourseDetail";
import StudentDashboard from "@/pages/student/StudentDashboard";
import MyCourses from "@/pages/student/MyCourses";
import StudentProgress from "@/pages/student/StudentProgress";
import Certificates from "@/pages/student/Certificates";
import StudentAssignmentView from "@/pages/student/StudentAssignmentView";
import CoursePlayer from "@/pages/student/CoursePlayer";
import TeacherDashboard from "@/pages/teacher/TeacherDashboard";
import CreateCourse from "@/pages/teacher/CreateCourse";
import CourseBuilder from "@/pages/teacher/CourseBuilder";
import ManageCourses from "@/pages/teacher/ManageCourses";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminUsers from "@/pages/admin/AdminUsers";
import AdminContent from "@/pages/admin/AdminContent";
import AdminReports from "@/pages/admin/AdminReports";
import SearchPage from "@/pages/search/SearchPage";
import NotFound from "@/pages/NotFound";
import TakeQuizPage from "@/pages/courses/TakeQuizPage";
import QuizResultsPage from "@/pages/courses/QuizResultsPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Auth routes (no layout) */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              {/* Main layout routes */}
              <Route element={<MainLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/courses" element={<CourseList />} />
                <Route path="/courses/:id" element={<CourseDetail />} />
                <Route path="/search" element={<SearchPage />} />
              </Route>

              {/* Student dashboard */}
              <Route element={<DashboardLayout />}>
                <Route path="/student" element={<StudentDashboard />} />
                <Route path="/student/my-courses" element={<MyCourses />} />
                <Route path="/student/progress" element={<StudentProgress />} />
                <Route path="/student/certificates" element={<Certificates />} />
                <Route path="/student/assignments/:assignmentId?" element={<StudentAssignmentView />} />
                <Route path="/student/course-player" element={<CoursePlayer />} />
                <Route path="/student/course-player/:courseId" element={<CoursePlayer />} />
              </Route>

              {/* Teacher dashboard */}
              <Route element={<DashboardLayout />}>
                <Route path="/teacher" element={<TeacherDashboard />} />
                <Route path="/teacher/courses" element={<ManageCourses />} />
                <Route path="/teacher/create" element={<CreateCourse />} />
                <Route path="/teacher/create/:id" element={<CreateCourse />} />
                <Route path="/teacher/courses/:courseId" element={<CourseBuilder />} />
              </Route>

              {/* Admin dashboard */}
              <Route element={<DashboardLayout />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/users" element={<AdminUsers />} />
                <Route path="/admin/content" element={<AdminContent />} />
                <Route path="/admin/reports" element={<AdminReports />} />
              </Route>

              {/* Quiz routes */}
              <Route path="/courses/:id/quizzes/:quizId" element={<TakeQuizPage />} />
              <Route path="/courses/:id/quizzes/:quizId/results" element={<QuizResultsPage />} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
