import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { PlayCircle, CheckCircle } from 'lucide-react';
import { Course, Enrollment } from '@/types/models';
import { useAuth } from '@/contexts/AuthContext';

const CoursePlayer = () => {
  const { courseId } = useParams<{ courseId?: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        if (courseId) {
          const courseData = await api.getCourse(courseId);
          setCourse(courseData);
        } else {
          const data = await api.getEnrollments();
          setEnrollments(data);
        }
      } catch (error) {
        console.error('Failed to load course player data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [courseId]);

  const videoLessons = useMemo(() => {
    if (!course) return [];
    return course.modules.flatMap(module =>
      module.lessons
        .filter(lesson => lesson.type === 'video')
        .map(lesson => ({ lesson, moduleTitle: module.title }))
    );
  }, [course]);

  useEffect(() => {
    if (videoLessons.length > 0) {
      setActiveVideoIndex(0);
    }
  }, [videoLessons.length]);

  const selectedVideo = videoLessons[activeVideoIndex];
  const activeProgress = videoLessons.length ? Math.round(((activeVideoIndex + 1) / videoLessons.length) * 100) : 0;

  if (loading) {
    return (
      <div className="container py-16 text-center text-muted-foreground">Loading course player...</div>
    );
  }

  if (courseId && !course) {
    return (
      <div className="container py-16 text-center text-muted-foreground">
        Course not found or unable to load course player.
      </div>
    );
  }

  if (!courseId) {
    return (
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold">Course Player</h1>
          <p className="text-muted-foreground">Select a course to play your enrolled video lessons.</p>
        </div>

        {enrollments.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <p className="mb-4">You have no enrolled courses yet.</p>
            <Button onClick={() => navigate('/courses')}>Browse Courses</Button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {enrollments.map(enrollment => {
              const id = enrollment.courseId || enrollment.course?.courseId || enrollment.course?.id || '';
              return (
                <Card key={enrollment.id} className="overflow-hidden cursor-pointer hover:shadow-elevated transition-shadow" onClick={() => navigate(`/student/course-player/${id}`)}>
                  {enrollment.course && <img src={enrollment.course.thumbnail} alt={enrollment.course.title} className="w-full h-32 object-cover" />}
                  <CardContent className="p-5">
                    <CardTitle className="font-display text-base mb-2">{enrollment.course?.title || 'Enrolled Course'}</CardTitle>
                    <p className="text-sm text-muted-foreground mb-3">Progress {enrollment.progress}%</p>
                    <Progress value={enrollment.progress} className="h-2" />
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Course Player</h1>
          <p className="text-muted-foreground">Watch lessons one by one for {course?.title}.</p>
        </div>
        <Button variant="outline" onClick={() => navigate(-1)}>
          Back to course
        </Button>
      </div>

      <div className="grid lg:grid-cols-[1.7fr_0.9fr] gap-6">
        <Card className="overflow-hidden">
          {selectedVideo?.lesson.videoUrl ? (
            <video
              controls
              className="w-full aspect-video bg-black"
              src={selectedVideo.lesson.videoUrl}
              onEnded={() => {
                if (activeVideoIndex + 1 < videoLessons.length) {
                  setActiveVideoIndex(activeVideoIndex + 1);
                }
              }}
            />
          ) : (
            <div className="aspect-video bg-muted rounded-lg flex items-center justify-center text-muted-foreground">
              <PlayCircle className="h-16 w-16" />
            </div>
          )}

          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-xl font-semibold">{selectedVideo?.lesson.title || 'Select a lesson'}</h2>
                <p className="text-sm text-muted-foreground">{selectedVideo?.moduleTitle}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Lesson {activeVideoIndex + 1} of {videoLessons.length}</p>
                <p className="text-sm font-semibold">{selectedVideo?.lesson.duration}</p>
              </div>
            </div>
            <Progress value={activeProgress} className="h-3" />
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-base">Playlist</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {videoLessons.map((item, index) => (
              <button
                key={item.lesson.lessonId || item.lesson.id || index}
                type="button"
                onClick={() => setActiveVideoIndex(index)}
                className={`w-full rounded-xl border p-4 text-left transition ${index === activeVideoIndex ? 'border-primary bg-primary/5' : 'border-border bg-background hover:border-primary hover:bg-muted'}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-sm">{item.lesson.title}</p>
                    <p className="text-xs text-muted-foreground">{item.moduleTitle}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{item.lesson.duration}</span>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CoursePlayer;
