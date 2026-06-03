import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Course } from '@/types/models';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';

const AdminContent = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  useEffect(() => { 
    api.getCourses()
      .then(setCourses)
      .catch(error => console.error('Failed to load courses:', error));
  }, []);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-6">Content Management</h1>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Instructor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Students</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {courses.map(c => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.title}</TableCell>
                  <TableCell>{c.category}</TableCell>
                  <TableCell>{c.instructor.name}</TableCell>
                  <TableCell><Badge variant={c.published ? 'default' : 'secondary'}>{c.published ? 'Published' : 'Draft'}</Badge></TableCell>
                  <TableCell>{c.studentsCount}</TableCell>
                  <TableCell><Button size="icon" variant="ghost"><MoreHorizontal className="h-4 w-4" /></Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminContent;
