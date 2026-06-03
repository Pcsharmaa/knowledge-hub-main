import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { api } from '@/services/api';
import { Notification } from '@/types/models';
import { Bell, CheckCircle, MessageSquare, Award, Trash2, MailOpen } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface NotificationsProps {
  userId?: string;
}

export const Notifications = ({ userId }: NotificationsProps) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>('all');

  useEffect(() => {
    loadNotifications();
  }, [userId]);

  const loadNotifications = async () => {
    setLoading(true);
    setError(null);
    try {
      const filters = typeFilter !== 'all' ? { type: typeFilter as any, read: false } : { read: false };
      const data = await api.getNotifications(filters);
      setNotifications(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await api.markNotificationAsRead(notificationId);
      setNotifications(notifications.map(n =>
        n.id === notificationId ? { ...n, read: true } : n
      ));
    } catch (err) {
      console.error('Failed to mark notification as read', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.markAllNotificationsAsRead();
      setNotifications(notifications.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error('Failed to mark all as read', err);
    }
  };

  const handleDelete = async (notificationId: string) => {
    try {
      await api.deleteNotification(notificationId);
      setNotifications(notifications.filter(n => n.id !== notificationId));
    } catch (err) {
      console.error('Failed to delete notification', err);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  const filteredNotifications = typeFilter === 'all'
    ? notifications
    : notifications.filter(n => n.type === typeFilter);

  const getIcon = (type: string) => {
    switch (type) {
      case 'assignment':
        return <MessageSquare className="h-4 w-4" />;
      case 'grade':
        return <CheckCircle className="h-4 w-4" />;
      case 'forum':
        return <MessageSquare className="h-4 w-4" />;
      case 'announcement':
        return <Bell className="h-4 w-4" />;
      case 'achievement':
        return <Award className="h-4 w-4" />;
      default:
        return <Bell className="h-4 w-4" />;
    }
  };

  const getIconColor = (type: string) => {
    switch (type) {
      case 'assignment':
        return 'text-blue-600';
      case 'grade':
        return 'text-green-600';
      case 'forum':
        return 'text-purple-600';
      case 'announcement':
        return 'text-orange-600';
      case 'achievement':
        return 'text-yellow-600';
      default:
        return 'text-muted-foreground';
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case 'assignment':
        return 'bg-blue-50';
      case 'grade':
        return 'bg-green-50';
      case 'forum':
        return 'bg-purple-50';
      case 'announcement':
        return 'bg-orange-50';
      case 'achievement':
        return 'bg-yellow-50';
      default:
        return 'bg-secondary';
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              <CardTitle>Notifications</CardTitle>
              {unreadCount > 0 && (
                <span className="ml-2 px-2 py-1 bg-destructive text-destructive-foreground text-xs rounded-full font-semibold">
                  {unreadCount}
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <Button onClick={handleMarkAllAsRead} variant="outline" size="sm">
                Mark all as read
              </Button>
            )}
          </div>
        </CardHeader>
      </Card>

      {/* Filter */}
      <div className="flex gap-2">
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Notifications</SelectItem>
            <SelectItem value="assignment">Assignments</SelectItem>
            <SelectItem value="grade">Grades</SelectItem>
            <SelectItem value="forum">Forum</SelectItem>
            <SelectItem value="announcement">Announcements</SelectItem>
            <SelectItem value="achievement">Achievements</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Notifications List */}
      <div className="space-y-2">
        {loading ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Loading notifications...
            </CardContent>
          </Card>
        ) : error ? (
          <Card className="border-destructive/20">
            <CardContent className="py-8 text-center text-destructive">
              {error}
            </CardContent>
          </Card>
        ) : filteredNotifications.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No notifications yet
            </CardContent>
          </Card>
        ) : (
          filteredNotifications.map((notification) => (
            <Card
              key={notification.id}
              className={`${getBgColor(notification.type)} border transition-colors ${
                !notification.read ? 'border-primary/50 shadow-sm' : ''
              }`}
            >
              <CardContent className="p-4">
                <div className="flex gap-3 items-start justify-between">
                  <div className="flex gap-3 flex-1">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      getBgColor(notification.type).replace('50', '100')
                    }`}>
                      <span className={getIconColor(notification.type)}>
                        {getIcon(notification.type)}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className={`text-sm font-semibold ${!notification.read ? 'font-bold' : ''}`}>
                            {notification.title}
                          </p>
                          <p className="text-sm text-muted-foreground mt-0.5">
                            {notification.message}
                          </p>
                        </div>
                      </div>

                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(notification.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 flex-shrink-0">
                    {!notification.read && (
                      <button
                        onClick={() => handleMarkAsRead(notification.id)}
                        className="p-1.5 hover:bg-white/50 rounded transition-colors"
                        title="Mark as read"
                      >
                        <MailOpen className="h-4 w-4 text-blue-600" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(notification.id)}
                      className="p-1.5 hover:bg-white/50 rounded transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;
