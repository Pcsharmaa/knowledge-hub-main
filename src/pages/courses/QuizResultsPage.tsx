import { useParams } from 'react-router-dom';
import { QuizResults } from '@/components/QuizResults';

const QuizResultsPage = () => {
  const { quizId } = useParams<{ quizId: string }>();

  return (
    <div className="container py-12">
      <QuizResults quizId={quizId!} />
    </div>
  );
};

export default QuizResultsPage;