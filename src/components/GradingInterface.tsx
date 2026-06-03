import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { api } from '@/services/api';
import { Assignment, StudentAssignment } from '@/types/models';
import { AlertCircle, CheckCircle, Download, User } from 'lucide-react';

interface GradingInterfaceProps {
  assignment: Assignment;
  submissions: StudentAssignment[];
  onGradeSuccess?: (submission: StudentAssignment) => void;
}

export const GradingInterface = ({
  assignment,
  submissions,
  onGradeSuccess,
}: GradingInterfaceProps) => {
  const [selectedSubmission, setSelectedSubmission] = useState<StudentAssignment | null>(
    submissions[0] || null
  );
  const [score, setScore] = useState<string>(selectedSubmission?.score?.toString() || '');
  const [feedback, setFeedback] = useState<string>(selectedSubmission?.feedback || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Update form when selection changes
  useEffect(() => {
    if (selectedSubmission) {
      setScore(selectedSubmission.score?.toString() || '');
      setFeedback(selectedSubmission.feedback || '');
      setError(null);
    }
  }, [selectedSubmission]);

  const handleGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubmission) return;

    setError(null);
    setSuccess(false);

    const scoreNum = parseFloat(score);
    if (isNaN(scoreNum) || scoreNum < 0 || scoreNum > assignment.totalPoints) {
      setError(`Score must be between 0 and ${assignment.totalPoints}`);
      return;
    }

    setSubmitting(true);
    try {
      const graded = await api.gradeAssignment(
        assignment.id,
        selectedSubmission.studentId,
        {
          score: scoreNum,
          feedback,
        }
      );

      setSuccess(true);
      setSelectedSubmission(graded);

      if (onGradeSuccess) {
        onGradeSuccess(graded);
      }

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to grade assignment');
    } finally {
      setSubmitting(false);
    }
  };

  const pendingSubmissions = submissions.filter(s => s.status === 'submitted');
  const gradedSubmissions = submissions.filter(s => s.status === 'graded');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Submissions List */}
      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Submissions ({submissions.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 max-h-96 overflow-y-auto">
            {submissions.length === 0 ? (
              <p className="text-sm text-muted-foreground">No submissions yet</p>
            ) : (
              <>
                {pendingSubmissions.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-2">
                      PENDING ({pendingSubmissions.length})
                    </p>
                    {pendingSubmissions.map((sub) => (
                      <button
                        key={sub.id}
                        onClick={() => setSelectedSubmission(sub)}
                        className={`w-full text-left p-2 rounded-lg transition-colors mb-2 ${
                          selectedSubmission?.id === sub.id
                            ? 'bg-blue-100 border-2 border-blue-500'
                            : 'bg-secondary hover:bg-secondary/80'
                        }`}
                      >
                        <p className="text-sm font-medium">Student ID: {sub.studentId}</p>
                        <p className="text-xs text-muted-foreground">
                          {sub.submissionDate
                            ? new Date(sub.submissionDate).toLocaleDateString()
                            : 'No date'}
                        </p>
                      </button>
                    ))}
                  </div>
                )}

                {gradedSubmissions.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-green-600 mb-2">
                      GRADED ({gradedSubmissions.length})
                    </p>
                    {gradedSubmissions.map((sub) => (
                      <button
                        key={sub.id}
                        onClick={() => setSelectedSubmission(sub)}
                        className={`w-full text-left p-2 rounded-lg transition-colors mb-2 ${
                          selectedSubmission?.id === sub.id
                            ? 'bg-green-100 border-2 border-green-500'
                            : 'bg-secondary hover:bg-secondary/80'
                        }`}
                      >
                        <p className="text-sm font-medium">Student ID: {sub.studentId}</p>
                        <p className="text-xs font-semibold text-green-600">
                          {sub.score}/{assignment.totalPoints}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Grading Panel */}
      <div className="lg:col-span-2">
        {selectedSubmission ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <User className="h-4 w-4" />
                Grading Submission
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Submission Details */}
              <div className="space-y-3">
                <div>
                  <Label className="text-xs text-muted-foreground">Student ID</Label>
                  <p className="text-sm font-medium">{selectedSubmission.studentId}</p>
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">Submitted On</Label>
                  <p className="text-sm">
                    {selectedSubmission.submissionDate
                      ? new Date(selectedSubmission.submissionDate).toLocaleString()
                      : 'N/A'}
                  </p>
                </div>

                {assignment.type === 'submit_file' && selectedSubmission.submissionFile && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Uploaded File</Label>
                    <a
                      href={selectedSubmission.submissionFile}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-600 hover:underline text-sm"
                    >
                      <Download className="h-3 w-3" />
                      Download Submission
                    </a>
                  </div>
                )}

                {assignment.type === 'submit_text' && selectedSubmission.submissionContent && (
                  <div>
                    <Label className="text-xs text-muted-foreground mb-2 block">Student Answer</Label>
                    <div className="p-3 bg-secondary rounded-lg border max-h-48 overflow-y-auto">
                      <p className="text-sm whitespace-pre-wrap">{selectedSubmission.submissionContent}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Grading Form */}
              {selectedSubmission.status !== 'graded' ? (
                <form onSubmit={handleGrade} className="space-y-4 border-t pt-4">
                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  {success && (
                    <Alert className="border-green-200 bg-green-50">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <AlertDescription className="text-green-700">
                        Assignment graded successfully!
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-2">
                    <Label>Score out of {assignment.totalPoints}</Label>
                    <Input
                      type="number"
                      value={score}
                      onChange={(e) => setScore(e.target.value)}
                      placeholder="0"
                      min="0"
                      max={assignment.totalPoints}
                      step="0.5"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Feedback (Optional)</Label>
                    <Textarea
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Provide constructive feedback for the student..."
                      rows={4}
                    />
                    <p className="text-xs text-muted-foreground">
                      {feedback.length} characters
                    </p>
                  </div>

                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full gradient-primary text-primary-foreground"
                  >
                    {submitting ? 'Saving Grade...' : 'Save Grade'}
                  </Button>
                </form>
              ) : (
                <div className="border-t pt-4 space-y-4">
                  <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <p className="text-sm text-green-700">Already graded</p>
                  </div>

                  <div>
                    <Label className="text-xs text-muted-foreground">Score</Label>
                    <p className="text-2xl font-bold text-green-600">
                      {selectedSubmission.score}/{assignment.totalPoints}
                    </p>
                  </div>

                  {selectedSubmission.feedback && (
                    <div>
                      <Label className="text-xs text-muted-foreground mb-2 block">Your Feedback</Label>
                      <div className="p-3 bg-secondary rounded-lg border">
                        <p className="text-sm whitespace-pre-wrap">{selectedSubmission.feedback}</p>
                      </div>
                    </div>
                  )}

                  <Button
                    onClick={() => {
                      setScore('');
                      setFeedback('');
                    }}
                    variant="outline"
                    className="w-full"
                  >
                    Clear and Reset Grade
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">Select a submission to grade</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default GradingInterface;
