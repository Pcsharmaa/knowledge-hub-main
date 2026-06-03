import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { api } from '@/services/api';
import { ForumPost, ForumComment } from '@/types/models';
import { Plus, MessageCircle, Eye, Trash2, ThumbsUp, AlertCircle, CheckCircle, Pin } from 'lucide-react';

interface DiscussionForumProps {
  courseId: string;
  chapterId?: string;
  userId: string;
}

export const DiscussionForum = ({
  courseId,
  chapterId,
  userId,
}: DiscussionForumProps) => {
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [showNewPost, setShowNewPost] = useState(false);
  const [selectedPost, setSelectedPost] = useState<ForumPost | null>(null);
  const [newPostData, setNewPostData] = useState({
    title: '',
    content: '',
  });
  const [newCommentData, setNewCommentData] = useState('');

  useEffect(() => {
    loadPosts();
  }, [courseId, chapterId]);

  const loadPosts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getForumPosts(courseId, chapterId);
      setPosts(data);
      if (data.length > 0) {
        setSelectedPost(data[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!newPostData.title.trim() || !newPostData.content.trim()) {
      setError('Title and content are required');
      return;
    }

    try {
      const post = await api.createForumPost(courseId, {
        title: newPostData.title,
        content: newPostData.content,
        authorId: userId,
        courseId,
        chapterId,
        replies: [],
        views: 0,
        isPinned: false,
      });

      setPosts([post, ...posts]);
      setNewPostData({ title: '', content: '' });
      setShowNewPost(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create post');
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPost || !newCommentData.trim()) return;

    setError(null);
    try {
      const comment = await api.addForumComment(courseId, selectedPost.id, {
        content: newCommentData,
        authorId: userId,
        postId: selectedPost.id,
        createdAt: new Date().toISOString(),
        likes: 0,
      });

      setSelectedPost({
        ...selectedPost,
        replies: [...(selectedPost.replies || []), comment],
      });

      setNewCommentData('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add comment');
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    try {
      await api.deleteForumPost(courseId, postId);
      setPosts(posts.filter(p => p.id !== postId));
      if (selectedPost?.id === postId) {
        setSelectedPost(posts.find(p => p.id !== postId) || null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete post');
    }
  };

  const handleDeleteComment = async (postId: string, commentId: string) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;

    try {
      await api.deleteForumComment(courseId, postId, commentId);
      if (selectedPost) {
        setSelectedPost({
          ...selectedPost,
          replies: selectedPost.replies.filter(c => c.id !== commentId),
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete comment');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Posts List */}
      <div className="lg:col-span-1">
        <div className="space-y-3">
          <Button
            onClick={() => setShowNewPost(!showNewPost)}
            className="w-full gradient-primary text-primary-foreground"
          >
            <Plus className="mr-2 h-4 w-4" /> New Discussion
          </Button>

          {loading ? (
            <Card>
              <CardContent className="py-6 text-center text-muted-foreground text-sm">
                Loading discussions...
              </CardContent>
            </Card>
          ) : error ? (
            <Card className="border-destructive/20">
              <CardContent className="py-6 text-center text-destructive text-sm">
                {error}
              </CardContent>
            </Card>
          ) : posts.length === 0 ? (
            <Card>
              <CardContent className="py-6 text-center text-muted-foreground text-sm">
                No discussions yet. Start one!
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {posts.map((post) => (
                <button
                  key={post.id}
                  onClick={() => setSelectedPost(post)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    selectedPost?.id === post.id
                      ? 'bg-blue-100 border-2 border-blue-500'
                      : 'bg-secondary hover:bg-secondary/80'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {post.isPinned && <Pin className="h-3 w-3 text-yellow-600 mt-0.5" />}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">{post.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {post.replies.length} replies
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Post Details & Comments */}
      <div className="lg:col-span-2">
        {showNewPost && (
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="text-base">Start New Discussion</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreatePost} className="space-y-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label>Discussion Title</Label>
                  <Input
                    value={newPostData.title}
                    onChange={(e) => setNewPostData({ ...newPostData, title: e.target.value })}
                    placeholder="What's on your mind?"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Content</Label>
                  <Textarea
                    value={newPostData.content}
                    onChange={(e) => setNewPostData({ ...newPostData, content: e.target.value })}
                    placeholder="Share your thoughts, questions, or insights..."
                    rows={4}
                    required
                  />
                </div>

                <div className="flex gap-2">
                  <Button type="submit" className="gradient-primary text-primary-foreground flex-1">
                    Post Discussion
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowNewPost(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {selectedPost ? (
          <div className="space-y-4">
            {/* Post */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <CardTitle>{selectedPost.title}</CardTitle>
                      {selectedPost.isPinned && <Pin className="h-4 w-4 text-yellow-600" />}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Posted by: {selectedPost.authorId} • {new Date(selectedPost.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  {selectedPost.authorId === userId && (
                    <button
                      onClick={() => handleDeletePost(selectedPost.id)}
                      className="p-2 hover:bg-destructive/10 rounded"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="whitespace-pre-wrap">{selectedPost.content}</p>

                <div className="flex gap-4 text-xs text-muted-foreground pt-2 border-t">
                  <div className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    {selectedPost.views} views
                  </div>
                  <div className="flex items-center gap-1">
                    <MessageCircle className="h-4 w-4" />
                    {selectedPost.replies.length} replies
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Comments Section */}
            <div className="space-y-3">
              <h3 className="font-semibold">Replies ({selectedPost.replies.length})</h3>

              {selectedPost.replies.map((comment) => (
                <Card key={comment.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <p className="text-sm font-semibold">User: {comment.authorId}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      {comment.authorId === userId && (
                        <button
                          onClick={() => handleDeleteComment(selectedPost.id, comment.id)}
                          className="p-1 hover:bg-destructive/10 rounded"
                        >
                          <Trash2 className="h-3 w-3 text-destructive" />
                        </button>
                      )}
                    </div>
                    <p className="text-sm whitespace-pre-wrap mt-2">{comment.content}</p>
                    {comment.isAnswer && (
                      <div className="mt-2 px-2 py-1 bg-green-50 border border-green-200 rounded text-xs text-green-700">
                        ✓ Best Answer
                      </div>
                    )}
                    <div className="mt-2 flex items-center gap-1">
                      <ThumbsUp className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{comment.likes}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Add Comment Form */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Add Reply</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddComment} className="space-y-3">
                    <Textarea
                      value={newCommentData}
                      onChange={(e) => setNewCommentData(e.target.value)}
                      placeholder="Share your thoughts..."
                      rows={3}
                    />
                    <Button
                      type="submit"
                      disabled={!newCommentData.trim()}
                      className="gradient-primary text-primary-foreground"
                    >
                      Post Reply
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              Select a discussion or start a new one
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default DiscussionForum;
