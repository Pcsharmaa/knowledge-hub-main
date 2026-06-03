import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '@/services/api';
import { Course, Quiz } from '@/types/models';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PlayCircle, FileText, ArrowLeft, Award, ChevronRight, Clock, Users, Star, BookOpen } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://localhost:44327/api';

const CourseDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [courseLevelQuizzes, setCourseLevelQuizzes] = useState<Quiz[]>([]);
  const [chapterQuizzes, setChapterQuizzes] = useState<{ [chapterId: string]: Quiz[] }>({});
  const [loading, setLoading] = useState(true);
  const [quizzesLoading, setQuizzesLoading] = useState(true);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (id) {
      // Fetch course details
      api.getCourse(id)
        .then(async (c: Course) => { 
          setCourse(c); 
          setLoading(false);
          
          // Fetch all quizzes for this course
          await fetchAllQuizzes(c);
        })
        .catch((error) => {
          console.error('Error fetching course:', error);
          setLoading(false);
        });
    }
  }, [id]);

  // Fetch all quizzes (course level and chapter level)
  const fetchAllQuizzes = async (course: Course) => {
    setQuizzesLoading(true);
    
    try {
      // 1. Fetch course-level quizzes (where chapterId is null or undefined)
      const courseQuizzes = await api.getCourseQuizzes(course.courseId.toString());
      setCourseLevelQuizzes(courseQuizzes || []);
      
      // 2. Fetch chapter-level quizzes for each chapter
      const chapterQuizzesMap: { [chapterId: string]: Quiz[] } = {};
      
      for (const chapter of course.chapters) {
        try {
          const quizzes = await api.getChapterQuizzes(chapter.chapterId.toString());
          if (quizzes && quizzes.length > 0) {
            chapterQuizzesMap[chapter.chapterId] = quizzes;
          }
        } catch (error) {
          console.error(`Error fetching quizzes for chapter ${chapter.chapterId}:`, error);
          chapterQuizzesMap[chapter.chapterId] = [];
        }
      }
      
      setChapterQuizzes(chapterQuizzesMap);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
    } finally {
      setQuizzesLoading(false);
    }
  };

  const getMediaUrl = (path: string) => {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    const baseUrl = API_BASE_URL.replace('/api', '');
    return `${baseUrl}${path}`;
  };

  const videoLessons = useMemo(() => {
    if (!course) return [];
    return course.chapters.flatMap(chapter =>
      chapter.lessons
        .filter(lesson => lesson.videoUrl && lesson.videoUrl.trim() !== '')
        .map(lesson => ({ 
          lesson, 
          chapterTitle: chapter.chapterTitle,
          chapterId: chapter.chapterId
        }))
    );
  }, [course]);

  const selectedVideo = videoLessons[activeVideoIndex] || videoLessons[0];

  const handleEnroll = async () => {
    if (!isAuthenticated) { 
      navigate('/login'); 
      return; 
    }
    try {
      await api.enrollCourse(id!);
      toast({ 
        title: 'Success!', 
        description: 'You are now enrolled in this course.',
      });
    } catch (error) {
      toast({ 
        title: 'Error', 
        description: 'Could not enroll. Please try again.', 
        variant: 'destructive' 
      });
    }
  };

  const handleTakeQuiz = (quizId: number, chapterId?: string) => {
    if (chapterId) {
      // Chapter-level quiz
      navigate(`/courses/${id}/chapters/${chapterId}/quizzes/${quizId}`);
    } else {
      // Course-level quiz
      navigate(`/courses/${id}/quizzes/${quizId}`);
    }
  };

  const hasVideoLessons = videoLessons.length > 0;
  const totalLessons = course?.chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0) || 0;
  const totalModules = course?.chapters.length || 0;
  const totalDuration = course?.chapters.reduce((sum, chapter) => 
    sum + chapter.lessons.reduce((lessonSum, lesson) => lessonSum + (lesson.duration || 0), 0), 0) || 0;

  const allAssignments = course?.chapters.flatMap(chapter => 
    chapter.assignments?.map(assignment => ({ 
      ...assignment, 
      chapterTitle: chapter.chapterTitle 
    })) || []
  ) || [];


  

  const hasAnyQuizzes = courseLevelQuizzes.length > 0 || Object.values(chapterQuizzes).some(quizzes => quizzes.length > 0);

  if (loading) return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-white text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
        <p>Loading your course...</p>
      </div>
    </div>
  );
  
  if (!course) return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-white text-center">
        <p className="text-xl">Course not found.</p>
        <Button onClick={() => navigate('/')} className="mt-4">Go Back Home</Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Hero Section with Thumbnail as Background */}
      <div className="relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ 
            backgroundImage: course.thumbnail ? `url(${getMediaUrl(course.thumbnail)})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        />
        <div className="absolute inset-0 bg-black/70" />
        
        <div className="relative max-w-7xl mx-auto px-4 py-8 lg:py-12">
          <Button 
            variant="ghost" 
            className="text-white mb-4 hover:text-white hover:bg-white/20" 
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          
          <div className="max-w-3xl">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
              {course.title}
            </h1>
            <p className="text-white/90 text-base md:text-lg mb-4">
              {course.shortDescription || course.description}
            </p>
            
            <div className="flex flex-wrap gap-4 text-white/80 text-sm mb-6">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span>{course.rating || 0} rating</span>
              </div>
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                <span>{course.studentsCount || 0} students</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span className="capitalize">{course.level || 'Beginner'}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                onClick={handleEnroll}
                className="bg-white text-purple-600 hover:bg-gray-100 px-6 py-5 text-base"
              >
                ${course.price || 0} - Enroll Now
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-4 text-center">
              <BookOpen className="h-6 w-6 text-purple-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{totalModules}</div>
              <div className="text-sm text-gray-400">Chapters</div>
            </CardContent>
          </Card>
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-4 text-center">
              <PlayCircle className="h-6 w-6 text-purple-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{totalLessons}</div>
              <div className="text-sm text-gray-400">Lessons</div>
            </CardContent>
          </Card>
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-4 text-center">
              <Clock className="h-6 w-6 text-purple-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{totalDuration}</div>
              <div className="text-sm text-gray-400">Total Minutes</div>
            </CardContent>
          </Card>
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-4 text-center">
              <Award className="h-6 w-6 text-purple-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">✓</div>
              <div className="text-sm text-gray-400">Certificate</div>
            </CardContent>
          </Card>
        </div>

        {/* Watch Lessons Section */}
        {hasVideoLessons && (
          <div className="mb-12">
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <div className="bg-black rounded-lg overflow-hidden">
                  <video
                    key={selectedVideo?.lesson.videoUrl}
                    controls
                    className="w-full"
                    style={{ aspectRatio: '16/9' }}
                    src={selectedVideo ? getMediaUrl(selectedVideo.lesson.videoUrl) : ''}
                  >
                    Your browser does not support the video tag.
                  </video>
                </div>
                <div className="mt-3">
                  <h3 className="text-lg font-semibold text-white">{selectedVideo?.lesson.title}</h3>
                  <p className="text-sm text-gray-400">{selectedVideo?.chapterTitle}</p>
                  <div className="flex justify-between items-center mt-2">
                    <p className="text-xs text-gray-500">{selectedVideo?.lesson.duration} minutes</p>
                  </div>
                </div>
              </div>

              {/* <div>
                <div className="bg-gray-800 rounded-lg overflow-hidden">
                  <div className="p-3 border-b border-gray-700">
                    <h3 className="font-semibold text-white">Playlist</h3>
                  </div>
                  <div className="divide-y divide-gray-700 max-h-[400px] overflow-y-auto">
                    {videoLessons.map((item, index) => (
                      <button
                        key={item.lesson.lessonId}
                        onClick={() => setActiveVideoIndex(index)}
                        className={`w-full text-left p-3 transition-colors ${
                          index === activeVideoIndex 
                            ? 'bg-purple-500/20 border-l-4 border-purple-500' 
                            : 'hover:bg-gray-700'
                        }`}
                      >
                        <div className="font-medium text-white text-sm">{item.lesson.title}</div>
                        <div className="text-xs text-gray-400 mt-1">{item.chapterTitle}</div>
                        <div className="text-xs text-gray-500 mt-1">{item.lesson.duration} min</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div> */}


   
              <div>
  <div className="bg-gray-800 rounded-lg overflow-hidden shadow-xl border border-gray-700">
    <div className="p-4 border-b border-gray-700 bg-gradient-to-r from-gray-800 to-gray-900">
      <h3 className="font-bold text-white text-lg tracking-tight">📚 Course Playlist</h3>
      <p className="text-xs text-gray-400 mt-1">2 lessons • 15 min total</p>
    </div>
    <div className="divide-y divide-gray-700 max-h-[400px] overflow-y-auto">
      {videoLessons.map((item, index) => (
        <button
          key={item.lesson.lessonId}
          onClick={() => setActiveVideoIndex(index)}
          className={`w-full text-left p-4 transition-all duration-200 ${
            index === activeVideoIndex 
              ? 'bg-purple-600/20 border-l-4 border-purple-500 shadow-sm' 
              : 'hover:bg-gray-700/50 hover:pl-5'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <div className="font-semibold text-white text-sm flex items-center gap-2">
                {item.lesson.title}
                {index === activeVideoIndex && (
                  <span className="text-purple-400 text-xs font-medium bg-purple-500/20 px-2 py-0.5 rounded-full">
                    ▶ Playing
                  </span>
                )}
              </div>
              <div className="text-xs text-gray-400 mt-1.5 flex items-center gap-1">
                <span className="text-gray-500">📖</span> {item.chapterTitle}
              </div>
              <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                <span className="text-gray-600">⏱</span> {item.lesson.duration} min
              </div>
            </div>
            {index === activeVideoIndex && (
              <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-pulse mt-2"></div>
            )}
          </div>
        </button>
      ))}
    </div>
  </div>
