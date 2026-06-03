import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Quiz, QuizQuestion } from '@/types/models';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

interface TakeQuizProps {
  quizId: string;
  onSubmit: (result: any) => void;
}

export const TakeQuiz = ({ quizId, onSubmit }: TakeQuizProps) => {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchQuiz = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await api.getQuiz(quizId);
        setQuiz(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch quiz');
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [quizId]);

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const result = await api.submitQuiz(quizId, { answers });
      onSubmit(result);
    } catch (err: any) {
      setError(err.message || 'Failed to submit quiz');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !quiz) return <p>Loading quiz...</p>;
  if (error) return <p>Error: {error}</p>;
  if (!quiz) return null;

  return (
    <div>
      <h2>{quiz.title}</h2>
      <p>{quiz.description}</p>

      {quiz.questions.map((question: QuizQuestion) => (
        <div key={question.id} className="mb-4">
          <p>{question.text}</p>
          {question.type === 'multiple_choice' && (
            <RadioGroup
              value={answers[question.id] || ''}
              onValueChange={(value) => handleAnswerChange(question.id, value)}
            >
              {question.options.map((option, index) => (
                <RadioGroupItem key={index} value={option}>
                  {option}
                </RadioGroupItem>
              ))}
            </RadioGroup>
          )}
          {question.type === 'short_answer' && (
            <Input
              value={answers[question.id] || ''}
              onChange={(e) => handleAnswerChange(question.id, e.target.value)}
            />
          )}
        </div>
      ))}

      <Button onClick={handleSubmit}>Submit Quiz</Button>
    </div>
  );
};