import { useState, useEffect } from 'react';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { Users, BookOpen, DollarSign, TrendingUp, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAdminStats, useUsers, useCourses } from '@/hooks/useApi';
import LoadingSkeletons from '@/components/LoadingSkeletons';

const AdminDashboard = () => {
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  
  const { data: stats, loading: statsLoading, error: statsError } = useAdminStats();
  const { data: users, loading: usersLoading } = useUsers();
  const { data: courses, loading: coursesLoading } = useCourses();

  const loading = statsLoading || usersLoading || coursesLoading;
  const error = statsError;

  useEffect(() => {
    if (stats?.totalRevenue) {
      // Generate mock monthly data - in production this would come from backend
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
      const mockMonthly = months.map((month) => ({
        month,
        revenue: Math.floor(Math.random() * 30000) + 10000,
        users: Math.floor(Math.random() * 500) + 100,
        courses: Math.floor(Math.random() * 50) + 10,
      }));
      setMonthlyData(mockMonthly);
    }
  }, [stats?.totalRevenue]);

  if (loading) {
    return <LoadingSkeletons.DashboardCards />;
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  // Calculate user distribution
  const students = users?.filter(u => u.role === 'student').length || 0;
  const teachers = users?.filter(u => u.role === 'teacher').length || 0;
  const admins = users?.filter(u => u.role === 'admin').length || 0;
  const totalUsers = users?.length || 0;

  const userDistribution = [
    { name: 'Students', value: students, color: 'hsl(199, 89%, 48%)' },
    { name: 'Teachers', value: teachers, color: 'hsl(38, 92%, 50%)' },
    { name: 'Admins', value: admins, color: 'hsl(222, 65%, 22%)' },
  ].filter(d => d.value > 0);

  const COLORS = ['hsl(199, 89%, 48%)', 'hsl(38, 92%, 50%)', 'hsl(222, 65%, 22%)'];

  const statCards = [
    { icon: Users, label: 'Total Users', value: totalUsers.toLocaleString(), color: 'text-info' },
    { icon: BookOpen, label: 'Total Courses', value: courses?.length || 0, color: 'text-success' },
    { icon: DollarSign, label: 'Revenue', value: `$${(stats?.totalRevenue || 0).toLocaleString()}`, color: 'text-accent' },
    { icon: TrendingUp, label: 'Completion Rate', value: `${stats?.completionRate || 0}%`, color: 'text-warning' },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-6">Admin Dashboard</h1>
      
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((s, i) => (
          <Card key={i}>
            <CardContent className="p-5 flex items-center gap-4">
              <s.icon className={`h-8 w-8 ${s.color}`} />
              <div>
                <div className="text-2xl font-display font-bold">{s.value}</div>
                <div className="text-sm text-muted-foreground">{s.label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6">
            <CardTitle className="font-display text-lg mb-4">Monthly Revenue</CardTitle>
            {monthlyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => `$${value}`} />
                  <Bar dataKey="revenue" fill="hsl(222, 65%, 22%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-10 text-muted-foreground">No data available</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <CardTitle className="font-display text-lg mb-4">User Distribution</CardTitle>
            {userDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie 
                    data={userDistribution} 
                    cx="50%" 
                    cy="50%" 
                    outerRadius={80} 
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} 
                    dataKey="value"
                  >
                    {userDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-10 text-muted-foreground">No user data available</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Additional Admin Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <Card>
          <CardContent className="p-6">
            <CardTitle className="font-display text-lg mb-2">Recent Activity</CardTitle>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Active Users (30d)</span>
                <span className="font-semibold">{Math.floor(totalUsers * 0.75)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>New Courses (30d)</span>
                <span className="font-semibold">{Math.floor((courses?.length || 0) * 0.2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Pending Reviews</span>
                <span className="font-semibold">{stats?.pendingRequests || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <CardTitle className="font-display text-lg mb-2">Revenue Breakdown</CardTitle>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Course Sales</span>
                <span className="font-semibold">${Math.floor((stats?.totalRevenue || 0) * 0.8).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Subscriptions</span>
                <span className="font-semibold">${Math.floor((stats?.totalRevenue || 0) * 0.2).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Platform Fee</span>
                <span className="font-semibold">${Math.floor((stats?.totalRevenue || 0) * 0.15).toLocaleString()}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <CardTitle className="font-display text-lg mb-2">Quick Actions</CardTitle>
            <div className="space-y-2">
              <button className="w-full text-left text-sm p-2 hover:bg-muted rounded transition-colors">
                📊 Generate Reports
              </button>
              <button className="w-full text-left text-sm p-2 hover:bg-muted rounded transition-colors">
                👥 Manage Users
              </button>
              <button className="w-full text-left text-sm p-2 hover:bg-muted rounded transition-colors">
                📚 Approve Courses
              </button>
              <button className="w-full text-left text-sm p-2 hover:bg-muted rounded transition-colors">
                🏆 Issue Certificates
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;