</div>
            </div>
          </div>
        )}

        {/* Quizzes Section - Handles both Course Level and Chapter Level */}
      {/* Quizzes Section - Single Unified Table with Scroll */}
<div className="mb-12">
  <div className="flex justify-between items-center mb-4">
    <div>
      <h2 className="text-2xl font-bold text-white">Quizzes</h2>
      <p className="text-gray-400 text-sm">Test your knowledge</p>
    </div>
    {hasAnyQuizzes && (
      <Button variant="ghost" className="text-purple-400">
        View all <ChevronRight className="ml-1 h-4 w-4" />
      </Button>
    )}
  </div>
  
  {quizzesLoading ? (
    <div className="text-center py-8">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto"></div>
      <p className="text-gray-400 mt-2">Loading quizzes...</p>
    </div>
  ) : hasAnyQuizzes ? (
    <div className="overflow-x-auto">
      <div className="max-h-[400px] overflow-y-auto border border-gray-700 rounded-lg">
        <table className="w-full min-w-[800px]">
          <thead className="bg-gray-900 sticky top-0">
            <tr>
              <th className="text-left p-3 text-sm font-semibold text-gray-300">Quiz Title</th>
              <th className="text-left p-3 text-sm font-semibold text-gray-300">Course / Chapter</th>
              <th className="text-left p-3 text-sm font-semibold text-gray-300">Points</th>
              <th className="text-left p-3 text-sm font-semibold text-gray-300">Passing</th>
              <th className="text-left p-3 text-sm font-semibold text-gray-300">Attempts</th>
              <th className="text-left p-3 text-sm font-semibold text-gray-300">Time</th>
              <th className="text-center p-3 text-sm font-semibold text-gray-300">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {/* Combine all quizzes - show ALL with scroll */}
            {(() => {
              const allQuizzes = [
                // Course level quizzes
                ...courseLevelQuizzes.map(quiz => ({
                  ...quiz,
                  type: 'course' as const,
                  chapterTitle: null,
                  chapterId: null
                })),
                // Chapter level quizzes
                ...course.chapters.flatMap(chapter => {
                  const quizzes = chapterQuizzes[chapter.chapterId] || [];
                  return quizzes.map(quiz => ({
                    ...quiz,
                    type: 'chapter' as const,
                    chapterTitle: chapter.chapterTitle,
                    chapterId: chapter.chapterId
                  }));
                })
              ];
              
              // Show ALL quizzes (no slice limit)
              return allQuizzes.map(quiz => (
                <tr key={`${quiz.type}-${quiz.id}`} className="hover:bg-gray-750 transition-colors">
                  <td className="p-3">
                    <div className="font-medium text-white">{quiz.title}</div>
                    <div className="text-xs text-gray-400">
                      {quiz.description || (quiz.type === 'course' ? 'Test your overall knowledge' : `Test your knowledge on ${quiz.chapterTitle}`)}
                    </div>
                   </td>
                  <td className="p-3">
                    {quiz.type === 'course' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-purple-500/20 text-purple-300">
                        <Award className="h-3 w-3" />
                        Course Level
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-300">
                        <BookOpen className="h-3 w-3" />
                        {quiz.chapterTitle}
                      </span>
                    )}
                    </td>
                 
                  <td className="p-3 text-gray-300">{quiz.totalPoints}</td>
                  <td className="p-3 text-gray-300">{quiz.passingScore} pts</td>
                  <td className="p-3 text-gray-300">{quiz.attempts}</td>
                  <td className="p-3 text-gray-300">{quiz.timeLimit || '-'} {quiz.timeLimit && 'min'}</td>
                  <td className="p-3 text-center">
                    <Button 
                      onClick={() => handleTakeQuiz(quiz.id, quiz.chapterId?.toString())}
                      size="sm"
                      className="bg-purple-600 hover:bg-purple-700 h-8"
                    >
                      Take Quiz
                    </Button>
                  </td>
                </tr>
              ));
            })()}
          </tbody>
        </table>
      </div>
      {(() => {
        const totalQuizzes = courseLevelQuizzes.length + Object.values(chapterQuizzes).reduce((sum, arr) => sum + arr.length, 0);
        return (
          <div className="text-center mt-3">
            <p className="text-xs text-gray-500">
              Total {totalQuizzes} quizzes available
            </p>
          </div>
        );
      })()}
    </div>
  ) : (
    <div className="text-center py-8 bg-gray-800 rounded-lg">
      <FileText className="h-12 w-12 text-gray-500 mx-auto mb-2" />
      <p className="text-gray-400">No quizzes available for this course yet.</p>
      <p className="text-gray-500 text-sm mt-1">Check back later for new quizzes!</p>
    </div>
  )}
