import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Certificate } from '@/types/models';
import { Card, CardContent } from '@/components/ui/card';
import { Award, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRole } from '@/contexts/AuthContext';

const Certificates = () => {
  const role = useRole();
  if (role !== 'student') return <div>Access Denied</div>;

  const [certs, setCerts] = useState<Certificate[]>([]);
  useEffect(() => { api.getCertificates().then(setCerts).catch(console.error); }, []);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-6">Certificates</h1>
      {certs.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">Complete a course to earn your first certificate!</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certs.map(cert => (
            <Card key={cert.id} className="border-2 border-accent/20">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 rounded-full bg-accent/10">
                  <Award className="h-8 w-8 text-accent" />
                </div>
                <div className="flex-1">
                  <h3 className="font-display font-semibold">{cert.courseName}</h3>
                  <p className="text-sm text-muted-foreground">Issued {new Date(cert.issuedAt).toLocaleDateString()}</p>
                </div>
                <Button size="sm" variant="outline"><Download className="h-4 w-4 mr-1" /> PDF</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Certificates;
