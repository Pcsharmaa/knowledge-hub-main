import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const revenueData = [
  { month: 'Jan', revenue: 18400 }, { month: 'Feb', revenue: 22800 }, { month: 'Mar', revenue: 31200 },
  { month: 'Apr', revenue: 28900 }, { month: 'May', revenue: 34500 }, { month: 'Jun', revenue: 42100 },
];

const enrollmentData = [
  { month: 'Jan', enrollments: 120 }, { month: 'Feb', enrollments: 180 }, { month: 'Mar', enrollments: 250 },
  { month: 'Apr', enrollments: 220 }, { month: 'May', enrollments: 310 }, { month: 'Jun', enrollments: 380 },
];

const AdminReports = () => (
  <div>
    <h1 className="font-display text-2xl font-bold mb-6">Reports & Analytics</h1>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardContent className="p-6">
          <CardTitle className="font-display text-lg mb-4">Revenue Report</CardTitle>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="revenue" fill="hsl(38, 92%, 50%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <CardTitle className="font-display text-lg mb-4">Enrollment Trends</CardTitle>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={enrollmentData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="enrollments" stroke="hsl(222, 65%, 22%)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  </div>
);

export default AdminReports;
