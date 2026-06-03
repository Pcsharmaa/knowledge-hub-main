import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { StudentQuizSubmission } from '@/types/models';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface QuizResultsProps {
  quizId: string;
}

export const QuizResults = ({ quizId }: QuizResultsProps) => {
  const [results, setResults] = useState<StudentQuizSubmission | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await api.getQuizResults(quizId);
        setResults(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch quiz results');
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [quizId]);

  if (loading) return <p>Loading results...</p>;
  if (error) return <p>Error: {error}</p>;
  if (!results) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quiz Results</CardTitle>
      </CardHeader>
      <CardContent>
        <p>Score: {results.score}</p>
        <p>Status: {results.passed ? 'Passed' : 'Failed'}</p>
        <ul>
          {results.answers.map((answer, index) => (
            <li key={index}>
              Question: {answer.questionText}
              <br />
              Your Answer: {answer.answer}
              <br />
              Correct: {answer.correct ? 'Yes' : 'No'}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
};