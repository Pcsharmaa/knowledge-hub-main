import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { api } from '@/services/api';
import { CourseProgress, LessonProgress } from '@/types/models';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { BookOpen, CheckCircle, Clock, TrendingUp } from 'lucide-react';

interface ProgressDashboardProps {
  courseId: string;
  studentId?: string;
}

export const ProgressDashboard = ({
  courseId,
  studentId,
}: ProgressDashboardProps) => {
  const [progress, setProgress] = useState<CourseProgress | null>(null);
  const [lessonProgress, setLessonProgress] = useState<LessonProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProgress();
  }, [courseId, studentId]);

  const loadProgress = async () => {
    setLoading(true);
    setError(null);
    try {
      const progressData = await api.getCourseProgress(courseId, studentId);
      setProgress(progressData);
      // Load lesson progress would go here
      // setLessonProgress(await api.getLessonProgress(...));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load progress');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          Loading progress data...
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-destructive/20">
        <CardContent className="py-12 text-center text-destructive">
          {error}
        </CardContent>
      </Card>
    );
  }

  if (!progress) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          No progress data available
        </CardContent>
      </Card>
    );
  }

  const mockChartData = [
    { name: 'Week 1', progress: 20, assignments: 1 },
    { name: 'Week 2', progress: 35, assignments: 2 },
    { name: 'Week 3', progress: 55, assignments: 3 },
    { name: 'Week 4', progress: 75, assignments: 4 },
    { name: 'Week 5', progress: 90, assignments: 5 },
  ];

  const getGradeColor = (grade?: number) => {
    if (!grade) return 'text-muted-foreground';
    if (grade >= 90) return 'text-green-600';
    if (grade >= 80) return 'text-blue-600';
    if (grade >= 70) return 'text-yellow-600';
    return 'text-destructive';
  };

  return (
    <div className="space-y-6">
      {/* Overall Progress */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{progress.progressPercentage}%</div>
            <Progress value={progress.progressPercentage} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Lessons Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{progress.lessonsCompleted}</div>
            <p className="text-xs text-muted-foreground mt-1">lessons viewed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Assignments Submitted</CardTitle>
              <BookOpen className="h-4 w-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{progress.assignmentsSubmitted}</div>
            <p className="text-xs text-muted-foreground mt-1">assignments sent</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Current Grade</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getGradeColor(progress.currentGrade)}`}>
              {progress.currentGrade ? `${progress.currentGrade.toFixed(1)}%` : 'N/A'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">based on graded work</p>
          </CardContent>
        </Card>
      </div>

      {/* Progress Over Time Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Progress Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={mockChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="progress" 
                stroke="#3b82f6" 
                dot={{ fill: '#3b82f6' }}
                name="Course Progress (%)"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Assignments vs Lessons Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={mockChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="assignments" fill="#f59e0b" name="Assignments Completed" />
              <Bar dataKey="progress" fill="#10b981" name="Progress (%)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Detailed Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Statistics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="p-3 bg-secondary rounded-lg">
              <p className="text-xs text-muted-foreground">Lessons Viewed</p>
              <p className="text-lg font-semibold mt-1">{progress.lessonsCompleted}</p>
            </div>

            <div className="p-3 bg-secondary rounded-lg">
              <p className="text-xs text-muted-foreground">Assignments Submitted</p>
              <p className="text-lg font-semibold mt-1">{progress.assignmentsSubmitted}</p>
            </div>

            <div className="p-3 bg-secondary rounded-lg">
              <p className="text-xs text-muted-foreground">Graded Assignments</p>
              <p className="text-lg font-semibold mt-1">{progress.assignmentsGraded}</p>
            </div>

            <div className="p-3 bg-secondary rounded-lg">
              <p className="text-xs text-muted-foreground">Pending Review</p>
              <p className="text-lg font-semibold mt-1">{progress.assignmentsSubmitted - progress.assignmentsGraded}</p>
            </div>

            <div className="p-3 bg-secondary rounded-lg">
              <p className="text-xs text-muted-foreground">Enrolled Since</p>
              <p className="text-sm font-semibold mt-1">{new Date(progress.enrolledAt).toLocaleDateString()}</p>
            </div>

            <div className="p-3 bg-secondary rounded-lg">
              <p className="text-xs text-muted-foreground">Last Active</p>
              <p className="text-sm font-semibold mt-1">
                {progress.lastActivityAt ? new Date(progress.lastActivityAt).toLocaleDateString() : 'No activity'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Achievement Milestones */}
      <Card>
        <CardHeader>
          <CardTitle>Milestones</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { label: '25% Complete', value: progress.progressPercentage, achieved: progress.progressPercentage >= 25 },
              { label: '50% Complete', value: progress.progressPercentage, achieved: progress.progressPercentage >= 50 },
              { label: '75% Complete', value: progress.progressPercentage, achieved: progress.progressPercentage >= 75 },
              { label: 'Course Completed', value: progress.progressPercentage, achieved: progress.progressPercentage === 100 },
            ].map((milestone, idx) => (
              <div key={idx} className="flex items-center gap-3 p-2">
                <div className={`h-6 w-6 rounded-full flex items-center justify-center ${
                  milestone.achieved ? 'bg-green-100' : 'bg-secondary'
                }`}>
                  {milestone.achieved && <CheckCircle className="h-4 w-4 text-green-600" />}
                </div>
                <p className="text-sm font-medium">{milestone.label}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProgressDashboard;
