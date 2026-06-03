import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '@/services/api';
import { Course } from '@/types/models';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Star, Search, Clock, Users } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://localhost:44327/api';

const CourseList = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [level, setLevel] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    api.getCourses({
      search: search || undefined,
      category: category !== 'all' ? category : undefined,
      level: level !== 'all' ? level : undefined,
    })
      .then(data => { setCourses(data); setLoading(false); })
      .catch(error => { console.error('Failed to load courses:', error); setLoading(false); });
  }, [search, category, level]);

  // Helper function to get full image URL
  const getImageUrl = (thumbnailPath: string) => {
    if (!thumbnailPath) return '/placeholder-course.jpg';
    if (thumbnailPath.startsWith('http')) return thumbnailPath;
    // Remove leading slash if present to avoid double slashes
    const cleanPath = thumbnailPath.startsWith('/') ? thumbnailPath.slice(1) : thumbnailPath;
    return `${API_BASE_URL.replace('/api', '')}/${cleanPath}`;
  };

  return (
    <div className="container py-8">
      <h1 className="font-display text-3xl font-bold mb-2">Explore Courses</h1>
      <p className="text-muted-foreground mb-8">Find the perfect course for your learning goals.</p>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search courses..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10" />
        </div>
        <Select value={category} onValueChange={v => { setCategory(v); setSearchParams(v !== 'all' ? { category: v } : {}); }}>
          <SelectTrigger className="w-full md:w-48"><SelectValue placeholder="Category" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="Computer Science">Computer Science</SelectItem>
            <SelectItem value="Research">Research</SelectItem>
            <SelectItem value="Business">Business</SelectItem>
            <SelectItem value="Physics">Physics</SelectItem>
            <SelectItem value="Web Development">Web Development</SelectItem>
          </SelectContent>
        </Select>
        <Select value={level} onValueChange={setLevel}>
          <SelectTrigger className="w-full md:w-40"><SelectValue placeholder="Level" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Levels</SelectItem>
            <SelectItem value="beginner">Beginner</SelectItem>
            <SelectItem value="intermediate">Intermediate</SelectItem>
            <SelectItem value="advanced">Advanced</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => <div key={i} className="h-72 bg-muted rounded-lg animate-pulse" />)}
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">No courses found matching your criteria.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map(course => {
            const courseId = course.courseId || course.id || '';
            return (
              <Card key={courseId} className="overflow-hidden hover:shadow-elevated transition-shadow cursor-pointer group" onClick={() => navigate(`/courses/${courseId}`)}>
                <div className="aspect-video overflow-hidden bg-muted">
                  <img 
                    src={getImageUrl(course.thumbnail)} 
                    alt={course.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/placeholder-course.jpg';
                    }}
                  />
                </div>
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-medium bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full">{course.category}</span>
                  <span className="text-xs text-muted-foreground capitalize">{course.level}</span>
                </div>
                <CardTitle className="font-display text-lg mb-2 line-clamp-2">{course.title}</CardTitle>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{course.shortDescription}</p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{course.duration}</span>
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" />{course.studentsCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-accent text-accent" />
                    <span className="text-sm font-medium">{course.rating}</span>
                  </div>
                  <span className="font-display font-bold text-lg text-primary">${course.price}</span>
                </div>
              </CardContent>
            </Card>
          );
          })}
        </div>
      )}
    </div>
  );
};

export default CourseList;