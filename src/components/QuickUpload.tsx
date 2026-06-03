import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FileUploadField } from '@/components/FileUploadField';
import { api } from '@/services/api';
import { AlertCircle, CheckCircle, Upload, FileText, Video } from 'lucide-react';

interface UploadedFile {
  id: string;
  title: string;
  type: 'video' | 'document';
  url: string;
  uploadedAt: string;
}

const QuickUpload = () => {
  const [uploadType, setUploadType] = useState<'video' | 'document'>('video');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  const handleFileUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file');
      return;
    }

    if (!formData.title.trim()) {
      setError('Please enter a title');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      let uploadedData;

      if (uploadType === 'video') {
        uploadedData = await api.uploadVideo(selectedFile);
      } else {
        uploadedData = await api.uploadDocument(selectedFile);
      }

      if (uploadedData) {
        setUploadedUrl(uploadedData.url);
        setSuccess(true);

        // Add to uploaded files list
        const newFile: UploadedFile = {
          id: Date.now().toString(),
          title: formData.title,
          type: uploadType,
          url: uploadedData.url,
          uploadedAt: new Date().toLocaleDateString(),
        };
        setUploadedFiles([newFile, ...uploadedFiles]);

        // Reset form after 2 seconds
        setTimeout(() => {
          setFormData({ title: '', description: '' });
          setSelectedFile(null);
          setUploadedUrl(null);
          setSuccess(false);
        }, 2000);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-info" />
            Quick Upload Center
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="video" onValueChange={(v: any) => setUploadType(v)} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="video" className="flex items-center gap-2">
                <Video className="h-4 w-4" />
                Video
              </TabsTrigger>
              <TabsTrigger value="document" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Document
              </TabsTrigger>
            </TabsList>

            <TabsContent value="video" className="space-y-4">
              <div className="space-y-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {success && (
                  <Alert className="border-green-200 bg-green-50">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      ✓ Video uploaded successfully! Add it to your lessons in the Course Builder.
                    </AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label>Video Title *</Label>
                  <Input
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Python Basics - Introduction"
                    disabled={uploading}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Brief description of the video content"
                    rows={3}
                    disabled={uploading}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Video File *</Label>
                  <FileUploadField
                    label="Upload Video"
                    accept="video/*"
                    maxSize={500}
                    value={selectedFile}
                    onFileSelected={setSelectedFile}
                    uploadedUrl={uploadedUrl}
                    isUploading={uploading}
                    helperText="Supported: MP4, WebM, OGG (Max 500MB)"
                  />
                </div>

                <Button
                  onClick={handleFileUpload}
                  disabled={uploading || !selectedFile || !formData.title.trim()}
                  className="w-full gradient-primary text-primary-foreground"
                >
                  {uploading ? 'Uploading Video...' : 'Upload Video'}
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="document" className="space-y-4">
              <div className="space-y-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {success && (
                  <Alert className="border-green-200 bg-green-50">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      ✓ Document uploaded successfully! Add it to your lessons in the Course Builder.
                    </AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label>Document Title *</Label>
                  <Input
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Chapter 1 - Fundamentals"
                    disabled={uploading}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Brief description of the document content"
                    rows={3}
                    disabled={uploading}
                  />
                </div>

                <div className="space-y-2">
                  <Label>PDF File *</Label>
                  <FileUploadField
                    label="Upload PDF Document"
                    accept=".pdf"
                    maxSize={50}
                    value={selectedFile}
                    onFileSelected={setSelectedFile}
                    uploadedUrl={uploadedUrl}
                    isUploading={uploading}
                    helperText="PDF only (Max 50MB)"
                  />
                </div>

                <Button
                  onClick={handleFileUpload}
                  disabled={uploading || !selectedFile || !formData.title.trim()}
                  className="w-full gradient-primary text-primary-foreground"
                >
                  {uploading ? 'Uploading Document...' : 'Upload Document'}
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {uploadedFiles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recently Uploaded ({uploadedFiles.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {uploadedFiles.map(file => (
                <div key={file.id} className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                  <div className="flex items-center gap-3">
                    {file.type === 'video' ? (
                      <Video className="h-5 w-5 text-info" />
                    ) : (
                      <FileText className="h-5 w-5 text-info" />
                    )}
                    <div className="flex-1">
                      <p className="font-medium text-sm">{file.title}</p>
                      <p className="text-xs text-muted-foreground">Uploaded: {file.uploadedAt}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.open(file.url, '_blank')}
                  >
                    View
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Alert className="bg-blue-50 border-blue-200">
        <AlertCircle className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-900">
          💡 <strong>Next Step:</strong> After uploading, go to <strong>Course Builder → Lessons tab</strong> to add these files to your lessons.
        </AlertDescription>
      </Alert>
    </div>
  );
};

export default QuickUpload;
