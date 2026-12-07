import { Routes, Route } from "react-router-dom";

import ProtectedRoute from "./components/routes/ProtectedRoute";
import StudentLayout from "./layouts/StudentLayout";
import TeacherLayout from "./layouts/TeacherLayout";

import Home from "./pages/public/Home";
import Login from "./pages/public/Login";
import CollegeSelect from "./pages/public/CollegeSelect";
import CollegeGate from "./components/routes/CollegeGate";
import Signup from "./pages/public/Signup";

import StudentDashboard from "./pages/student/StudentDashboard";
import StudentSubjects from "./pages/student/Subjects";
import SubjectDetails from "./pages/student/SubjectDetails";
import StudyMaterial from "./pages/student/StudyMaterial";
import Summary from "./pages/student/Summary";
import Questions from "./pages/student/Questions";
import QuizList from "./pages/student/QuizList";
import QuizAttempt from "./pages/student/QuizAttempt";
import QuizResult from "./pages/student/QuizResult";

import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import TeacherSubjects from "./pages/teacher/Subjects";
import TeacherMaterial from "./pages/teacher/Material";
import CreateQuiz from "./pages/teacher/CreateQuiz";
import MyQuizzes from "./pages/teacher/MyQuizzes";
import QuizPreview from "./pages/teacher/QuizPreview";

import HelpBot from "./components/common/HelpBot";
import ForgotPassword from "./pages/public/ForgotPassword";
import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Calendar from "./pages/shared/Calendar";
import StudyTimer from "./pages/student/StudyTimer";
import Flashcards from "./pages/student/Flashcards";
import Insights from "./pages/student/Insights";
import QuestionBank from "./pages/teacher/QuestionBank";
import ClassList from "./pages/classroom/ClassList";
import ClassRoom from "./pages/classroom/ClassRoom";

import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <>
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<Home />} />
      <Route path="/college" element={<CollegeSelect />} />
      <Route element={<CollegeGate />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>

      {/* Student protected routes */}
      <Route element={<ProtectedRoute allowedRole="student" />}>
        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<StudentDashboard />} />
          <Route path="subjects" element={<StudentSubjects />} />
          <Route path="subjects/:subjectId" element={<SubjectDetails />} />
          <Route path="material" element={<StudyMaterial />} />
          <Route path="summary" element={<Summary />} />
          <Route path="questions" element={<Questions />} />
          <Route path="quiz-list" element={<QuizList />} />
          <Route path="quiz/:quizId" element={<QuizAttempt />} />
          <Route path="result/:quizId" element={<QuizResult />} />
          <Route path="classes" element={<ClassList role="student" />} />
          <Route path="classes/:classId" element={<ClassRoom role="student" />} />
          <Route path="flashcards" element={<Flashcards />} />
          <Route path="timer" element={<StudyTimer />} />
          <Route path="calendar" element={<Calendar role="student" />} />
          <Route path="insights" element={<Insights />} />
        </Route>
      </Route>

      {/* Teacher protected routes */}
      <Route element={<ProtectedRoute allowedRole="teacher" />}>
        <Route path="/teacher" element={<TeacherLayout />}>
          <Route index element={<TeacherDashboard />} />
          <Route path="subjects" element={<TeacherSubjects />} />
          <Route path="material" element={<TeacherMaterial />} />
          <Route path="create-quiz" element={<CreateQuiz />} />
          <Route path="quizzes" element={<MyQuizzes />} />
          <Route path="quizzes/:quizId" element={<QuizPreview />} />
          <Route path="classes" element={<ClassList role="teacher" />} />
          <Route path="classes/:classId" element={<ClassRoom role="teacher" />} />
          <Route path="question-bank" element={<QuestionBank />} />
          <Route path="calendar" element={<Calendar role="teacher" />} />
        </Route>
      </Route>

      {/* College admin routes */}
      <Route element={<ProtectedRoute allowedRole="admin" />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
        </Route>
      </Route>

      {/* Common protected page */}
      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* 404 page */}
      <Route path="*" element={<NotFound />} />
    </Routes>
    <HelpBot />
    </>
  );
}

export default App;