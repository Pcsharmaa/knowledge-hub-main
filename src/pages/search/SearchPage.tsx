import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '@/services/api';
import { Course, Publication } from '@/types/models';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search as SearchIcon, Star } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [search, setSearch] = useState(query);
  const [courses, setCourses] = useState<Course[]>([]);
  const [publications, setPublications] = useState<Publication[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (query) api.search(query).then(r => { setCourses(r.courses); setPublications(r.publications); });
  }, [query]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) navigate(`/search?q=${encodeURIComponent(search)}`);
  };

  return (
    <div className="container py-8">
      <h1 className="font-display text-3xl font-bold mb-6">Search</h1>
      <form onSubmit={handleSearch} className="mb-8">
        <div className="relative max-w-xl">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search courses & publications..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10 h-12 text-lg" />
        </div>
      </form>

      {query && (
        <>
          <p className="text-muted-foreground mb-6">Showing results for "<strong>{query}</strong>"</p>
          <Tabs defaultValue="courses">
            <TabsList>
              <TabsTrigger value="courses">Courses ({courses.length})</TabsTrigger>
              <TabsTrigger value="publications">Publications ({publications.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="courses" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map(c => (
                  <Card key={c.courseId} className="cursor-pointer hover:shadow-elevated transition-shadow" onClick={() => navigate(`/courses/${c.courseId}`)}>
                    <img src={c.thumbnail} alt="" className="w-full h-40 object-cover rounded-t-lg" />
                    <CardContent className="p-4">
                      <CardTitle className="font-display text-base mb-2">{c.title}</CardTitle>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-accent text-accent" />
                        <span className="text-sm">{c.rating}</span>
                        <span className="text-xs text-muted-foreground ml-auto">${c.price}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="publications" className="mt-4 space-y-4">
              {publications.map(p => (
                <Card key={p.id}>
                  <CardContent className="p-5">
                    <Badge variant="secondary" className="capitalize mb-2">{p.status.replace('_', ' ')}</Badge>
                    <CardTitle className="font-display text-base mb-1">{p.title}</CardTitle>
                    <p className="text-sm text-muted-foreground line-clamp-2">{p.abstract}</p>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
};

export default SearchPage;
