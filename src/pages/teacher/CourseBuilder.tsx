import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '@/services/api';
import { Course } from '@/types/models';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit2, Trash2, GripVertical } from 'lucide-react';
import ChapterBuilder from './components/ChapterBuilder';
import LessonBuilder from './components/LessonBuilder';
import AssignmentBuilder from './components/AssignmentBuilder';

const CourseBuilder = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  // const [course, setCourse] = useState<Course | null>(null);
  const [course, setCourse] = useState<Course | null>({
  published: false
} as Course);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [chapters, setChapters] = useState<any[]>([]);

  

  useEffect(() => {

    loadCourse();
  }, [courseId]);

console.log("chapters", chapters);

  const loadCourse = async () => {
    debugger;
    setLoading(true);
    try {
      if (courseId) {
        const data = await api.getCourse(courseId);
        setCourse(data);
        console.log("course", data);
        setChapters(data.chapters || []);
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to load course', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };



const handlePublishToggle = async () => {
  try {
    const newStatus = !course?.published;

    // API call to update DB flag
    await api.updateCoursePublishStatus(courseId!);

    // update local state after success
    setCourse((prev) => ({
      ...prev!,
      published: newStatus
    }));

    toast({
      title: "Success",
      description: newStatus
        ? "Course published successfully"
        : "Course unpublished successfully"
    });

  } catch (error) {
    toast({
      title: "Error",
      description: "Failed to update publish status",
      variant: "destructive"
    });
  }
};

  const handleAddChapter = async (title: string, description: string) => {
  try {
    const newChapter = {
      courseId: Number(courseId),        // ensure it's int? if needed
      chapterTitle: title,                // ← renamed
      description: description,
      orderNo: chapters.length,           // ← renamed
      lessons: [],
      assignments: [],
    };

    const createdChapter = await api.createChapter(courseId, newChapter);
    setChapters([...chapters, createdChapter]);
    toast({ title: 'Success', description: 'Chapter added' });
  } catch (error) {
    toast({ title: 'Error', description: 'Failed to add chapter', variant: 'destructive' });
  }
};




const handleAddLesson = async (chapterId: string, lessonData: any) => {
  try {
    const createdLesson = await api.createLesson(
      courseId!,
      chapterId,
      lessonData
    );

    const updatedChapters = chapters.map(c => {
      if (String(c.id) === String(chapterId)) {
        return {
          ...c,
          lessons: [...(c.lessons || []), createdLesson]
        };
      }
      return c;
    });

    setChapters(updatedChapters);

    toast({
      title: "Success",
      description: "Lesson added"
    });

  } catch (error) {
    console.error(error);

    toast({
      title: "Error",
      description:
        error instanceof Error
          ? error.message
          : "Failed to add lesson",
      variant: "destructive"
    });
  }
};


 

const handleAddAssignment = async (chapterId: string, assignmentData: any) => {
  try {
    const createdAssignment = await api.createAssignment(
      courseId!,           
      chapterId,
      assignmentData
    );

    // 2. Update local state only after successful API response
    const updatedChapters = chapters.map(c => {
      if (String(c.id) === String(chapterId)) {
        return {
          ...c,
          assignments: [...(c.assignments || []), createdAssignment]
        };
      }
      return c;
    });

    setChapters(updatedChapters );
    toast({ title: 'Success', description: 'Assignment added' });
  } catch (error) {
    console.error(error);
    toast({
      title: 'Error',
      description: error instanceof Error ? error.message : 'Failed to add assignment',
      variant: 'destructive'
    });
  }
};

  if (loading) {
    return <Card><CardContent className="py-12 text-center">Loading...</CardContent></Card>;
  }

  if (!course) {
    return (
      <Card className="border-destructive">
        <CardContent className="py-12 text-center">
          <p className="text-destructive">Course not found</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">{course.title}</h1>
          <p className="text-muted-foreground mt-1">{chapters.length} chapters • {chapters.reduce((acc, c) => acc + (c.lessons?.length || 0), 0)} lessons</p>
        </div>
        <Button variant="outline" onClick={() => navigate('/teacher/courses')}>Back to Courses</Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="chapters">Chapters</TabsTrigger>
          <TabsTrigger value="lessons">Lessons</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card>
            <CardHeader>
              <CardTitle>Course Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-secondary rounded-lg">
                  <p className="text-xs text-muted-foreground">Chapters</p>
                  <p className="text-2xl font-bold">{chapters.length}</p>
                </div>
                <div className="p-4 bg-secondary rounded-lg">
                  <p className="text-xs text-muted-foreground">Lessons</p>
                  <p className="text-2xl font-bold">{chapters.reduce((acc, c) => acc + (c.lessons?.length || 0), 0)}</p>
                </div>
                <div className="p-4 bg-secondary rounded-lg">
                  <p className="text-xs text-muted-foreground">Assignments</p>
                  <p className="text-2xl font-bold">{chapters.reduce((acc, c) => acc + (c.assignments?.length || 0), 0)}</p>
                </div>
                <div className="p-4 bg-secondary rounded-lg">
                  <p className="text-xs text-muted-foreground">Status</p>
                  <p className="text-2xl font-bold capitalize">{course.published ? 'Published' : 'Draft'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="chapters">
          <ChapterBuilder 
            chapters={chapters } 
            onAddChapter={handleAddChapter}
            courseId={courseId!}
          />
        </TabsContent>

        <TabsContent value="lessons">
          <LessonBuilder 
            chapters={chapters}
            onAddLesson={handleAddLesson}
          />
        </TabsContent>

        <TabsContent value="assignments">
          <AssignmentBuilder 
            chapters={chapters}
            onAddAssignment={handleAddAssignment}
          />
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Course Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
       
                  <Button
                    className="w-full"
                    variant={course.published ? "destructive" : "default"}
                    onClick={handlePublishToggle}
                  >
                    {course.published ? "Unpublish Course" : "Publish Course"}
                  </Button>
                  <Button className="w-full" variant="outline" onClick={() => navigate(`/courses/${courseId}`)}>
                  Preview Course
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CourseBuilder;
