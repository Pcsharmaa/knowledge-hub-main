import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Plus, Trash2, Edit2 } from 'lucide-react';

interface Chapter {
  chapterId?: string;
  chapterTitle: string;
  description?: string;
  order: number;
  lessons?: any[];
  assignments?: any[];
}

interface Props {
  chapters: Chapter[];
  onAddChapter: (title: string, description: string) => Promise<void>;
  courseId: string;
}

const ChapterBuilder = ({ chapters, onAddChapter, courseId }: Props) => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '' });
  const [loading, setLoading] = useState(false);

  const handleAddChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onAddChapter(formData.title, formData.description);
      setFormData({ title: '', description: '' });
      setShowForm(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {!showForm ? (
        <Button onClick={() => setShowForm(true)} className="gradient-primary text-primary-foreground">
          <Plus className="mr-2 h-4 w-4" /> Add Chapter
        </Button>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">New Chapter</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddChapter} className="space-y-4">
              <div className="space-y-2">
                <Label>Chapter Title *</Label>
                <Input
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Chapter 1: Introduction"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="What will students learn in this chapter?"
                  rows={3}
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={loading} className="gradient-primary text-primary-foreground">
                  {loading ? 'Creating...' : 'Create Chapter'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {chapters.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No chapters yet. Add one to get started!
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Chapter Title</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-center">Lessons</TableHead>
                  <TableHead className="text-center">Assignments</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {chapters.map((chapter, idx) => (
                  <TableRow key={chapter.chapterId || idx}>
                    <TableCell className="font-medium">{chapter.chapterTitle}</TableCell>
                    <TableCell>
                      {chapter.description && (
                        <p className="text-sm text-muted-foreground">{chapter.description}</p>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {chapter.lessons?.length || 0}
                    </TableCell>
                    <TableCell className="text-center">
                      {chapter.assignments?.length || 0}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <button className="p-2 hover:bg-secondary rounded transition-colors">
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button className="p-2 hover:bg-destructive/10 rounded transition-colors">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ChapterBuilder;