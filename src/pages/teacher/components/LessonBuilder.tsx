import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Plus, Upload, Trash2, AlertCircle, CheckCircle, FileQuestion } from 'lucide-react';
import { api } from '@/services/api';
import { FileUploadField } from '@/components/FileUploadField';

interface Lesson {
  lessonId?: string;
  title: string;
  type: 'video' | 'text' | 'pdf' | 'quiz' | 'code';
  description?: string;
  content?: string;
  videoUrl?: string;
  fileUrl?: string;
  duration: string;
  order?: number;
  isPublished?: boolean;
}

interface Chapter {
  chapterId?: string;
  chapterTitle: string;
  lessons?: Lesson[];
}

interface Props {
  chapters: Chapter[];
  onAddLesson: (chapterId: string, lesson: Lesson) => Promise<void>;
  onPublishLesson?: (lessonId: string) => Promise<void>;
  onAddQuiz?: (lessonId: string) => Promise<void>;
}

const LessonBuilder = ({ chapters, onAddLesson, onPublishLesson, onAddQuiz }: Props) => {
  const [selectedChapter, setSelectedChapter] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Lesson>({
    title: '',
    type: 'video',
    description: '',
    content: '',
    videoUrl: '',
    fileUrl: '',
    duration: '',
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (chapters.length > 0 && !selectedChapter) {
      setSelectedChapter(String(chapters[0].chapterId));
    }
  }, [chapters]);

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      let uploadedData;
      if (formData.type === 'video') {
        uploadedData = await api.uploadVideo(file);
      } else if (formData.type === 'pdf') {
        uploadedData = await api.uploadDocument(file);
      }
      
      if (uploadedData) {
        setFormData({ ...formData, videoUrl: uploadedData.url, fileUrl: uploadedData.url });
        setUploadedUrl(uploadedData.url);
        setSelectedFile(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChapter) {
      setError('Please select a chapter');
      return;
    }

    if (formData.type === 'video' && !formData.videoUrl) {
      setError('Please upload a video or provide a video URL');
      return;
    }

    if (formData.type === 'pdf' && !formData.fileUrl) {
      setError('Please upload a PDF document');
      return;
    }

    if ((formData.type === 'text' || formData.type === 'code') && !formData.content) {
      setError('Please enter content');
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      await onAddLesson(selectedChapter, formData);
      setFormData({
        title: '',
        type: 'video',
        description: '',
        content: '',
        videoUrl: '',
        fileUrl: '',
        duration: '',
      });
      setSelectedFile(null);
      setUploadedUrl(null);
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add lesson');
    } finally {
      setLoading(false);
    }
  };

  const handlePublishLesson = async (lessonId: string) => {
    if (onPublishLesson) {
      setLoading(true);
      setError(null);
      try {
        await onPublishLesson(lessonId);
        alert('Lesson published successfully!');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to publish lesson');
      } finally {
        setLoading(false);
      }
    } else {
      // Fallback to original API call
      setLoading(true);
      setError(null);
      try {
        await api.publishLesson(lessonId);
        alert('Lesson published successfully!');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to publish lesson');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleAddQuiz = async (lessonId: string) => {
    if (onAddQuiz) {
      await onAddQuiz(lessonId);
    } else {
      alert('Quiz functionality coming soon!');
    }
  };

  const selectedChap = chapters.find(
    c => String(c.chapterId) === String(selectedChapter)
  );

  return (
    <div className="space-y-4">
      {!showForm ? (
        <Button onClick={() => setShowForm(true)} className="gradient-primary text-primary-foreground">
          <Plus className="mr-2 h-4 w-4" /> Add Lesson
        </Button>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Add New Lesson</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddLesson} className="space-y-4">
              {error && (
                <div className="flex gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive">
                  <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <p className="text-sm">{error}</p>
                </div>
              )}

              <div className="space-y-2">
                <Label>Select Chapter *</Label>
                <Select value={selectedChapter} onValueChange={setSelectedChapter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a chapter" />
                  </SelectTrigger>

                  <SelectContent>
                    {chapters.map(c => (
                      <SelectItem key={c.chapterId} value={String(c.chapterId)}>
                        {c.chapterTitle}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Lesson Type *</Label>
                <Select 
                  value={formData.type}
                  onValueChange={e => {
                    setFormData({ ...formData, type: e as any, videoUrl: '', fileUrl: '', content: '' });
                    setSelectedFile(null);
                    setUploadedUrl(null);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="video">📹 Video Lesson (Upload or URL)</SelectItem>
                    <SelectItem value="pdf">📄 PDF Document</SelectItem>
                    <SelectItem value="text">📝 Text Content</SelectItem>
                    <SelectItem value="code">💻 Code Example</SelectItem>
                    <SelectItem value="quiz">❓ Quiz</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Lesson Title *</Label>
                <Input
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Introduction to Variables"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief summary of the lesson"
                  rows={2}
                />
              </div>

              {formData.type === 'video' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Video Upload *</Label>
                    <FileUploadField
                      label="Upload Video File"
                      accept="video/*"
                      maxSize={500}
                      value={selectedFile}
                      onFileSelected={setSelectedFile}
                      uploadedUrl={uploadedUrl}
                      isUploading={uploading}
                      helperText="Supported: MP4, WebM, OGG (Max 500MB)"
                    />
                  </div>
                  
                  {selectedFile && !uploadedUrl && (
                    <Button
                      type="button"
                      onClick={() => handleFileUpload(selectedFile)}
                      disabled={uploading || !selectedFile}
                      className="w-full"
                    >
                      {uploading ? 'Uploading Video...' : 'Upload Video'}
                    </Button>
                  )}

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-background px-2 text-muted-foreground">Or</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Video URL (YouTube, Vimeo, etc.)</Label>
                    <Input
                      value={formData.videoUrl}
                      onChange={e => setFormData({ ...formData, videoUrl: e.target.value })}
                      placeholder="https://youtube.com/watch?v=... or your video URL"
                    />
                  </div>
                </div>
              )}

              {formData.type === 'pdf' && (
                <div className="space-y-2">
                  <FileUploadField
                    label="Upload PDF Document *"
                    accept=".pdf"
                    maxSize={50}
                    value={selectedFile}
                    onFileSelected={setSelectedFile}
                    uploadedUrl={uploadedUrl}
                    isUploading={uploading}
                    required
                    helperText="PDF only (Max 50MB)"
                  />
                  {selectedFile && !uploadedUrl && (
                    <Button
                      type="button"
                      onClick={() => handleFileUpload(selectedFile)}
                      disabled={uploading || !selectedFile}
                      className="w-full"
                    >
                      {uploading ? 'Uploading PDF...' : 'Upload PDF'}
                    </Button>
                  )}
                </div>
              )}

              {formData.type === 'text' && (
                <div className="space-y-2">
                  <Label>Text Content *</Label>
                  <Textarea
                    value={formData.content}
                    onChange={e => setFormData({ ...formData, content: e.target.value })}
                    placeholder="Enter your lesson content here..."
                    rows={6}
                    required
                  />
                </div>
              )}

              {formData.type === 'code' && (
                <div className="space-y-2">
                  <Label>Code Content *</Label>
                  <Textarea
                    value={formData.content}
                    onChange={e => setFormData({ ...formData, content: e.target.value })}
                    placeholder="Paste your code here..."
                    rows={6}
                    required
                    className="font-mono text-xs"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label>Duration (minutes)</Label>
                <Input
                  type="number"
                  value={formData.duration}
                  onChange={e => setFormData({ ...formData, duration: e.target.value })}
                  placeholder="45"
                  min="0"
                />
              </div>

              <div className="flex gap-2">
                <Button 
                  type="submit" 
                  disabled={loading || uploading} 
                  className="gradient-primary text-primary-foreground"
                >
                  {loading ? 'Adding...' : 'Add Lesson'}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => {
                    setShowForm(false);
                    setError(null);
                    setSelectedFile(null);
                    setUploadedUrl(null);
                  }}
                  disabled={loading || uploading}
                >
                  Cancel
                </Button>
   
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {selectedChap && selectedChap.lessons && selectedChap.lessons.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{selectedChap.chapterTitle} - Lessons</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-[400px] overflow-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-background">
                  <TableRow>
                    <TableHead className="w-12">#</TableHead>
                    <TableHead>Lesson Title</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedChap.lessons.map((lesson, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="font-medium text-center">{idx + 1}</TableCell>
                      <TableCell className="font-medium">{lesson.title}</TableCell>
                      <TableCell>
                        <span className="capitalize">{lesson.type}</span>
                      </TableCell>
                      <TableCell>{lesson.duration} min</TableCell>
                      <TableCell>
                        {lesson.isPublished ? (
                          <span className="inline-flex items-center gap-1 text-green-600">
                            <CheckCircle className="h-3 w-3" />
                            <span className="text-xs">Published</span>
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">Draft</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleAddQuiz(lesson.lessonId!)}
                            className="h-8"
                          >
                            <FileQuestion className="h-3 w-3 mr-1" />
                            Quiz
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handlePublishLesson(lesson.lessonId!)}
                            className="h-8 gradient-primary"
                          >
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Publish
                          </Button>
                          <button className="p-2 hover:bg-destructive/10 rounded transition-colors">
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default LessonBuilder;