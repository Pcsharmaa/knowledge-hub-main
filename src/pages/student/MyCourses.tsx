import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Enrollment } from '@/types/models';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useRole } from '@/contexts/AuthContext';

const MyCourses = () => {
  const role = useRole();
  if (role !== 'student') return <div>Access Denied</div>;

  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const navigate = useNavigate();

  useEffect(() => { api.getEnrollments().then(setEnrollments); }, []);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-6">My Courses</h1>
      {enrollments.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-muted-foreground mb-4">You haven't enrolled in any courses yet.</p>
          <Button onClick={() => navigate('/courses')}>Browse Courses</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {enrollments.map(e => (
            <Card key={e.id} className="overflow-hidden cursor-pointer hover:shadow-elevated transition-shadow" onClick={() => navigate(`/courses/${e.courseId}`)}>
              {e.course && <img src={e.course.thumbnail} alt="" className="w-full h-40 object-cover" />}
              <CardContent className="p-5">
                <CardTitle className="font-display text-base mb-2">{e.course?.title}</CardTitle>
                <div className="flex items-center gap-3 mb-2">
                  <Progress value={e.progress} className="flex-1 h-2" />
                  <span className="text-sm font-medium">{e.progress}%</span>
                </div>
                <p className="text-xs text-muted-foreground">Enrolled {new Date(e.enrolledAt).toLocaleDateString()}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCourses;
