import { useState,useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, AlertCircle, Paperclip } from 'lucide-react';
import { api } from '@/services/api';
import { FileUploadField } from '@/components/FileUploadField';

interface Assignment {
  id?: string;
  title: string;
  description: string;
  instructions: string;
  type: 'submit_file' | 'submit_text' | 'multiple_choice' | 'quiz';
  totalPoints: number;
  dueDate: string;
  attachmentUrl?: string;
  lessonId?: string;
}

interface Chapter {
  chapterId?: string;
  chapterTitle: string;
  assignments?: Assignment[];
  lessons?: any[];
}

interface Props {
  chapters: Chapter[];
  onAddAssignment: (chapterId: string, assignment: Assignment) => Promise<void>;
}

const AssignmentBuilder = ({ chapters, onAddAssignment }: Props) => {
  
  debugger;
  const [selectedChapter, setSelectedChapter] = useState<string>('');
  const [selectedLesson, setSelectedLesson] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Assignment>({
    title: '',
    description: '',
    instructions: '',
    type: 'submit_file',
    totalPoints: 100,
    dueDate: '',
    attachmentUrl: '',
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
  }, [chapters, selectedChapter]);

  const handleFileUpload = async (file: File) => {
    debugger;
    setUploading(true);
    setError(null);
    try {
      const uploadedData = await api.uploadAssignmentFile(file);
        console.log("File uploaded successfully:", uploadedData);
      setFormData({ ...formData, attachmentUrl: uploadedData.url });
      setUploadedUrl(uploadedData.url);
      setSelectedFile(null);

      console.log("File uploaded successfully:", uploadedData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  // ✅ CORRECTED: use the prop onAddAssignment, manage local loading/error, reset form on success
  const handleSubmit = async (e: React.FormEvent) => {
    debugger;
    e.preventDefault();
    if (!selectedChapter) {
      setError('Please select a chapter');
      return;
    }
    if (!formData.title || !formData.instructions || !formData.dueDate) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const assignmentToSend: Assignment = {
        ...formData,
        lessonId: selectedLesson || undefined,
      };
      await onAddAssignment(selectedChapter, assignmentToSend);

      // Reset form after successful addition
      setFormData({
        title: '',
        description: '',
        instructions: '',
        type: 'submit_file',
        totalPoints: 100,
        dueDate: '',
        attachmentUrl: '',
      });
      setSelectedLesson('');
      setSelectedFile(null);
      setUploadedUrl(null);
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add assignment');
    } finally {
      setLoading(false);
    }
  };

  const handlePublishAssignment = async (assignmentId: string) => {
    setLoading(true);
    setError(null);
    try {
      await api.publishAssignment(assignmentId);
      alert('Assignment published successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish assignment');
    } finally {
      setLoading(false);
    }
  };

  const selectedChap = chapters.find(c => String(c.chapterId) === String(selectedChapter));


  return (
    <div className="space-y-4">
      {!showForm ? (
        <Button onClick={() => setShowForm(true)} className="gradient-primary text-primary-foreground">
          <Plus className="mr-2 h-4 w-4" /> Create Assignment
        </Button>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Create New Assignment</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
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

              {selectedChap && selectedChap.lessons && selectedChap.lessons.length > 0 && (
                <div className="space-y-2">
                  <Label>Select Lesson (Optional)</Label>
                  <Select value={selectedLesson} onValueChange={setSelectedLesson}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a lesson" />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedChap.lessons.map(l => (
                        <SelectItem key={l.lessonId} value={String(l.lessonId)}>
                          {l.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label>Assignment Title *</Label>
                <Input
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Programming Assignment 1"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief overview of the assignment"
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label>Instructions *</Label>
                <Textarea
                  value={formData.instructions}
                  onChange={e => setFormData({ ...formData, instructions: e.target.value })}
                  placeholder="Detailed instructions for completing the assignment..."
                  rows={4}
                  required
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex gap-2 mb-3">
                  <Paperclip className="h-4 w-4 text-blue-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-900">Attach supporting materials (optional)</p>
                    <p className="text-xs text-blue-700">Upload rubric, template, example solution, or any helpful files</p>
                  </div>
                </div>

                <FileUploadField
                  label="Upload Assignment Attachment"
                  accept=".pdf,.doc,.docx,.xlsx,.xls,.ppt,.pptx,.zip"
                  maxSize={100}
                  value={selectedFile}
                  onFileSelected={setSelectedFile}
                  uploadedUrl={uploadedUrl}
                  isUploading={uploading}
                  helperText="PDF, Word, Excel, PowerPoint, ZIP (Max 100MB)"
                />

                {selectedFile && !uploadedUrl && (
                  <Button
                    type="button"
                    onClick={() => handleFileUpload(selectedFile)}
                    disabled={uploading || !selectedFile}
                    className="w-full mt-3"
                    variant="outline"
                  >
                    {uploading ? 'Uploading...' : 'Upload Attachment'}
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Assignment Type *</Label>
                  <Select 
                    value={formData.type} 
                    onValueChange={(value) => setFormData({ ...formData, type: value as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="submit_file">📄 Submit File</SelectItem>
                      <SelectItem value="submit_text">📝 Submit Text</SelectItem>
                      <SelectItem value="multiple_choice">🎯 Multiple Choice</SelectItem>
                      <SelectItem value="quiz">❓ Quiz</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Total Points</Label>
                  <Input
                    type="number"
                    value={formData.totalPoints}
                    onChange={e => setFormData({ ...formData, totalPoints: parseInt(e.target.value) || 0 })}
                    placeholder="100"
                    min="0"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Due Date *</Label>
                  <Input
                    type="datetime-local"
                    value={formData.dueDate}
                    onChange={e => setFormData({ ...formData, dueDate: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button 
                  type="submit" 
                  disabled={loading || uploading} 
                  className="gradient-primary text-primary-foreground"
                >
                  {loading ? 'Creating...' : 'Create Assignment'}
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

      {selectedChap && selectedChap.assignments && selectedChap.assignments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{selectedChap.chapterTitle} - Assignments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {selectedChap.assignments.map((assignment, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-secondary rounded-lg hover:bg-secondary/80 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{assignment.title}</p>
                      {assignment.attachmentUrl && (
                        <Paperclip className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {assignment.totalPoints} points • Due: {new Date(assignment.dueDate).toLocaleDateString()} • {assignment.type.replace('_', ' ')}
                    </p>
                  </div>
                  <button className="p-2 hover:bg-destructive/10 rounded transition-colors">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AssignmentBuilder;