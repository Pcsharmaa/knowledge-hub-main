export interface User {
  id: string;
  username?: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  role: 'student' | 'teacher' | 'admin';
  createdAt: string;
  bio?: string;
  department?: string;
  institution?: string;
}

export interface Course {
  id?: string;
  courseId: string;
  title: string;
  description?: string;
  fullDescription: string;
  shortDescription: string;
  thumbnail: string;
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  price: number;
  rating: number;
  studentsCount: number;
  duration: string;
  instructor: { id: string; name: string; avatar: string };
  chapters: Chapter[];
  createdAt: string;
  published: boolean;
  instructorId: string;
  totalLessons?: number;
  totalAssignments?: number;
}

export interface Chapter {
  chapterId: number;
  courseId: number;

  chapterTitle: string;
  description?: string;

  orderNo: number;
  isLocked: boolean;

  lessons: Lesson[];
  assignments: Assignment[];
}

export interface Lesson {
  lessonId: number;
  courseId: number;
  chapterId: number;

  title: string;
  description?: string;

  videoUrl?: string;

  duration: number;
  orderNo?: number | null;

  assignments?: Assignment[];
}


// export interface Assignment {
//   id: string;
//   chapterId: string;
//   title: string;
//   description: string;
//   instructions: string;
//   dueDate: string;
//   totalPoints: number;
//   attachmentUrl?: string;
//   type: 'submit_file' | 'submit_text' | 'multiple_choice' | 'quiz';
//   createdAt: string;
// }

export interface Assignment {
  id: number;

  lessonId?: number;
  chapterId: number;

  title: string;
  description: string;
  instructions: string;

  type: string;

  totalPoints: number;
  dueDate: string;

  attachmentUrl?: string;
}

export interface StudentAssignment {
  id: string;
  assignmentId: string;
  studentId: string;
  submissionDate?: string;
  submissionContent?: string;
  submissionFile?: string;
  score?: number;
  feedback?: string;
  status: 'pending' | 'submitted' | 'graded';
}

export interface Enrollment {
  id: string;
  courseId: string;
  userId: string;
  progress: number;
  enrolledAt: string;
  course?: Course;
}

export interface Payment {
  id: string;
  userId: string;
  courseId: string;
  amount: number;
  status: 'completed' | 'pending' | 'failed';
  date: string;
  method: string;
}

export interface Certificate {
  id: string;
  courseId: string;
  courseName: string;
  userId: string;
  issuedAt: string;
  certificateUrl: string;
}

export interface DashboardStats {
  totalCourses: number;
  totalStudents: number;
  totalRevenue: number;
  completionRate: number;
}

// 📋 Quiz System
export interface Quiz {
  id: number;
  chapterId?: number;
  courseId: number;


  title: string;
  description?: string;

  totalPoints: number;
  passingScore: number;
  timeLimit?: number;
  attempts: number;

  questions: QuizQuestion[];
  options: QuizOption[];

  createdAt?: string;
}

export interface QuizOption {
  optionId: number;
  questionId: number;
  optionKey: string;
  optionText: string;
  isCorrect: boolean;
  orderNo: number;
}
export interface QuizQuestion {
  tempId?: string;

  id: number;
  quizId: number;
  options: string[];

  text: string;
  type: string;

  correctAnswer: string;
  points: number;
  order: number;
}

export interface StudentQuizSubmission {
  id: string;
  quizId: string;
  studentId: string;
  answers: { questionId: string; answer: string | string[] }[];
  score: number;
  passed: boolean;
  submittedAt: string;
  timeSpent: number; // in seconds
}

// 📊 Progress Tracking
export interface LessonProgress {
  id: string;
  lessonId: string;
  studentId: string;
  completed: boolean;
  viewedAt?: string;
  completedAt?: string;
  watchedDuration?: number; // in seconds for videos
}

export interface CourseProgress {
  id: string;
  courseId: string;
  studentId: string;
  progressPercentage: number;
  lessonsCompleted: number;
  assignmentsSubmitted: number;
  assignmentsGraded: number;
  currentGrade?: number;
  enrolledAt: string;
  lastActivityAt?: string;
}

// 💬 Discussion Forum
export interface ForumPost {
  id: string;
  courseId: string;
  chapterId?: string;
  authorId: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
  replies: ForumComment[];
  views: number;
  isPinned: boolean;
}

export interface ForumComment {
  id: string;
  postId: string;
  authorId: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
  likes: number;
  isAnswer?: boolean; // Mark as best answer
}

// 🔔 Notifications
export interface Notification {
  id: string;
  userId: string;
  type: 'assignment' | 'grade' | 'forum' | 'announcement' | 'achievement';
  title: string;
  message: string;
  relatedId?: string; // Reference to assignment, post, etc.
  read: boolean;
  createdAt: string;
}

// 🏆 Certificate Generation
export interface CertificateTemplate {
  id: string;
  courseId: string;
  title: string;
  description: string;
  minimumPassingScore: number;
  template: string; // HTML template for certificate
  issuerName: string;
  createdAt: string;
}
