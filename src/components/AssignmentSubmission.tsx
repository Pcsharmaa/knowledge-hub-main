import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { api } from '@/services/api';
import { Assignment, StudentAssignment } from '@/types/models';
import { FileUploadField } from '@/components/FileUploadField';
import { AlertCircle, CheckCircle, Clock, FileText } from 'lucide-react';

interface AssignmentSubmissionProps {
  assignment: Assignment;
  studentId: string;
  existingSubmission?: StudentAssignment;
  onSubmitSuccess?: (submission: StudentAssignment) => void;
}

export const AssignmentSubmission = ({
  assignment,
  studentId,
  existingSubmission,
  onSubmitSuccess,
}: AssignmentSubmissionProps) => {
  const [submissionContent, setSubmissionContent] = useState<string>(existingSubmission?.submissionContent || '');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const isOverdue = new Date(assignment.dueDate) < new Date();
  const isSubmitted = existingSubmission && existingSubmission.status !== 'pending';
  const isGraded = existingSubmission?.status === 'graded';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (assignment.type === 'submit_text' && !submissionContent.trim()) {
      setError('Please enter your submission text');
      return;
    }

    if (assignment.type === 'submit_file' && !selectedFile && !existingSubmission) {
      setError('Please select a file to submit');
      return;
    }

    setUploading(true);
    try {
      const submissionData: any = {
        studentId,
        assignmentId: assignment.id,
      };

      if (assignment.type === 'submit_text') {
        submissionData.content = submissionContent;
      } else if (assignment.type === 'submit_file' && selectedFile) {
        submissionData.file = selectedFile;
      }

      const submission = await api.submitAssignmentFile(assignment.id.toString(), submissionData);
      setSuccess(true);
      setSubmissionContent('');
      setSelectedFile(null);
      
      if (onSubmitSuccess) {
        onSubmitSuccess(submission);
      }

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit assignment');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Assignment Details */}
      <Card>
        <CardHeader>
          <CardTitle>{assignment.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Instructions</p>
            <p className="text-sm mt-1">{assignment.instructions}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Total Points</p>
              <p className="text-lg font-semibold">{assignment.totalPoints}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Due Date</p>
              <p className={`text-lg font-semibold ${isOverdue ? 'text-destructive' : ''}`}>
                {new Date(assignment.dueDate).toLocaleDateString()}
              </p>
            </div>
          </div>

          {isOverdue && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>This assignment is overdue. Late submissions may not be accepted.</AlertDescription>
            </Alert>
          )}

          {assignment.attachmentUrl && (
            <div className="p-3 bg-secondary rounded-lg flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <a href={assignment.attachmentUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
                Download supporting materials
              </a>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Submission Status */}
      {existingSubmission && (
        <Card className={isGraded ? 'border-green-200 bg-green-50' : 'border-blue-200 bg-blue-50'}>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <CheckCircle className={`h-4 w-4 ${isGraded ? 'text-green-600' : 'text-blue-600'}`} />
              {isGraded ? 'Graded' : 'Submitted'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-muted-foreground">Submitted on</p>
                <p className="text-sm font-medium">
                  {existingSubmission.submissionDate ? new Date(existingSubmission.submissionDate).toLocaleString() : 'N/A'}
                </p>
              </div>
              {isGraded && (
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Score</p>
                  <p className="text-2xl font-bold text-green-600">{existingSubmission.score}/{assignment.totalPoints}</p>
                </div>
              )}
            </div>

            {existingSubmission.feedback && (
              <div className="p-3 bg-white rounded border-l-4 border-blue-500">
                <p className="text-xs font-medium text-muted-foreground mb-1">Feedback</p>
                <p className="text-sm">{existingSubmission.feedback}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Submission Form */}
      {!isSubmitted && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Submit Assignment</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {success && (
                <Alert className="border-green-200 bg-green-50">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-700">Assignment submitted successfully!</AlertDescription>
                </Alert>
              )}

              {assignment.type === 'submit_text' && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Your Answer</label>
                  <Textarea
                    value={submissionContent}
                    onChange={(e) => setSubmissionContent(e.target.value)}
                    placeholder="Type your answer here..."
                    rows={6}
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">
                    {submissionContent.length} characters
                  </p>
                </div>
              )}

              {assignment.type === 'submit_file' && (
                <div className="space-y-2">
                  <FileUploadField
                    label="Upload Your Submission"
                    accept="*"
                    maxSize={100}
                    value={selectedFile}
                    onFileSelected={setSelectedFile}
                    isUploading={uploading}
                    required={!existingSubmission}
                    helperText="Supported formats: Any file type (Max 100MB)"
                  />
                </div>
              )}

              {assignment.type === 'multiple_choice' && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-900">Multiple choice questions will be shown here</p>
                </div>
              )}

              {assignment.type === 'quiz' && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-900">Quiz interface will be shown here</p>
                </div>
              )}

              <Button
                type="submit"
                disabled={uploading}
                className="w-full gradient-primary text-primary-foreground"
              >
                {uploading ? 'Submitting...' : 'Submit Assignment'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AssignmentSubmission;
