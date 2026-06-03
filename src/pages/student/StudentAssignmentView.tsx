import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '@/services/api';
import { Assignment, Enrollment, StudentAssignment } from '@/types/models';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useRole, useAuth } from '@/contexts/AuthContext';
import AssignmentSubmission from '@/components/AssignmentSubmission';
import { ArrowLeft } from 'lucide-react';

const StudentAssignmentView = () => {
  const { assignmentId } = useParams<{ assignmentId?: string }>();
  const navigate = useNavigate();
  const role = useRole();
  const { user } = useAuth();
  const userId = user?.id || '';
  const { toast } = useToast();

  const [assignments, setAssignments] = useState<Array<{ assignment: Assignment; courseTitle: string; courseId: string }>>([]);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [submission, setSubmission] = useState<StudentAssignment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (role !== 'student') return;
    loadAssignments();
  }, [role, userId]);

  useEffect(() => {
    if (!assignments.length) return;
    const selected = assignmentId
      ? assignments.find(item => item.assignment.id === assignmentId)
      : assignments[0];

    if (selected) {
      setSelectedAssignment(selected.assignment);
      if (userId) {
        fetchSubmission(selected.assignment.id, userId);
      }
    } else {
      setSelectedAssignment(null);
      setSubmission(null);
    }
  }, [assignments, assignmentId, userId]);

  const loadAssignments = async () => {
    setLoading(true);
    setError(null);

    try {
      const enrollments = await api.getEnrollments();
      const fetched = await Promise.all(
        enrollments.map(async (enrollment: Enrollment) => {
          const courseId = enrollment.course?.courseId || enrollment.courseId || enrollment.course?.id;
          if (!courseId) return [] as Array<{ assignment: Assignment; courseTitle: string; courseId: string }>;

          const courseAssignments = await api.getAssignments(courseId);
          return courseAssignments.map(assignment => ({
            assignment,
            courseTitle: enrollment.course?.title || 'Course',
            courseId,
          }));
        })
      );

      setAssignments(fetched.flat());
    } catch (err) {
      console.error('Failed to load assignments', err);
      setError('Failed to load assignments. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const fetchSubmission = async (assignmentIdToFetch: string, studentId: string) => {
    try {
      const existing = await api.getStudentAssignmentSubmission(assignmentIdToFetch, studentId);
      setSubmission(existing);
    } catch {
      setSubmission(null);
    }
  };

  const handleAssignmentSelect = (assignmentIdToSelect: string) => {
    navigate(`/student/assignments/${assignmentIdToSelect}`);
  };

  const handleSubmitSuccess = (updatedSubmission: StudentAssignment) => {
    setSubmission(updatedSubmission);
    toast({ title: 'Success', description: 'Assignment submitted successfully!' });
  };

  if (role !== 'student') {
    return <div>Access Denied</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Student Assignments</h1>
          <p className="text-sm text-muted-foreground">Submit work and review assignment status for your enrolled courses.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => navigate('/student')}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to dashboard
        </Button>
      </div>

      <div className="grid lg:grid-cols-[320px_1fr] gap-6">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Assignment Queue</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {loading ? (
                <p className="text-muted-foreground">Loading assignments...</p>
              ) : error ? (
                <p className="text-destructive">{error}</p>
              ) : assignments.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-sm text-muted-foreground">No assignments found for your enrolled courses.</p>
                </div>
              ) : (
                assignments.map(({ assignment, courseTitle }) => {
                  const isActive = selectedAssignment?.id === assignment.id;
                  return (
                    <button
                      key={assignment.id}
                      type="button"
                      onClick={() => handleAssignmentSelect(assignment.id)}
                      className={`w-full rounded-xl border p-4 text-left transition ${isActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary hover:bg-secondary'}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold">{assignment.title}</p>
                          <p className="text-xs text-muted-foreground">{courseTitle}</p>
                        </div>
                        <Badge>{assignment.type.replace('_', ' ')}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-3">Due {new Date(assignment.dueDate).toLocaleDateString()}</p>
                    </button>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          {loading ? (
            <Card>
              <CardContent className="py-12 text-center">Loading assignment details...</CardContent>
            </Card>
          ) : selectedAssignment ? (
            <AssignmentSubmission
              assignment={selectedAssignment}
              studentId={userId}
              existingSubmission={submission ?? undefined}
              onSubmitSuccess={handleSubmitSuccess}
            />
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">Select an assignment to view instructions and submit your work.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentAssignmentView;
