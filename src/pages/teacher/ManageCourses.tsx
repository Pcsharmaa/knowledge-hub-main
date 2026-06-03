import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Course } from '@/types/models';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Plus, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
const BASE_URL = "https://localhost:44327/";
const ManageCourses = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => { 
    api.getCourses()
      .then(setCourses)
      .catch(error => console.error('Failed to load courses:', error));
  }, []);

  const handleBuildCourse = (id: string) => {
    debugger;
    navigate(`/teacher/courses/${id}`);
  };

  const handleEditCourse = (id: string) => {
    navigate(`/teacher/create/${id}`);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await api.deleteCourse(id);
        setCourses(prev => prev.filter(c => c.courseId !== id));
        toast({ title: 'Success', description: 'Course deleted' });
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to delete course', variant: 'destructive' });
      }
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold">Manage Courses</h1>
        <Button onClick={() => navigate('/teacher/create')} className="gradient-primary text-primary-foreground">
          <Plus className="mr-2 h-4 w-4" /> New Course
        </Button>
      </div>
      <div className="space-y-4">
        {courses.map(c => (
          <Card key={c.courseId}>
            <CardContent className="p-4 flex items-center gap-4">
             <img
  src={`${BASE_URL}${c.thumbnail}`}
  alt=""
  className="w-24 h-16 rounded object-cover hidden sm:block"
/>
              <div className="flex-1 min-w-0">
                <CardTitle className="font-display text-base">{c.title}</CardTitle>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <Badge variant={c.published ? 'default' : 'secondary'}>{c.published ? 'Published' : 'Draft'}</Badge>
                  <span className="text-xs text-muted-foreground">{c.studentsCount} students · ${c.price}</span>
                  <span className="text-xs text-muted-foreground">{c.totalLessons || 0} lessons</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => handleBuildCourse(c.courseId)} className="gap-2">
                  <BookOpen className="h-4 w-4" /> Build
                </Button>
                <Button size="icon" onClick={() => handleEditCourse(c.courseId)}  variant="outline"><Edit className="h-4 w-4" /></Button>
                <Button size="icon" variant="outline" onClick={() => handleDelete(c.courseId)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ManageCourses;
