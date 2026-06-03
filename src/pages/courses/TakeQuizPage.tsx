import { useNavigate, useParams } from 'react-router-dom';
import { TakeQuiz } from '@/components/TakeQuiz';

const TakeQuizPage = () => {
  const { id, quizId } = useParams<{ id: string; quizId: string }>();
  const navigate = useNavigate();

  const handleQuizSubmit = (result: any) => {
    navigate(`/courses/${id}/quizzes/${quizId}/results`);
  };

  return (
    <div className="container py-12">
      <TakeQuiz quizId={quizId!} onSubmit={handleQuizSubmit} />
    </div>
  );
};

export default TakeQuizPage;