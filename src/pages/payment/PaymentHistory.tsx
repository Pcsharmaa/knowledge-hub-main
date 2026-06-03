import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Payment } from '@/types/models';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const PaymentHistory = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  useEffect(() => { api.getPayments('1').then(setPayments); }, []);

  return (
    <div className="container py-8">
      <h1 className="font-display text-3xl font-bold mb-6">Payment History</h1>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map(p => (
                <TableRow key={p.id}>
                  <TableCell>{new Date(p.date).toLocaleDateString()}</TableCell>
                  <TableCell className="font-medium">${p.amount}</TableCell>
                  <TableCell>{p.method}</TableCell>
                  <TableCell><Badge variant={p.status === 'completed' ? 'default' : 'secondary'} className="capitalize">{p.status}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentHistory;