</div>

        {/* Assignments Section */}
        {allAssignments.length > 0 && (
          <div className="mb-12">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-2xl font-bold text-white">Assignments</h2>
                <p className="text-gray-400 text-sm">Apply what you've learned</p>
              </div>
              <Button variant="ghost" className="text-purple-400">
                View all <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
            
            <div className="space-y-3">
              {allAssignments.map((assignment) => (
                <Card key={assignment.id} className="bg-gray-800 border-gray-700">
                  <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row justify-between items-start gap-3">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-white mb-1">{assignment.title}</h3>
                        <p className="text-gray-400 text-sm mb-2">{assignment.description}</p>
                        {assignment.instructions && (
                          <p className="text-xs text-gray-500 mb-2">{assignment.instructions}</p>
                        )}
                        <div className="flex flex-wrap gap-3 text-xs">
                          <span className="text-yellow-400">{assignment.totalPoints} Points</span>
                          <span className="text-blue-400">{assignment.type}</span>
                          <span className="text-red-400">
                            Due: {new Date(assignment.dueDate).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <Button variant="outline" className="border-purple-500 text-purple-400">
                        View Assignment
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Course Content */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">Course Content</h2>
          <div className="space-y-3">
            {course.chapters.map((chapter, idx) => (
              <details key={chapter.chapterId} className="bg-gray-800 rounded-lg overflow-hidden">
                <summary className="flex justify-between items-center cursor-pointer p-4 hover:bg-gray-700 transition">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-purple-400 font-bold">Chapter {idx + 1}</span>
                      <h3 className="text-lg font-semibold text-white">{chapter.chapterTitle}</h3>
                    </div>
                    {chapter.description && (
                      <p className="text-sm text-gray-400 mt-1">{chapter.description}</p>
                    )}
                  </div>
                  <span className="text-sm text-gray-400">{chapter.lessons.length} lessons</span>
                </summary>
                <div className="border-t border-gray-700 p-4 space-y-2">
                  {chapter.lessons.map(lesson => (
                    <div key={lesson.lessonId} className="flex justify-between items-center p-2 rounded bg-gray-700/50">
                      <div className="flex items-center gap-2">
                        {lesson.videoUrl ? (
                          <PlayCircle className="h-4 w-4 text-purple-400" />
                        ) : (
                          <FileText className="h-4 w-4 text-gray-500" />
                        )}
                        <span className="text-gray-300">{lesson.title}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Clock className="h-3 w-3" />
                        <span>{lesson.duration} min</span>
                      </div>
                    </div>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </div>

        {/* Bottom Stats */}
        <div className="mt-8 pt-6 border-t border-gray-800 flex flex-wrap justify-center gap-6 text-sm text-gray-400">
          <span>{totalModules} Modules</span>
          <span>{totalLessons} Lessons</span>
          <span>{totalDuration} min Total Length</span>
          <span>Certificate Of Completion</span>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;