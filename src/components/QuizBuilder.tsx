import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { api } from '@/services/api';
import { Quiz, QuizQuestion } from '@/types/models';
import { Plus, Trash2, AlertCircle, CheckCircle } from 'lucide-react';

interface QuizBuilderProps {
  courseId: string;
  chapterId: string;
  onQuizCreated?: (quiz: Quiz) => void;
}

interface FormQuestion extends Partial<QuizQuestion> {
  tempId: string;
}

// Helper functions for defaults
const getDefaultOptionsForType = (type: string): string[] => {
  if (type === 'true_false') return ['True', 'False'];
  if (type === 'multiple_choice') return ['', '', '', ''];
  return []; // short_answer
};

const getDefaultCorrectAnswer = (): string => '';

export const QuizBuilder = ({
  courseId,
  chapterId,
  onQuizCreated,
}: QuizBuilderProps) => {
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [quizData, setQuizData] = useState({
    title: '',
    description: '',
    totalPoints: 100,
    passingScore: 70,
    timeLimit: 60,
    attempts: 1,
  });

  const [questions, setQuestions] = useState<FormQuestion[]>([]);
  const [editingQuestionIndex, setEditingQuestionIndex] = useState<number | null>(null);

  const [currentQuestion, setCurrentQuestion] = useState<{
    text: string;
    type: 'multiple_choice' | 'true_false' | 'short_answer';
    options: string[];
    correctAnswer: string;
    points: number;
  }>({
    text: '',
    type: 'multiple_choice',
    options: getDefaultOptionsForType('multiple_choice'),
    correctAnswer: getDefaultCorrectAnswer(),
    points: 10,
  });

  const handleAddQuestion = () => {
    if (!currentQuestion.text.trim()) {
      setError('Question text is required');
      return;
    }

    if (currentQuestion.type === 'multiple_choice' || currentQuestion.type === 'true_false') {
      if (!currentQuestion.options.some(opt => opt.trim())) {
        setError('At least one option is required');
        return;
      }
      if (!currentQuestion.correctAnswer) {
        setError('Please select the correct answer');
        return;
      }
    }

    setError(null);

    const newQuestion: FormQuestion = {
      tempId: `q_${Date.now()}`,
      text: currentQuestion.text,
      type: currentQuestion.type,
      options: currentQuestion.options.filter(o => o.trim()),
      correctAnswer: currentQuestion.correctAnswer,
      points: currentQuestion.points,
      order: editingQuestionIndex !== null ? editingQuestionIndex : questions.length,
    };

    if (editingQuestionIndex !== null) {
      const updated = [...questions];
      updated[editingQuestionIndex] = newQuestion;
      setQuestions(updated);
      setEditingQuestionIndex(null);
    } else {
      setQuestions([...questions, newQuestion]);
    }

    // Reset form
    setCurrentQuestion({
      text: '',
      type: 'multiple_choice',
      options: getDefaultOptionsForType('multiple_choice'),
      correctAnswer: getDefaultCorrectAnswer(),
      points: 10,
    });
  };

  const handleEditQuestion = (index: number) => {
    const q = questions[index];
    let options = q.options || [];
    const type = q.type || 'multiple_choice';

    // Ensure options have the correct default structure for the type
    if (type === 'multiple_choice') {
      const defaultOptions = ['', '', '', ''];
      options = defaultOptions.map((def, i) => options[i] ?? def);
    } else if (type === 'true_false') {
      options = ['True', 'False'];
    } else {
      options = [];
    }

    setCurrentQuestion({
      text: q.text || '',
      type: type as any,
      options: options,
      correctAnswer: q.correctAnswer?.toString() || '',
      points: q.points || 10,
    });
    setEditingQuestionIndex(index);
  };

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!quizData.title.trim()) {
      setError('Quiz title is required');
      return;
    }

    if (questions.length === 0) {
      setError('Add at least one question');
      return;
    }

    const totalPoints = questions.reduce((sum, q) => sum + (q.points || 0), 0);
    if (quizData.totalPoints !== totalPoints) {
      setError(`Total points (${quizData.totalPoints}) does not match sum of question points (${totalPoints})`);
      return;
    }

    setLoading(true);
    try {
      // Transform questions to backend QuizQuestionModel (PascalCase)
      const backendQuestions = questions.map((q, idx) => ({
        TempId: q.tempId,
        Id: 0,
        QuizId: 0,
        Text: q.text || '',
        Type: q.type || 'multiple_choice',
        CorrectAnswer: q.correctAnswer?.toString() || '',
        Points: q.points || 0,
        Order: idx,
      }));

      // Build options for multiple_choice and true_false questions
      const backendOptions: any[] = [];
      questions.forEach((q, qIdx) => {
        if (q.type === 'multiple_choice' || q.type === 'true_false') {
          const options = q.options || [];
          options.forEach((opt, optIdx) => {
            if (opt.trim()) {
              backendOptions.push({
                OptionId: 0,
                QuestionId: 0,
                OptionKey: String.fromCharCode(65 + optIdx), 
                OptionText: opt.trim(),
                IsCorrect: opt.trim() === (q.correctAnswer?.toString() || ''),
                OrderNo: optIdx,
              });
            }
          });
        }
      });

      const quizDataToSend = {
        Id: 0,
        Title: quizData.title,
        Description: quizData.description,
        TotalPoints: totalPoints,
        PassingScore: quizData.passingScore,
        TimeLimit: quizData.timeLimit,
        Attempts: quizData.attempts,
        Questions: backendQuestions,
        Options: backendOptions,
      };

      const quiz = await api.createQuiz(quizDataToSend);
      setSuccess(true);

      // Reset form
      setQuizData({
        title: '',
        description: '',
        totalPoints: 100,
        passingScore: 70,
        timeLimit: 60,
        attempts: 1,
      });
      setQuestions([]);
      setShowForm(false);

      if (onQuizCreated) {
        onQuizCreated(quiz);
      }

      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create quiz');
    } finally {
      setLoading(false);
    }
  };

  if (!showForm) {
    return (
      <Button onClick={() => setShowForm(true)} className="gradient-primary text-primary-foreground">
        <Plus className="mr-2 h-4 w-4" /> Create Quiz
      </Button>
    );
  }

  const totalPointsFromQuestions = questions.reduce((sum, q) => sum + (q.points || 0), 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Create New Quiz</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleCreateQuiz} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-700">Quiz created successfully!</AlertDescription>
            </Alert>
          )}

          {/* Quiz Settings */}
          <div className="space-y-4 p-4 bg-secondary rounded-lg">
            <h3 className="font-semibold text-sm">Quiz Settings</h3>

            <div className="space-y-2">
              <Label>Quiz Title *</Label>
              <Input
                value={quizData.title}
                onChange={(e) => setQuizData({ ...quizData, title: e.target.value })}
                placeholder="e.g., Unit 1 Quiz"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={quizData.description}
                onChange={(e) => setQuizData({ ...quizData, description: e.target.value })}
                placeholder="Quiz description..."
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Time Limit (minutes)</Label>
                <Input
                  type="number"
                  value={quizData.timeLimit}
                  onChange={(e) => setQuizData({ ...quizData, timeLimit: parseInt(e.target.value) || 0 })}
                  min="0"
                />
              </div>

              <div className="space-y-2">
                <Label>Number of Attempts</Label>
                <Input
                  type="number"
                  value={quizData.attempts}
                  onChange={(e) => setQuizData({ ...quizData, attempts: parseInt(e.target.value) || 1 })}
                  min="1"
                  max="10"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Total Points: {totalPointsFromQuestions}</Label>
                <Input
                  type="number"
                  value={quizData.totalPoints}
                  onChange={(e) => setQuizData({ ...quizData, totalPoints: parseInt(e.target.value) || 0 })}
                  disabled
                  className="bg-muted"
                />
              </div>

              <div className="space-y-2">
                <Label>Passing Score (%)</Label>
                <Input
                  type="number"
                  value={quizData.passingScore}
                  onChange={(e) => setQuizData({ ...quizData, passingScore: parseInt(e.target.value) || 0 })}
                  min="0"
                  max="100"
                />
              </div>
            </div>
          </div>

          {/* Questions */}
          <div className="space-y-4 border-t pt-4">
            <h3 className="font-semibold">Questions ({questions.length})</h3>

            {questions.map((question, index) => (
              <div key={question.tempId} className="p-3 bg-secondary rounded-lg flex justify-between items-start">
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    Q{index + 1}. {question.text}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {question.type} • {question.points} points
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleEditQuestion(index)}
                    className="text-blue-600 hover:text-blue-700 text-sm"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuestions(questions.filter((_, i) => i !== index))}
                    className="text-destructive hover:text-destructive/70"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}

            {/* Add/Edit Question Form */}
            <div className="p-4 border-2 border-dashed border-border rounded-lg space-y-3">
              <h4 className="font-semibold text-sm">
                {editingQuestionIndex !== null ? 'Edit Question' : 'Add Question'}
              </h4>

              <div className="space-y-2">
                <Label>Question Text *</Label>
                <Input
                  value={currentQuestion.text}
                  onChange={(e) => setCurrentQuestion({ ...currentQuestion, text: e.target.value })}
                  placeholder="Enter question..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Question Type</Label>
                  <Select
                    value={currentQuestion.type}
                    onValueChange={(newType) => {
                      setCurrentQuestion({
                        ...currentQuestion,
                        type: newType as any,
                        options: getDefaultOptionsForType(newType),
                        correctAnswer: getDefaultCorrectAnswer(),
                      });
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                      <SelectItem value="true_false">True/False</SelectItem>
                      <SelectItem value="short_answer">Short Answer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Points</Label>
                  <Input
                    type="number"
                    value={currentQuestion.points}
                    onChange={(e) => setCurrentQuestion({ ...currentQuestion, points: parseInt(e.target.value) || 0 })}
                    min="1"
                  />
                </div>
              </div>

              {(currentQuestion.type === 'multiple_choice' || currentQuestion.type === 'true_false') && (
                <div className="space-y-2">
                  <Label>Options</Label>
                  {currentQuestion.options.map((option, idx) => (
                    <div key={idx} className="flex gap-2">
                      <Input
                        value={option}
                        onChange={(e) => {
                          const newOptions = [...currentQuestion.options];
                          newOptions[idx] = e.target.value;
                          setCurrentQuestion({ ...currentQuestion, options: newOptions });
                        }}
                        placeholder={`Option ${idx + 1}`}
                      />
                      <Select
                        value={currentQuestion.correctAnswer === option ? 'correct' : ''}
                        onValueChange={(val) => {
                          if (val === 'correct') {
                            setCurrentQuestion({ ...currentQuestion, correctAnswer: option });
                          }
                        }}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue placeholder="Select answer" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="correct">✓ Correct</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  ))}
                </div>
              )}

              {currentQuestion.type === 'short_answer' && (
                <div className="space-y-2">
                  <Label>Correct Answer (for reference)</Label>
                  <Input
                    value={currentQuestion.correctAnswer}
                    onChange={(e) => setCurrentQuestion({ ...currentQuestion, correctAnswer: e.target.value })}
                    placeholder="Correct answer key..."
                  />
                </div>
              )}

              <Button
                type="button"
                onClick={handleAddQuestion}
                className="w-full"
                variant="outline"
              >
                {editingQuestionIndex !== null ? 'Update Question' : '+ Add Question'}
              </Button>

              {editingQuestionIndex !== null && (
                <Button
                  type="button"
                  onClick={() => {
                    setEditingQuestionIndex(null);
                    setCurrentQuestion({
                      text: '',
                      type: 'multiple_choice',
                      options: getDefaultOptionsForType('multiple_choice'),
                      correctAnswer: getDefaultCorrectAnswer(),
                      points: 10,
                    });
                  }}
                  variant="outline"
                  className="w-full"
                >
                  Cancel Edit
                </Button>
              )}
            </div>
          </div>

          <div className="flex gap-2 border-t pt-4">
            <Button
              type="submit"
              disabled={loading || questions.length === 0}
              className="gradient-primary text-primary-foreground flex-1"
            >
              {loading ? 'Creating Quiz...' : 'Create Quiz'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowForm(false);
                setError(null);
              }}
              disabled={loading}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default QuizBuilder;