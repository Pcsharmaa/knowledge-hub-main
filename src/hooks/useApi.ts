import { useState, useEffect } from 'react';
import { api } from '@/services/api';

export const useApi = <T,>(
  fn: () => Promise<T>,
  deps: any[] = []
) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fn();
      setData(result);
    } catch (err: any) {
      setError(err.message || 'An error occurred');
      console.error('API Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, deps);

  const refetch = () => fetch();

  return { data, loading, error, refetch };
};

export const useCourses = (params?: { category?: string; level?: string; search?: string }) => {
  return useApi(() => api.getCourses(params), [params?.category, params?.level, params?.search]);
};

export const useEnrollments = () => {
  return useApi(() => api.getEnrollments());
};

export const useStudentStats = () => {
  return useApi(() => api.getStudentStats());
};

export const useTeacherStats = () => {
  return useApi(() => api.getTeacherStats());
};

export const useAdminStats = () => {
  return useApi(() => api.getAdminStats());
};

export const useUsers = (role?: string) => {
  return useApi(() => api.getUsers(role), [role]);
};

export const useQuizzes = (courseId?: string) => {
  return useApi(
    () => (courseId ? api.getQuizzes(courseId) : api.getAllQuizzes()),
    [courseId]
  );
};

export const useCourseProgress = (courseId: string, studentId?: string) => {
  return useApi(() => api.getCourseProgress(courseId, studentId), [courseId, studentId]);
};

export const useNotifications = () => {
  return useApi(() => api.getNotifications());
};

export default useApi;
