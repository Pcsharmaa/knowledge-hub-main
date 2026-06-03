import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { FileUploadField } from '@/components/FileUploadField';
import { api } from '@/services/api';

const CreateCourse = () => {

  const { id } = useParams();
  const [form, setForm] = useState({ title: '', fullDescription: '', shortDescription: '', category: '', level: 'beginner', price: '', thumbnail: '' });
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const update = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));

useEffect(() => {
  if (id) {
    loadCourseById(id);
  }
}, [id]);


const loadCourseById = async (courseId: string) => {
  try {
    const data = await api.getCourse(courseId);

    setForm({
      title: data.title || '',
      fullDescription: data.fullDescription || '',
      shortDescription: data.shortDescription || '',
      category: data.category || '',
      level: data.level || 'beginner',
      price: data.price?.toString() || '',
      thumbnail: data.thumbnail || ''
    });

    setThumbnailUrl(data.thumbnail);
  } catch (error) {
    toast({
      title: 'Error',
      description: 'Failed to load course data',
      variant: 'destructive'
    });
  }
};
  const handleThumbnailSelect = async (file: File | null) => {
    setThumbnailFile(file);
    if (file) {
      setUploading(true);
      try {
        const result = await api.uploadFile(file, 'thumbnail');
        setThumbnailUrl(result.url);
        toast({ title: 'Thumbnail uploaded!', description: 'Your course thumbnail is ready.' });
      } catch (error) {
        toast({ title: 'Upload failed', description: 'Could not upload thumbnail image.', variant: 'destructive' });
        setThumbnailFile(null);
      } finally {
        setUploading(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!form.title.trim()) {
      toast({ title: 'Missing title', description: 'Please enter a course title.', variant: 'destructive' });
      return;
    }
    
    if (!form.shortDescription.trim()) {
      toast({ title: 'Missing description', description: 'Please enter a short description.', variant: 'destructive' });
      return;
    }
    
    if (!form.fullDescription.trim()) {
      toast({ title: 'Missing details', description: 'Please enter a full description.', variant: 'destructive' });
      return;
    }
    
    if (!form.category) {
      toast({ title: 'Missing category', description: 'Please select a category.', variant: 'destructive' });
      return;
    }
    
    if (!form.price) {
      toast({ title: 'Missing price', description: 'Please enter a price.', variant: 'destructive' });
      return;
    }
    
    if (!thumbnailUrl) {
      toast({ title: 'Missing thumbnail', description: 'Please upload a course thumbnail.', variant: 'destructive' });
      return;
    }

    setLoading(true);
  try {
  setLoading(true);

  const payload = {
    ...form,
    thumbnail: thumbnailUrl,
    price: parseFloat(form.price || '0'),
    published: false
  };

  if (id) {
    await api.updateCourse(id, payload);
    toast({
      title: 'Course updated!',
      description: 'Course updated successfully.'
    });
  } else {
    await api.createCourse(payload);
    toast({
      title: 'Course created!',
      description: 'Course has been saved as draft.'
    });
  }

  // Reset form
  setForm({
    title: '',
    fullDescription: '',
    shortDescription: '',
    category: '',
    level: 'beginner',
    price: '',
    thumbnail: ''
  });

  setThumbnailFile(null);
  setThumbnailUrl(undefined);

  navigate('/teacher/courses');

} catch (error) {
  console.error('Course save error:', error);

  toast({
    title: 'Error',
    description: error instanceof Error
      ? error.message
      : 'Could not save course.',
    variant: 'destructive'
  });

} finally {
  setLoading(false);
}
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-6">Create New Course</h1>
      <Card>
        <CardHeader><CardTitle className="font-display">Course Details</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Course Title</Label>
              <Input value={form.title} onChange={e => update('title', e.target.value)} required placeholder="e.g., Introduction to Python" />
            </div>
            <div className="space-y-2">
              <Label>Short Description</Label>
              <Input value={form.shortDescription} onChange={e => update('shortDescription', e.target.value)} required placeholder="One-line summary" />
            </div>
            <div className="space-y-2">
              <Label>Full Description</Label>
              <Textarea value={form.fullDescription} onChange={e => update('fullDescription', e.target.value)} required rows={5} />
            </div>
            <div className="space-y-2">
              <FileUploadField
                label="Course Thumbnail"
                accept="image/*"
                maxSize={10}
                value={thumbnailFile}
                onFileSelected={handleThumbnailSelect}
                uploadedUrl={thumbnailUrl}
                isUploading={uploading}
                required={true}
                helperText="Upload a course thumbnail image (max 10MB)"
              />
              {thumbnailUrl && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-xs text-blue-600 font-medium mb-1">Thumbnail URL (will be saved with course):</p>
                  <p className="text-xs text-blue-700 break-all font-mono">{thumbnailUrl}</p>
                </div>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={form.category} onValueChange={v => update('category', v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Computer Science">Computer Science</SelectItem>
                    <SelectItem value="Web Development">Web Development</SelectItem>
                    <SelectItem value="Research">Research</SelectItem>
                    <SelectItem value="Business">Business</SelectItem>
                    <SelectItem value="Physics">Physics</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Level</Label>
                <Select value={form.level} onValueChange={v => update('level', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Price ($)</Label>
                <Input type="number" value={form.price} onChange={e => update('price', e.target.value)} required placeholder="49.99" />
              </div>
            </div>
            <div className="flex gap-3 pt-4">
             <Button type="submit"
             className="gradient-primary text-primary-foreground"
             disabled={loading}
>
  {loading ? (id ? 'Updating...' : 'Creating...') : (id ? 'UpdateCourse' : 'Create Course')}
</Button>
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateCourse;
