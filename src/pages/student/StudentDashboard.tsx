import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { BookOpen, TrendingUp, Award, Clock, MessageSquare, AlertCircle, ArrowRight } from 'lucide-react';
import StatCard from '@/components/StatCard';
import EmptyState from '@/components/EmptyState';
import LoadingSkeletons from '@/components/LoadingSkeletons';
import { useStudentStats, useEnrollments } from '@/hooks/useApi';
import { useAuth } from '@/contexts/AuthContext';
import ProgressDashboard from '@/components/ProgressDashboard';
import CertificateSystem from '@/components/CertificateSystem';
import DiscussionForum from '@/components/DiscussionForum';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch dashboard data using custom hooks
  const { data: stats, loading: statsLoading, error: statsError } = useStudentStats();
  const { data: enrollments, loading: enrollmentsLoading, error: enrollmentsError } = useEnrollments();

  const isLoading = statsLoading || enrollmentsLoading;
  const error = statsError || enrollmentsError;

  // Get in-progress courses (progress > 0 and < 100)
  const inProgressCourses = enrollments?.filter(e => (e.progress || 0) > 0 && (e.progress || 0) < 100) || [];
  const completedCourses = enrollments?.filter(e => (e.progress || 0) === 100) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.username || 'Student'}!</h1>
        <p className="text-muted-foreground">Track your progress and continue learning</p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="courses">Courses</TabsTrigger>
          <TabsTrigger value="progress">Progress</TabsTrigger>
          <TabsTrigger value="certificates">Certificates</TabsTrigger>
          <TabsTrigger value="forum">Forum</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6 mt-6">
          {isLoading ? (
            <LoadingSkeletons.DashboardCards />
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  title="Enrolled Courses"
                  value={stats?.enrolled || 0}
                  icon={BookOpen}
                  description="Active enrollments"
                />
                <StatCard
                  title="In Progress"
                  value={stats?.inProgress || inProgressCourses.length}
                  icon={TrendingUp}
                  description="Currently studying"
                />
                <StatCard
                  title="Completed"
                  value={stats?.completed || completedCourses.length}
                  icon={Award}
                  description="Finished courses"
                />
                <StatCard
                  title="Certificates"
                  value={stats?.certificates || 0}
                  icon={Clock}
                  description="Earned certificates"
                />
              </div>

              <div>
                <h2 className="text-xl font-semibold mb-4">Continue Learning</h2>
                {enrollmentsLoading ? (
                  <LoadingSkeletons.CourseGrid />
                ) : inProgressCourses.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {inProgressCourses.slice(0, 3).map((enrollment: any) => (
                      <Card
                        key={enrollment.id}
                        className="cursor-pointer hover:shadow-lg transition-all group"
                        onClick={() => {
                          const courseId = enrollment.course?.id || enrollment.courseId;
                          if (courseId) {
                            setSelectedCourseId(courseId);
                            setActiveTab('progress');
                          }
                        }}
                      >
                        {enrollment.course?.thumbnail && (
                          <img
                            src={enrollment.course.thumbnail}
                            alt={enrollment.course?.title}
                            className="w-full h-40 object-cover rounded-t-lg"
                          />
                        )}
                        <CardContent className="p-4">
                          <CardTitle className="text-base mb-2 group-hover:text-primary transition-colors line-clamp-2">
                            {enrollment.course?.title || 'Untitled Course'}
                          </CardTitle>
                          <CardDescription className="text-sm mb-3">
                            {enrollment.course?.instructor || 'Unknown Instructor'}
                          </CardDescription>
                          <div className="space-y-2">
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-muted-foreground">Progress</span>
                              <span className="font-semibold">{enrollment.progress || 0}%</span>
                            </div>
                            <Progress value={enrollment.progress || 0} className="h-2" />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={BookOpen}
                    title="No Courses In Progress"
                    description="Start learning by enrolling in a course"
                    action={{
                      label: 'Explore Courses',
                      onClick: () => navigate('/courses'),
                    }}
                  />
                )}
              </div>
            </>
          )}
        </TabsContent>

        {/* Courses Tab */}
        <TabsContent value="courses" className="mt-6">
          {enrollmentsLoading ? (
            <LoadingSkeletons.CourseGrid />
          ) : enrollments && enrollments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {enrollments.map((enrollment: any) => (
                <Card
                  key={enrollment.id}
                  className="hover:shadow-lg transition-shadow"
                >
                  {enrollment.course?.thumbnail && (
                    <img
                      src={enrollment.course.thumbnail}
                      alt={enrollment.course?.title}
                      className="w-full h-40 object-cover rounded-t-lg"
                    />
                  )}
                  <CardContent className="p-4 space-y-3">
                    <div>
                      <CardTitle className="text-base line-clamp-2">
                        {enrollment.course?.title || 'Untitled'}
                      </CardTitle>
                      <CardDescription>
                        {enrollment.course?.instructor || 'Unknown'}
                      </CardDescription>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {enrollment.course?.modules?.length || 0} modules
                      </span>
                      <span className="text-muted-foreground">
                        {enrollment.progress || 0}% complete
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        const courseId = enrollment.course?.id || enrollment.courseId;
                        if (courseId) navigate(`/student/course-player/${courseId}`);
                      }}
                    >
                      <ArrowRight className="h-4 w-4 mr-2" />
                      {enrollment.progress === 100 ? 'Review' : 'Continue'}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={BookOpen}
              title="No Courses Enrolled"
              description="Browse available courses and enroll to get started"
              action={{
                label: 'Browse Courses',
                onClick: () => navigate('/courses'),
              }}
            />
          )}
        </TabsContent>

        {/* Progress Tab */}
     <TabsContent value="progress" className="mt-6">
  {selectedCourseId && user?.id ? (
    <ProgressDashboard courseId={selectedCourseId} />
  ) : enrollments && enrollments.length > 0 ? (
    <div className="space-y-4">
      <p className="text-muted-foreground mb-4">Select a course to view detailed progress</p>
      <div className="grid grid-cols-1 gap-2">
        {enrollments.map((enrollment: any) => (
          <Card
            key={enrollment.id}
            className="cursor-pointer hover:shadow-md transition-shadow p-4"
            onClick={() => {
              const courseId = enrollment.course?.id || enrollment.courseId;
              if (courseId) setSelectedCourseId(courseId);
            }}
          >
            <div className="flex justify-between items-center">
              <div className="flex-1">
                <p className="font-semibold">{enrollment.course?.title || 'Untitled'}</p>
                <p className="text-sm text-muted-foreground">Progress: {enrollment.progress || 0}%</p>
              </div>
              <Progress value={enrollment.progress || 0} className="w-32 h-2" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  ) : (
    <EmptyState
      title="No Progress Data"
      description="Enroll in a course to start tracking your progress"
      action={{
        label: 'Browse Courses',
        onClick: () => navigate('/courses'),
      }}
    />
  )}
</TabsContent>

        {/* Certificates Tab */}
        <TabsContent value="certificates" className="mt-6">
          {user?.id ? (
            <CertificateSystem 
              courseId={selectedCourseId} 
              userId={user.id} 
              isTeacher={false} 
            />
          ) : (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>Unable to load certificates. Please try again later.</AlertDescription>
            </Alert>
          )}
        </TabsContent>

        {/* Forum Tab */}
        <TabsContent value="forum" className="mt-6">
          {user?.id ? (
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <MessageSquare className="h-5 w-5" />
                  <h2 className="text-lg font-semibold">Discussion Forum</h2>
                </div>
                {selectedCourseId ? (
                  <DiscussionForum courseId={selectedCourseId} userId={user.id} />
                ) : enrollments && enrollments.length > 0 ? (
                  <div className="space-y-4">
                    <p className="text-muted-foreground">Select a course to view forum discussions</p>
                    <div className="grid grid-cols-1 gap-2">
                      {enrollments.map((enrollment: any) => (
                        <Button
                          key={enrollment.id}
                          variant="outline"
                          className="justify-start"
                          onClick={() => {
                            const courseId = enrollment.course?.id || enrollment.courseId;
                            if (courseId) setSelectedCourseId(courseId);
                          }}
                        >
                          {enrollment.course?.title || 'Untitled Course'}
                        </Button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <EmptyState
                    title="No Courses Available"
                    description="Enroll in a course to access the forum"
                    action={{
                      label: 'Browse Courses',
                      onClick: () => navigate('/courses'),
                    }}
                  />
                )}
              </CardContent>
            </Card>
          ) : (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>Unable to access forum. Please log in again.</AlertDescription>
            </Alert>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default StudentDashboard;