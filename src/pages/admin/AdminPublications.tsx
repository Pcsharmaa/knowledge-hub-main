import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Publication } from '@/types/models';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, Eye } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';

const statusColors: Record<string, string> = {
  published: 'default',
  pending_approval: 'secondary',
  under_review: 'secondary',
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

const AdminPublications = () => {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('pending_approval');
  const { toast } = useToast();

  useEffect(() => {
    loadPublications();
  }, [filter]);

  const loadPublications = async () => {
    setLoading(true);
    try {
      const data = await api.getPublications({ status: filter });
      setPublications(data);
    } catch (error) {
      console.error('Failed to load publications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await api.updatePublicationStatus(id, 'published');
      setPublications(prev => prev.filter(p => p.id !== id));
      toast({ title: 'Success', description: 'Publication approved' });
    } catch {
      toast({ title: 'Error', description: 'Failed to approve', variant: 'destructive' });
    }
  };

  const handleReject = async (id: string) => {
    try {
      await api.updatePublicationStatus(id, 'rejected', 'Rejected by admin');
      setPublications(prev => prev.filter(p => p.id !== id));
      toast({ title: 'Success', description: 'Publication rejected' });
    } catch {
      toast({ title: 'Error', description: 'Failed to reject', variant: 'destructive' });
    }
  };

  return (
    <div>
      <h1 className="font-display text-3xl font-bold mb-6">Publication Management</h1>

      <div className="flex gap-2 mb-6 flex-wrap">
        {['pending_approval', 'under_review', 'published', 'rejected'].map(status => (
          <Button
            key={status}
            variant={filter === status ? 'default' : 'outline'}
            onClick={() => setFilter(status)}
            className="capitalize"
          >
            {status.replace('_', ' ')}
          </Button>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>Type</TableHead>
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
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No publications</TableCell>
                </TableRow>
              ) : (
                publications.map(pub => (
                  <TableRow key={pub.id}>
                    <TableCell className="font-medium max-w-sm">
                      <div className="truncate">{pub.title}</div>
                      <div className="text-xs text-muted-foreground">{pub.category}</div>
                    </TableCell>
                    <TableCell className="text-sm">{pub.authors[0]}</TableCell>
                    <TableCell><Badge variant="outline">{typeLabels[pub.type]}</Badge></TableCell>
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
                        {filter === 'pending_approval' && (
                          <>
                            <button
                              onClick={() => handleApprove(pub.id)}
                              className="px-2 py-1 text-xs bg-green-600 hover:bg-green-700 text-white rounded flex items-center gap-1"
                            >
                              <CheckCircle className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => handleReject(pub.id)}
                              className="px-2 py-1 text-xs bg-red-600 hover:bg-red-700 text-white rounded flex items-center gap-1"
                            >
                              <XCircle className="h-3 w-3" />
                            </button>
                          </>
                        )}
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

export default AdminPublications;
