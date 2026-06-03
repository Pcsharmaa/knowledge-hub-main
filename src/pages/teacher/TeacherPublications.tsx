import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Publication } from '@/types/models';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, Edit, Eye } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';

const statusColors: Record<string, string> = {
  published: 'default',
  pending_approval: 'secondary',
  under_review: 'outline',
  submitted: 'outline',
  rejected: 'destructive',
};

const typeLabels: Record<string, string> = {
  book: 'Book',
  article: 'Article',
  research_paper: 'Research Paper',
  thesis: 'Thesis',
  volume: 'Volume',
};

const TeacherPublications = () => {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadPublications();
  }, []);

  const loadPublications = async () => {
    setLoading(true);
    try {
      const data = await api.getMyPublications();
      setPublications(data);
    } catch (error) {
      console.error('Failed to load publications:', error);
      toast({ title: 'Error', description: 'Failed to load publications', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this publication?')) {
      try {
        await api.deletePublication(id);
        setPublications(prev => prev.filter(p => p.id !== id));
        toast({ title: 'Success', description: 'Publication deleted' });
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to delete publication', variant: 'destructive' });
      }
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl font-bold">My Publications</h1>
        <Button className="gradient-primary text-primary-foreground" onClick={() => window.location.href = '/publications/submit'}>
          <Plus className="mr-2 h-4 w-4" /> Submit Publication
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">Loading...</TableCell>
                </TableRow>
              ) : publications.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No publications yet</TableCell>
                </TableRow>
              ) : (
                publications.map(pub => (
                  <TableRow key={pub.id}>
                    <TableCell className="font-medium max-w-xs truncate">{pub.title}</TableCell>
                    <TableCell><Badge variant="outline">{typeLabels[pub.type]}</Badge></TableCell>
                    <TableCell className="text-sm">{pub.category}</TableCell>
                    <TableCell>
                      <Badge variant={statusColors[pub.status] as any} className="capitalize">
                        {pub.status.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(pub.submittedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <button className="p-1 hover:bg-secondary rounded" title="View">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button className="p-1 hover:bg-secondary rounded" title="Edit">
                          <Edit className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(pub.id)} className="p-1 hover:bg-destructive/10 rounded" title="Delete">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default TeacherPublications;
