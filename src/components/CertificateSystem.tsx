import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { api } from '@/services/api';
import { Certificate, CertificateTemplate } from '@/types/models';
import { Award, Download, AlertCircle, CheckCircle, Edit2, Save } from 'lucide-react';

interface CertificateSystemProps {
  courseId: string;
  userId?: string;
  isTeacher?: boolean;
}

export const CertificateSystem = ({
  courseId,
  userId,
  isTeacher = false,
}: CertificateSystemProps) => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [template, setTemplate] = useState<CertificateTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(false);
  const [templateData, setTemplateData] = useState({
    title: 'Certificate of Completion',
    description: '',
    minimumPassingScore: 70,
    issuerName: 'Knowledge Hub',
  });

  useEffect(() => {
    loadCertificates();
    if (isTeacher) {
      loadTemplate();
    }
  }, [courseId, userId, isTeacher]);

  const loadCertificates = async () => {
    setLoading(true);
    try {
      const data = await api.getCertificates(courseId);
      setCertificates(userId ? data.filter(c => c.userId === userId) : data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load certificates');
    } finally {
      setLoading(false);
    }
  };

  const loadTemplate = async () => {
    try {
      const data = await api.getCertificateTemplate(courseId);
      setTemplate(data);
      setTemplateData({
        title: data.title,
        description: data.description,
        minimumPassingScore: data.minimumPassingScore,
        issuerName: data.issuerName,
      });
    } catch (err) {
      // Template might not exist yet
      setTemplate(null);
    }
  };

  const handleGenerateCertificate = async (studentId: string) => {
    setError(null);
    setSuccess(false);

    try {
      const certificate = await api.generateCertificate(courseId, studentId);
      setCertificates([...certificates, certificate]);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate certificate');
    }
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    try {
      const savedTemplate = await api.createCertificateTemplate(courseId, {
        title: templateData.title,
        description: templateData.description,
        minimumPassingScore: templateData.minimumPassingScore,
        issuerName: templateData.issuerName,
        template: '<div>Certificate Template HTML</div>', // Placeholder
        courseId,
        createdAt: new Date().toISOString(),
      });

      setTemplate(savedTemplate);
      setEditingTemplate(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save template');
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          Loading certificate information...
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Student View - Earned Certificates */}
      {!isTeacher && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-yellow-600" />
                <CardTitle>Your Certificates</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {success && (
                <Alert className="border-green-200 bg-green-50 mb-4">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-700">Certificate generated!</AlertDescription>
                </Alert>
              )}

              {certificates.length === 0 ? (
                <div className="text-center py-8">
                  <Award className="h-12 w-12 text-muted-foreground mx-auto mb-2 opacity-50" />
                  <p className="text-muted-foreground">
                    Complete the course to earn your certificate!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {certificates.map((cert) => (
                    <div key={cert.id} className="relative overflow-hidden rounded-lg border-2 border-yellow-400 bg-yellow-50 p-6 text-center">
                      <div className="absolute top-2 right-2 text-3xl opacity-20">🏆</div>

                      <div className="mb-4">
                        <Award className="h-12 w-12 text-yellow-600 mx-auto mb-2" />
                      </div>

                      <h3 className="text-xl font-bold text-yellow-900 mb-1">
                        Certificate of Completion
                      </h3>
                      <p className="text-sm text-yellow-700 mb-4">
                        {cert.courseName}
                      </p>

                      <p className="text-xs text-yellow-600 mb-4">
                        Issued on {new Date(cert.issuedAt).toLocaleDateString()}
                      </p>

                      <a
                        href={cert.certificateUrl}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-sm font-medium"
                      >
                        <Download className="h-4 w-4" />
                        Download Certificate
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Teacher View - Template Management */}
      {isTeacher && (
        <div className="space-y-4">
          {/* Template Management */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Certificate Template</CardTitle>
                {!editingTemplate && (
                  <Button
                    onClick={() => setEditingTemplate(true)}
                    variant="outline"
                    size="sm"
                  >
                    <Edit2 className="h-4 w-4 mr-2" /> Edit Template
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {editingTemplate ? (
                <form onSubmit={handleSaveTemplate} className="space-y-4">
                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-2">
                    <Label>Certificate Title</Label>
                    <Input
                      value={templateData.title}
                      onChange={(e) => setTemplateData({ ...templateData, title: e.target.value })}
                      placeholder="Certificate of Completion"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      value={templateData.description}
                      onChange={(e) => setTemplateData({ ...templateData, description: e.target.value })}
                      placeholder="Certificate description..."
                      rows={2}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Minimum Passing Score (%)</Label>
                      <Input
                        type="number"
                        value={templateData.minimumPassingScore}
                        onChange={(e) =>
                          setTemplateData({
                            ...templateData,
                            minimumPassingScore: parseInt(e.target.value) || 70,
                          })
                        }
                        min="0"
                        max="100"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Issuer Name</Label>
                      <Input
                        value={templateData.issuerName}
                        onChange={(e) => setTemplateData({ ...templateData, issuerName: e.target.value })}
                        placeholder="Knowledge Hub"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 border-t pt-4">
                    <Button type="submit" className="gradient-primary text-primary-foreground flex-1">
                      <Save className="h-4 w-4 mr-2" />
                      Save Template
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setEditingTemplate(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="space-y-3">
                  <div className="p-3 bg-secondary rounded-lg">
                    <p className="text-sm font-medium">{templateData.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Minimum Score: {templateData.minimumPassingScore}% • Issuer: {templateData.issuerName}
                    </p>
                  </div>

                  {templateData.description && (
                    <p className="text-sm text-muted-foreground">{templateData.description}</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Issue Certificates */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Issue Certificates to Students</CardTitle>
            </CardHeader>
            <CardContent>
              {success && (
                <Alert className="border-green-200 bg-green-50 mb-4">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-700">Certificate issued successfully!</AlertDescription>
                </Alert>
              )}

              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Manually issue certificates to students who have completed the course.
                </p>

                <div className="space-y-2">
                  <Label>Student ID</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter student ID..."
                      id="student-id"
                    />
                    <Button
                      onClick={() => {
                        const input = document.getElementById('student-id') as HTMLInputElement;
                        if (input.value) {
                          handleGenerateCertificate(input.value);
                          input.value = '';
                        }
                      }}
                      className="gradient-primary text-primary-foreground"
                    >
                      Issue Certificate
                    </Button>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground">
                  Certificates will be automatically generated for students who meet the minimum passing score.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Issued Certificates List */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Issued Certificates ({certificates.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {certificates.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">
                  No certificates issued yet
                </p>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {certificates.map((cert) => (
                    <div key={cert.id} className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                      <div>
                        <p className="text-sm font-medium">Student: {cert.userId}</p>
                        <p className="text-xs text-muted-foreground">
                          Issued: {new Date(cert.issuedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <a
                        href={cert.certificateUrl}
                        className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                      >
                        View
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default CertificateSystem;
