import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Quiz } from '@/types/models';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface QuizListProps {
  courseId: string;
  onTakeQuiz: (quizId: string) => void;
}

export const QuizList = ({ courseId, onTakeQuiz }: QuizListProps) => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchQuizzes = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await api.getQuizzes(courseId);
        setQuizzes(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch quizzes');
      } finally {
        setLoading(false);
      }
    };

    fetchQuizzes();
  }, [courseId]);

  if (loading) return <p>Loading quizzes...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div>
      {quizzes.map((quiz) => (
        <Card key={quiz.id} className="mb-4">
          <CardHeader>
            <CardTitle>{quiz.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{quiz.description}</p>
            <Button onClick={() => onTakeQuiz(quiz.id.toString())}>Take Quiz</Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};