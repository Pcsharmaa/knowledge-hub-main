import { Course, User, Enrollment, Payment, Certificate, DashboardStats, Quiz, StudentQuizSubmission, CourseProgress, LessonProgress, ForumPost, ForumComment, Notification, CertificateTemplate, StudentAssignment } from '@/types/models';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://localhost:44327/api";

const request = async (endpoint: string, options: RequestInit = {}) => {
  const token = localStorage.getItem("auth_token");

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(error || "API Error");
  }

  return res.json();
};

// ---- RESPONSE MAPPERS ----
const mapCourseResponse = (data: any): Course => {
  return {
    ...data,
    courseId: data.courseId || data.id,
    id: data.id || data.courseId,
    modules: (data.modules || data.chapters || []).map((chapter: any) => ({
      ...chapter,
      moduleId: chapter.chapterId || chapter.moduleId || chapter.id,
      id: chapter.id || chapter.chapterId || chapter.moduleId,
      title: chapter.chapterTitle || chapter.title,
      lessons: (chapter.lessons || []).map((lesson: any) => ({
        ...lesson,
        lessonId: lesson.lessonId || lesson.id,
        moduleId: chapter.chapterId || chapter.moduleId || chapter.id,
      })),
    })),
  };
};

// ---- API SERVICE ----
export const api = {
  // 🔐 Auth
  async login(email: string, password: string): Promise<{ user: User; token: string; refreshToken: string }> {
    const data = await request("/Auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    const user: User = {
      id: data.userId?.toString() || data.id?.toString() || '',
      username: data.username,
      email: data.email || email,
      firstName: data.firstName || data.username || '',
      lastName: data.lastName || '',
      avatar: data.avatar,
      role: (data.role?.toLowerCase() as 'admin' | 'teacher' | 'student') || 'student',
      createdAt: data.createdAt || new Date().toISOString(),
    };

    return {
      user,
      token: data.accessToken || data.token || '',
      refreshToken: data.refreshToken || ''
    };
  },

  async register(data: { username: string; email: string; password: string; firstName: string; lastName: string; role: string }): Promise<{ user: User; token: string; refreshToken: string }> {
    const roleIdMap: Record<string, number> = {
      admin: 1,
      teacher: 3,
      student: 2,
    };

    await request("/Auth/register", {
      method: "POST",
      body: JSON.stringify({
        username: data.username,
        email: data.email,
        password: data.password,
        roleId: roleIdMap[data.role?.toLowerCase()] ?? 2,
      }),
    });

    return this.login(data.email, data.password);
  },

  async refresh(refreshToken: string) {
    const res = await request("/Auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    });

    return {
      token: res.accessToken,
      refreshToken: res.refreshToken,
      expiresIn: res.expiresIn
    };
  },

  async revoke(refreshToken: string) {
    return request("/Auth/revoke", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    });
  },

  async getProfile(): Promise<User> {
    return request("/Auth/me");
  },

  // 📚 Courses
  // async getCourses(params?: { category?: string; level?: string; search?: string }): Promise<Course[]> {
  //   const query = params ? `?${new URLSearchParams(params as any).toString()}` : "";
  //   return request(`/courses${query}`);
  // },

async getCourses(params?: { category?: string; level?: string; search?: string }): Promise<Course[]> {
  const query = params
    ? `?${new URLSearchParams(
        Object.fromEntries(
          Object.entries(params).filter(([_, value]) => value !== undefined)
        )
      ).toString()}`
    : "";
  const courses = await request(`/courses${query}`);
  return Array.isArray(courses) ? courses.map(mapCourseResponse) : [];
},

  async getCourse(id: string): Promise<Course> {
    const data = await request(`/courses/${id}`);
    return mapCourseResponse(data);
  },

  async createCourse(data: Partial<Course>): Promise<Course> {
    return request(`/courses`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async updateCourse(id: string, data: Partial<Course>): Promise<Course> {
    return request(`/courses/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async deleteCourse(id: string): Promise<void> {
    return request(`/courses/${id}`, {
      method: "DELETE",
    });
  },

  // 🎓 Enrollments
  async getEnrollments(): Promise<Enrollment[]> {
    return request(`/enrollments`);
  },

  async enrollCourse(courseId: string): Promise<Enrollment> {
    return request(`/enrollments`, {
      method: "POST",
      body: JSON.stringify({ courseId }),
    });
  },

  // 💳 Payments
  async getPayments(): Promise<Payment[]> {
    return request(`/payments`);
  },

  async processPayment(data: { courseId: string; amount: number; method: string }): Promise<Payment> {
    return request(`/payments`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  //  Dashboard
  async getStudentStats(): Promise<{ enrolled: number; completed: number; inProgress: number; certificates: number }> {
    return request(`/dashboard/student`);
  },

  async getTeacherStats(): Promise<DashboardStats> {
    return request(`/dashboard/teacher`);
  },

  async getAdminStats(): Promise<DashboardStats & { totalUsers: number; pendingRequests: number }> {
    return request(`/dashboard/admin`);
  },

  // 👥 Users
  async getUsers(role?: string): Promise<User[]> {
    const endpoint = role ? `/users?role=${role}` : `/users`;
    return request(endpoint);
  },

  async getUser(userId: string): Promise<User> {
    return request(`/users/${userId}`);
  },

  async updateUser(userId: string, data: Partial<User>): Promise<User> {
    return request(`/users/${userId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async deleteUser(userId: string): Promise<void> {
    return request(`/users/${userId}`, {
      method: "DELETE",
    });
  },

  // � Chapters
  async createChapter(courseId: string, data: any) {
    return request(`/courses/${courseId}/chapters`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async updateChapter(courseId: string, chapterId: string, data: any) {
    return request(`/courses/${courseId}/chapters/${chapterId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async deleteChapter(courseId: string, chapterId: string) {
    return request(`/courses/${courseId}/chapters/${chapterId}`, {
      method: "DELETE",
    });
  },

  // 📝 Lessons
  async createLesson(courseId: string, moduleId: string, data: any) {
    return request(`/courses/${courseId}/chapters/${moduleId}/lessons`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async updateLesson(courseId: string, moduleId: string, lessonId: string, data: any) {
    return request(`/courses/${courseId}/chapters/${moduleId}/lessons/${lessonId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async deleteLesson(courseId: string, moduleId: string, lessonId: string) {
    return request(`/courses/${courseId}/chapters/${moduleId}/lessons/${lessonId}`, {
      method: "DELETE",
    });
  },

  // 📋 Assignments
  async createAssignment(courseId: string, chapterId: string, data: any) {
    return request(`/courses/${courseId}/chapters/${chapterId}/assignments`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async updateAssignment(courseId: string, chapterId: string, assignmentId: string, data: any) {
    return request(`/courses/${courseId}/chapters/${chapterId}/assignments/${assignmentId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async deleteAssignment(courseId: string, chapterId: string, assignmentId: string) {
    return request(`/courses/${courseId}/chapters/${chapterId}/assignments/${assignmentId}`, {
      method: "DELETE",
    });
  },

  async getAssignments(courseId: string) {
    return request(`/courses/${courseId}/assignments`);
  },

  async submitAssignment(assignmentId: string, submissionData: any) {
    return request(`/assignments/${assignmentId}/submit`, {
      method: "POST",
      body: JSON.stringify(submissionData),
    });
  },


  // �🔍 Search
  async search(query: string): Promise<{ courses: Course[] }> {
    return request(`/search?q=${encodeURIComponent(query)}`);
  },

async uploadFile(
  file: File, 
  fileType: 'video' | 'document' | 'assignment' | 'submission' | 'thumbnail',
  entityId?: string
): Promise<{ url: string; fileName: string }> {
  const token = localStorage.getItem("auth_token");
  const formData = new FormData();
  formData.append('file', file);
  formData.append('fileType', fileType);
  if (entityId) {
    formData.append('entityId', entityId);
  }

  const res = await fetch(`${BASE_URL}/files/upload`, {
    method: 'POST',
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
    },
    body: formData,
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(error || "Upload failed");
  }

  return res.json();
},






  async uploadVideo(file: File): Promise<{ url: string; fileName: string }> {
    return this.uploadFile(file, 'video');
  },

  async uploadDocument(file: File): Promise<{ url: string; fileName: string }> {
    return this.uploadFile(file, 'document');
  },

  async uploadAssignmentFile(file: File): Promise<{ url: string; fileName: string }> {
    return this.uploadFile(file, 'assignment');
  },


  // 📋 Quiz API
  async createQuiz(data: Partial<Quiz>): Promise<Quiz> {
    return request(`/quizzes`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },


async getQuiz(quizId: string): Promise<Quiz> {
  return request(`/quizzes/${quizId}`);
},

async updateQuiz(quizId: string, data: Partial<Quiz>): Promise<Quiz> {
  return request(`/quizzes/${quizId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
},

async deleteQuiz(quizId: string): Promise<void> {
  return request(`/quizzes/${quizId}`, {
    method: "DELETE",
  });
},

// async getAllQuiz(): Promise<Quiz[]> {
//   return request(`/quizzes`);
// },


async getAllQuizzes(): Promise<Quiz[]> {
  return request(`/quizzes`, {
    method: "GET",
  });
},



  async submitQuizAnswer(quizId: string, submission: Partial<StudentQuizSubmission>): Promise<StudentQuizSubmission> {
    return request(`/quizzes/${quizId}/submit`, {
      method: "POST",
      body: JSON.stringify(submission),
    });
  },

  async getStudentQuizSubmissions(quizId: string, studentId?: string): Promise<StudentQuizSubmission[]> {
    const endpoint = studentId ? `/quizzes/${quizId}/submissions?studentId=${studentId}` : `/quizzes/${quizId}/submissions`;
    return request(endpoint);
  },

  // 📊 Progress Tracking API
  async getCourseProgress(courseId: string, studentId?: string): Promise<CourseProgress> {
    const endpoint = studentId ? `/courses/${courseId}/progress?studentId=${studentId}` : `/courses/${courseId}/progress`;
    return request(endpoint);
  },

  async getLessonProgress(lessonId: string, studentId?: string): Promise<LessonProgress> {
    const endpoint = studentId ? `/lessons/${lessonId}/progress?studentId=${studentId}` : `/lessons/${lessonId}/progress`;
    return request(endpoint);
  },

  async updateLessonProgress(lessonId: string, progress: Partial<LessonProgress>): Promise<LessonProgress> {
    return request(`/lessons/${lessonId}/progress`, {
      method: "PUT",
      body: JSON.stringify(progress),
    });
  },

  async getStudentProgress(studentId: string, courseId: string): Promise<CourseProgress[]> {
    return request(`/students/${studentId}/progress?courseId=${courseId}`);
  },

  // 💬 Forum API
  async getForumPosts(courseId: string, chapterId?: string): Promise<ForumPost[]> {
    const endpoint = chapterId ? `/courses/${courseId}/forum?chapterId=${chapterId}` : `/courses/${courseId}/forum`;
    return request(endpoint);
  },

  async createForumPost(courseId: string, data: Partial<ForumPost>): Promise<ForumPost> {
    return request(`/courses/${courseId}/forum`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async getForumPost(courseId: string, postId: string): Promise<ForumPost> {
    return request(`/courses/${courseId}/forum/${postId}`);
  },

  async updateForumPost(courseId: string, postId: string, data: Partial<ForumPost>): Promise<ForumPost> {
    return request(`/courses/${courseId}/forum/${postId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async deleteForumPost(courseId: string, postId: string): Promise<void> {
    return request(`/courses/${courseId}/forum/${postId}`, {
      method: "DELETE",
    });
  },

  async addForumComment(courseId: string, postId: string, comment: Partial<ForumComment>): Promise<ForumComment> {
    return request(`/courses/${courseId}/forum/${postId}/comments`, {
      method: "POST",
      body: JSON.stringify(comment),
    });
  },

  async deleteForumComment(courseId: string, postId: string, commentId: string): Promise<void> {
    return request(`/courses/${courseId}/forum/${postId}/comments/${commentId}`, {
      method: "DELETE",
    });
  },

  // 🔔 Notification API
  async getNotifications(filters?: { type?: string; read?: boolean }): Promise<Notification[]> {
    const query = filters ? `?${new URLSearchParams(filters as any).toString()}` : "";
    return request(`/notifications${query}`);
  },

  async markNotificationAsRead(notificationId: string): Promise<Notification> {
    return request(`/notifications/${notificationId}/read`, {
      method: "PUT",
    });
  },

  async markAllNotificationsAsRead(): Promise<void> {
    return request(`/notifications/read-all`, {
      method: "PUT",
    });
  },

  async deleteNotification(notificationId: string): Promise<void> {
    return request(`/notifications/${notificationId}`, {
      method: "DELETE",
    });
  },

  // 🏆 Certificate API
  async getCertificateTemplate(courseId: string): Promise<CertificateTemplate> {
    return request(`/courses/${courseId}/certificate-template`);
  },

  async createCertificateTemplate(courseId: string, data: Partial<CertificateTemplate>): Promise<CertificateTemplate> {
    return request(`/courses/${courseId}/certificate-template`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async generateCertificate(courseId: string, studentId: string): Promise<Certificate> {
    return request(`/courses/${courseId}/generate-certificate`, {
      method: "POST",
      body: JSON.stringify({ studentId }),
    });
  },

  async getCertificates(courseId?: string): Promise<Certificate[]> {
    const endpoint = courseId ? `/certificates?courseId=${courseId}` : `/certificates`;
    return request(endpoint);
  },

  // 📝 Student Assignment Submission API
  async submitAssignmentFile(assignmentId: string, submissionData: any): Promise<StudentAssignment> {
    const token = localStorage.getItem("auth_token");
    const formData = new FormData();
    if (submissionData.file) {
      formData.append('file', submissionData.file);
    }
    if (submissionData.content) {
      formData.append('content', submissionData.content);
    }
    if (submissionData.feedback) {
      formData.append('feedback', submissionData.feedback);
    }

    const res = await fetch(`${BASE_URL}/assignments/${assignmentId}/submit`, {
      method: 'POST',
      headers: {
        Authorization: token ? `Bearer ${token}` : "",
      },
      body: formData,
    });

    if (!res.ok) {
      const error = await res.text();
      throw new Error(error || "Submission failed");
    }

    return res.json();
  },

  async getAssignmentSubmissions(assignmentId: string): Promise<StudentAssignment[]> {
    return request(`/assignments/${assignmentId}/submissions`);
  },

  async getStudentAssignmentSubmission(assignmentId: string, studentId: string): Promise<StudentAssignment> {
    return request(`/assignments/${assignmentId}/submissions/${studentId}`);
  },

  async gradeAssignment(assignmentId: string, studentId: string, gradeData: { score: number; feedback: string }): Promise<StudentAssignment> {
    return request(`/assignments/${assignmentId}/grade/${studentId}`, {
      method: "POST",
      body: JSON.stringify(gradeData),
    });
  },

  async publishLesson(lessonId: string): Promise<void> {
    return request(`/lessons/${lessonId}/publish`, {
      method: "POST",
    });
  },

  async publishAssignment(assignmentId: string): Promise<void> {
    return request(`/assignments/${assignmentId}/publish`, {
      method: "POST",
    });
  },

async updateCoursePublishStatus(
  courseId: string,
): Promise<any> {
  return request(`/courses/${courseId}/publish`, {
    method: "POST",
  });
},

// 📝 Quizzes
  async getQuizzes(courseId: string): Promise<Quiz[]> {
    return request(`/courses/${courseId}/quizzes`);
  },

  // async getQuiz(quizId: string): Promise<Quiz> {
  //   return request(`/quizzes/${quizId}`);
  // },

async getChapterQuizzes(chapterId: string): Promise<Quiz[]> {
  return request(`/Quizzes/chapters/${chapterId}/quizzes`);
},

async getCourseQuizzes(courseId: string): Promise<Quiz[]> {
  return request(`/Quizzes/courses/${courseId}/quizzes`);
},



  async submitQuiz(quizId: string, submissionData: any): Promise<StudentQuizSubmission> {
    return request(`/quizzes/${quizId}/submit`, {
      method: "POST",
      body: JSON.stringify(submissionData),
    });
  },

  async getQuizResults(quizId: string): Promise<StudentQuizSubmission> {
    return request(`/quizzes/${quizId}/results`);
  },




  
};