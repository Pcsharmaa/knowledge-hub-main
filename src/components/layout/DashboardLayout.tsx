import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from './Navbar';
import { cn } from '@/lib/utils';
import { LayoutDashboard, BookOpen, TrendingUp, Award, Users, FileText, Settings, BarChart3 } from 'lucide-react';

const studentLinks = [
  { to: '/student', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/student/my-courses', icon: BookOpen, label: 'My Courses' },
  { to: '/student/progress', icon: TrendingUp, label: 'Progress' },
  { to: '/student/certificates', icon: Award, label: 'Certificates' },
  { to: '/student/assignments', icon: FileText, label: 'Assignments' },
];

const teacherLinks = [
  { to: '/teacher', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/teacher/courses', icon: BookOpen, label: 'My Courses' },
  { to: '/teacher/create', icon: FileText, label: 'Create Course' },
];

const adminLinks = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/content', icon: FileText, label: 'Content' },
  { to: '/admin/reports', icon: BarChart3, label: 'Reports' },
  { to: '/admin/settings', icon: Settings, label: 'Settings' },
];

const DashboardLayout = () => {
  const { user } = useAuth();
  const location = useLocation();

  const links = 
    user?.role === 'admin' ? adminLinks :
    user?.role === 'teacher' ? teacherLinks :
    studentLinks;

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="flex flex-1">
        <aside className="hidden lg:flex w-64 flex-col gradient-primary p-4 gap-1">
          <div className="px-3 py-4 mb-2">
            <p className="text-sm font-medium text-primary-foreground/70">Welcome back,</p>
            <p className="font-display text-lg font-semibold text-primary-foreground">{user?.username}</p>
            <p className="text-xs text-primary-foreground/60 capitalize mt-1">{user?.role}</p>
          </div>
          {links.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
                location.pathname === link.to
                  ? 'bg-primary-foreground/20 text-primary-foreground font-medium'
                  : 'text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground'
              )}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          ))}
        </aside>
        <main className="flex-1 p-6 lg:p-8 bg-background overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
