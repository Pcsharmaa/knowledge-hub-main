import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Enrollment } from '@/types/models';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useRole } from '@/contexts/AuthContext';

const StudentProgress = () => {
  const role = useRole();
  if (role !== 'student') return <div>Access Denied</div>;

  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  useEffect(() => { api.getEnrollments().then(setEnrollments); }, []);

  const avgProgress = enrollments.length ? Math.round(enrollments.reduce((a, e) => a + e.progress, 0) / enrollments.length) : 0;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-6">Learning Progress</h1>
      <Card className="mb-8">
        <CardContent className="p-6 text-center">
          <div className="text-4xl font-display font-bold text-primary mb-2">{avgProgress}%</div>
          <p className="text-muted-foreground text-sm">Overall Progress</p>
          <Progress value={avgProgress} className="mt-4 h-3 max-w-md mx-auto" />
        </CardContent>
      </Card>
      <div className="space-y-4">
        {enrollments.map(e => (
          <Card key={e.id}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-2">
                <CardTitle className="font-display text-base">{e.course?.title}</CardTitle>
                <span className="text-sm font-medium">{e.progress}%</span>
              </div>
              <Progress value={e.progress} className="h-2" />
              <p className="text-xs text-muted-foreground mt-2">{e.progress === 100 ? '✅ Completed' : '📚 In progress'}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default StudentProgress;
