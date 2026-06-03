import { useState, useEffect } from 'react';
import { api } from '@/services/api';
import { DashboardStats, Course, Quiz } from '@/types/models';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BookOpen, Users, DollarSign, TrendingUp, Plus, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import QuizBuilder from '@/components/QuizBuilder';
import GradingInterface from '@/components/GradingInterface';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Link } from 'react-router-dom';
import { useTeacherStats, useCourses, useQuizzes } from '@/hooks/useApi';

const TeacherDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showQuizForm, setShowQuizForm] = useState(false);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  
  // Use custom hooks for data fetching
  const { 
    data: stats, 
    loading: statsLoading, 
    error: statsError,
    refetch: refetchStats 
  } = useTeacherStats();
  
  const { 
    data: courses, 
    loading: coursesLoading, 
    error: coursesError,
    refetch: refetchCourses 
  } = useCourses();
  
  const { 
    data: quizzes, 
    loading: quizzesLoading, 
    refetch: refetchQuizzes 
  } = useQuizzes();
  
  const loading = statsLoading || coursesLoading;
  const error = statsError || coursesError;

  // Generate mock revenue data when stats change
  useEffect(() => {
    if (stats?.totalRevenue) {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
      const mockRevenue = months.map((month) => ({
        month,
        revenue: Math.floor(Math.random() * 30000) + 10000,
      }));
      setRevenueData(mockRevenue);
    }
  }, [stats?.totalRevenue]);

  // Refetch quizzes when tab changes to 'quizzes'
  useEffect(() => {
    if (activeTab === 'quizzes') {
      refetchQuizzes();
    }
  }, [activeTab, refetchQuizzes]);

  const handleDeleteQuiz = async (quizId: string | number) => {
    if (confirm('Are you sure? This cannot be undone.')) {
      try {
        await api.deleteQuiz(String(quizId));
        await refetchQuizzes(); // Refresh the quiz list
      } catch (err) {
        console.error('Failed to delete quiz:', err);
      }
    }
  };

  if (loading && activeTab === 'overview') {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error && activeTab === 'overview') {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  const statCards = [
    { icon: BookOpen, label: 'Total Courses', value: stats?.totalCourses || 0, color: 'text-info' },
    { icon: Users, label: 'Total Students', value: stats?.totalStudents?.toLocaleString() || '0', color: 'text-success' },
    { icon: DollarSign, label: 'Total Revenue', value: `$${(stats?.totalRevenue || 0).toLocaleString()}`, color: 'text-accent' },
    { icon: TrendingUp, label: 'Completion Rate', value: `${stats?.completionRate || 0}%`, color: 'text-primary' },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-6">Teacher Dashboard</h1>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="courses">Courses</TabsTrigger>
          <TabsTrigger value="quizzes">Quizzes</TabsTrigger>
          <TabsTrigger value="grading">Grading</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((s, i) => (
              <Card key={i}>
                <CardContent className="p-5 flex items-center gap-4">
                  <s.icon className={`h-8 w-8 ${s.color}`} />
                  <div>
                    <div className="text-2xl font-display font-bold">{s.value}</div>
                    <div className="text-sm text-muted-foreground">{s.label}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardContent className="p-6">
              <CardTitle className="font-display text-lg mb-4">Revenue Overview</CardTitle>
              {revenueData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="revenue" fill="hsl(222, 65%, 22%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-10 text-muted-foreground">No data available</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Courses Tab */}
        <TabsContent value="courses" className="space-y-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-display text-xl font-semibold">Your Courses</h2>
            <Link to="/teacher/create">
              <Button size="sm" className="gap-2">
                <Plus className="h-4 w-4" /> Create Course
              </Button>
            </Link>
          </div>

          {coursesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <div className="w-full h-32 bg-muted animate-pulse rounded mb-3"></div>
                    <div className="h-4 bg-muted animate-pulse rounded mb-2"></div>
                    <div className="h-3 bg-muted animate-pulse rounded mb-3"></div>
                    <div className="flex justify-between mb-3">
                      <div className="h-3 bg-muted animate-pulse rounded w-16"></div>
                      <div className="h-3 bg-muted animate-pulse rounded w-12"></div>
                    </div>
                    <div className="h-8 bg-muted animate-pulse rounded"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : courses && courses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {courses.map(c => (
                <Card key={c.courseId || c.id}>
                  <CardContent className="p-4">
                    {c.thumbnail && (
                      <img 
                        src={c.thumbnail} 
                        alt={c.title} 
                        className="w-full h-32 object-cover rounded mb-3" 
                      />
                    )}
                    <CardTitle className="font-display text-sm mb-2 line-clamp-2">{c.title}</CardTitle>
                    <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                      {c.description || 'No description'}
                    </p>
                    <div className="flex justify-between text-xs text-muted-foreground mb-3">
                      <span>{c.studentsCount || 0} students</span>
                      <span>${c.price || 0}</span>
                    </div>
                    <div className="flex gap-2">
                      <Link to={`/teacher/courses/${c.courseId || c.id}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full">Edit</Button>
                      </Link>
                      <Link to={`/teacher/courses/${c.courseId || c.id}/manage`} className="flex-1">
                        <Button size="sm" className="w-full">Manage</Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                No courses yet. <Link to="/teacher/create" className="text-primary hover:underline">Create your first course</Link>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Quizzes Tab */}
        <TabsContent value="quizzes" className="space-y-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-display text-xl font-semibold">Quizzes</h2>
            <Button size="sm" onClick={() => setShowQuizForm(true)} className="gap-2">
              <Plus className="h-4 w-4" /> Create Quiz
            </Button>
          </div>

          {showQuizForm && (
            <Card className="mb-6 border-primary">
              <CardContent className="p-6">
                <QuizBuilder 
                  onClose={() => {
                    setShowQuizForm(false);
                    refetchQuizzes();
                  }} 
                />
              </CardContent>
            </Card>
          )}

          {quizzesLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <div className="h-5 bg-muted animate-pulse rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-muted animate-pulse rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : quizzes && quizzes.length > 0 ? (
            <div className="space-y-2">
              {quizzes.map(quiz => (
                <Card key={quiz.id}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold">{quiz.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {quiz.questions?.length || 0} questions • {quiz.totalPoints || 0} points
                      </p>
                      {quiz.courseId && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Course: {quiz.courseId}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Link to={`/teacher/quizzes/${quiz.id}`}>
                        <Button variant="outline" size="sm">Edit</Button>
                      </Link>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleDeleteQuiz(quiz.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                No quizzes yet. Create one to get started!
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Grading Tab */}
        <TabsContent value="grading">
          <GradingInterface />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TeacherDashboard;