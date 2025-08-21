
import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";

function shuffleArray<T>(array: T[]): T[] {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

const Disclaimer = ({ onStart }: { onStart: () => void }) => (
  <div className="flex flex-col items-center justify-center h-screen py-20">
    <h2 className="text-2xl font-bold mb-4">Quiz Disclaimer</h2>
    <p className="mb-6 text-center max-w-md">
      You can take this quiz once every <b>12 hours</b>. The test duration is <b>30 minutes</b>.
    </p>
    <Button onClick={onStart} className="w-40">
      Start Test
    </Button>
  </div>
);

type QuestionRow = {
  id: number;
  quizId: number;
  test: string;
  option_a?: string | null;
  option_b?: string | null;
  option_c?: string | null;
  option_d?: string | null;
  correctAnswer: string;
};

type AttemptAnswer = {
  questionId: number;
  selected: string | null;
};

type Attempt = {
  id: number;
  userId: number;
  quizId: number;
  score: number;
  createdAt: string; // ISO string from backend
  answers: AttemptAnswer[] | string; // backend may send stringified JSON
};

const QuizAttempt = ({
  onQuizSubmit,
  moduleId: propModuleId,
}: {
  onQuizSubmit?: () => void;
  moduleId?: string;
}) => {
  const { courseId, moduleId: routeModuleId } = useParams<{
    courseId: string;
    moduleId: string;
  }>();
  const moduleId = propModuleId || routeModuleId;
  const API = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [quizId, setQuizId] = useState<number | null>(null);
  const [quizTitle, setQuizTitle] = useState("Quiz");
  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<(string | null)[]>([]);
  const [review, setReview] = useState<boolean[]>([]);
  const [showSidebar, setShowSidebar] = useState(false);
  const [timer, setTimer] = useState(30 * 60);
  const [score, setScore] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(true);

  const [existingAttempt, setExistingAttempt] = useState<Attempt | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Parse saved answers from existing attempt into a map: { [questionId]: selected }
 const prevAnswersMap = useMemo<Record<number, string | null>>(() => {
  if (!existingAttempt?.answers) return {};
  let arr: AttemptAnswer[] = [];

  // safely parse answers
  if (typeof existingAttempt.answers === "string") {
    try {
      arr = JSON.parse(existingAttempt.answers);
    } catch (e) {
      console.error("Failed to parse answers JSON:", e, existingAttempt.answers);
      arr = [];
    }
  } else if (Array.isArray(existingAttempt.answers)) {
    arr = existingAttempt.answers;
  }

  const map: Record<number, string | null> = {};
  arr.forEach((a) => (map[a.questionId] = a.selected));
  return map;
}, [existingAttempt]);

  const allAnswered = useMemo(() => {
    if (questions.length === 0) return false;
    return questions.every((qq, idx) => {
      const hasOptions = [qq.option_a, qq.option_b, qq.option_c, qq.option_d].filter(Boolean)
        .length > 0;
      return hasOptions ? answers[idx] !== null : true;
    });
  }, [questions, answers]);

  // Submit handler
  const handleSubmit = useCallback(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const token = localStorage.getItem("token");
    const userId = user?.id;

    if (!quizId) {
      console.error("❌ quizId is missing, cannot submit");
      return;
    }
    if (!userId || !token) {
      console.error("❌ Missing user or token");
      return;
    }

    const computed = questions.reduce((acc, q, idx) => {
      const userAns = answers[idx];
      return acc + (userAns === q.correctAnswer ? 1 : 0);
    }, 0);
axios
  .post(
    `${API}/api/quiz-attempts`,
    {
      userId,
      quizId,
      score: computed,
      answers: JSON.stringify(
        questions.map((q, idx) => ({
          questionId: q.id,
          selected: answers[idx] || null,
        }))
      ),
    },
    { headers: { Authorization: `Bearer ${token}` } }
  )
  .then((res) => {
    const attempt: Attempt = res.data;
    setScore(computed);
    setSubmitted(true);
    setExistingAttempt(attempt);

    // ✅ Update module progress for quiz
    axios.post(`${API}/api/progress`, {
      userId,
      moduleId,
      quiz: true,
    }, { headers: { Authorization: `Bearer ${token}` }})
    .then(() => console.log('Quiz progress updated!'))
    .catch(err => console.error('Error updating quiz progress', err));

    if (typeof onQuizSubmit === "function") onQuizSubmit();

    // Redirect or go back
    setTimeout(() => {
      window.location.assign("/quizzes");
    }, 500);
  })
  .catch((err) => {
    console.error("❌ Error saving attempt", err?.response || err);
    alert("Failed to submit quiz. Please try again.");
  });

  }, [answers, questions, quizId, API, onQuizSubmit]);

  useEffect(() => {
    if (!started || submitted) return;

    timerRef.current = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          handleSubmit();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current!);
  }, [started, submitted, handleSubmit]);

  useEffect(() => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (!moduleId || !user?.id) {
    console.error("Missing moduleId or user");
    return;
  }

  setLoading(true);
  const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

  // 1) Fetch quiz meta
  axios
    .get(`${API}/api/quiz/module/${moduleId}/meta`, { headers })
    .then((res) => {
      const meta = res.data || {};
      if (meta?.title) setQuizTitle(meta.title);
      if (meta?.durationMinutes) setTimer(Number(meta.durationMinutes) * 60);
    })
    .catch(() => {})
    .finally(() => {
      // 2) Fetch quiz + questions
      axios
        .get(`${API}/api/quiz/module/${moduleId}`, { headers })
        .then((res) => {
          const quiz =
            Array.isArray(res.data) && res.data.length > 0 ? res.data[0] : null;
          if (!quiz || !quiz.questions) {
            setQuestions([]);
            return;
          }

          setQuizId(quiz.id);
          if (quiz.title) setQuizTitle(quiz.title);

          const rows: QuestionRow[] = quiz.questions.map((q: any) => ({
            id: q.id,
            quizId: quiz.id,
            test: q.test,
            correctAnswer: q.correctAnswer,
            option_a: q.optionA,
            option_b: q.optionB,
            option_c: q.optionC,
            option_d: q.optionD,
          }));

          const shuffled = shuffleArray(rows);
          setQuestions(shuffled);
          setAnswers(new Array(shuffled.length).fill(null));
          setReview(new Array(shuffled.length).fill(false));

          // 3) NOW fetch existing attempt (only after we have quizId)
          axios
            .get(`${API}/api/quiz-attempts/${user.id}/${quiz.id}`, { headers })
            .then((res) => {
              if (res.data) {
                setExistingAttempt(res.data);
                setScore(res.data.score);
                setSubmitted(true);
              }
            })
            .catch(() => {});
        })
        .catch((err) => {
          console.error("❌ Failed to load quiz questions", err);
          setQuestions([]);
        })
        .finally(() => setLoading(false));
    });
}, [moduleId, API]);

  const handleBackToQuiz = () => {
    window.history.length > 1
      ? window.history.back()
      : window.location.assign(`/module/${courseId}/${moduleId}`);
  };

  const handleOptionChange = (option: string) => {
    setAnswers((prev) => prev.map((a, i) => (i === current ? option : a)));
  };

  const handleUnmark = () => {
    setAnswers((prev) => prev.map((a, i) => (i === current ? null : a)));
  };

  const handleReview = () => {
    setReview((prev) => prev.map((r, i) => (i === current ? !r : r)));
  };
  const lockedByRecentAttempt = useMemo(() => {
    if (!existingAttempt) return false;
    const attemptTime = new Date(existingAttempt.createdAt).getTime();
    const diffHours = (Date.now() - attemptTime) / (1000 * 60 * 60);
    return diffHours < 12;
  }, [existingAttempt]);

  // Start screen (or lock screen)
  if (!started) {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-screen">
          Loading quiz…
        </div>
      );
    }

   if (lockedByRecentAttempt) {
  const attemptTime = new Date(existingAttempt!.createdAt).getTime();
  const diffHours = (Date.now() - attemptTime) / (1000 * 60 * 60);
  const hoursLeft = Math.max(0, Math.ceil(12 - diffHours));

  return (
    <div className="flex flex-col items-center justify-center h-screen py-20">
      <h2 className="text-2xl font-bold mb-2">You already attempted this quiz</h2>
      <p className="mb-6 text-center max-w-md">
        You can view result after <b>{hoursLeft}</b> hour{hoursLeft === 1 ? "" : "s"}.
      </p>
      <div className="flex gap-3">
        {hoursLeft <= 0 ? (
          <Button onClick={() => setShowResult(true)}>View Result</Button>
        ) : (
          <p className="text-sm text-gray-600 italic">Results available after 12 hrs</p>
        )}
        <Button variant="outline" onClick={handleBackToQuiz}>
          Back to Course
        </Button>
      </div>
    </div>
  );
}


    return <Disclaimer onStart={() => setStarted(true)} />;
  }
  if (loading) {
    return <p className="text-center py-10">Loading questions...</p>;
  }
  if (!questions || questions.length === 0 || !questions[current]) {
    return (
      <p className="text-center py-10">No questions found for this module.</p>
    );
  }

  const q = questions[current];
  const options = [q.option_a, q.option_b, q.option_c, q.option_d].filter(Boolean) as string[];

  const mins = String(Math.floor(timer / 60)).padStart(2, "0");
  const secs = String(timer % 60).padStart(2, "0");

  // Review / Result view (covers both: just-submitted or viewing previous)
  if ((submitted || existingAttempt) && showResult) {
    const effectiveScore = submitted ? score : existingAttempt?.score ?? score;
    const userPickFor = (questionId: number, idx: number) =>
      submitted ? answers[idx] : prevAnswersMap[questionId] ?? null;

    return (
      <div className="container mx-auto py-10 px-4 max-w-4xl">
        <h2 className="text-3xl font-bold mb-6 text-center text-purple-700">
          Quiz Review
        </h2>
        <p className="text-center text-lg mb-6">
          You scored <span className="font-bold">{effectiveScore}</span> out of{" "}
          {questions.length}
        </p>

        <div className="space-y-6">
          {questions.map((qq, idx) => {
            const userAnswer = userPickFor(qq.id, idx);
            const isCorrect = userAnswer === qq.correctAnswer;
            const qOpts = [qq.option_a, qq.option_b, qq.option_c, qq.option_d].filter(
              Boolean
            ) as string[];

            return (
              <div key={qq.id} className="border p-6 rounded bg-white shadow">
                <h3 className="font-semibold mb-2 whitespace-pre-line">
                  Q{idx + 1}: {qq.test}
                </h3>
                {qOpts.length > 0 ? (
                  <>
                    <p>
                      <strong>Your Answer:</strong>{" "}
                      <span className={isCorrect ? "text-green-600" : "text-red-600"}>
                        {userAnswer ?? "Not Answered"}
                      </span>
                    </p>
                    {!isCorrect && (
                      <p>
                        <strong>Correct Answer:</strong>{" "}
                        <span className="text-green-700">{qq.correctAnswer}</span>
                      </p>
                    )}
                  </>
                ) : (
                  <p className="italic text-slate-600">Open-ended question</p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <Button onClick={handleBackToQuiz}>Back to Course</Button>
        </div>
      </div>
    );
  }
  if (submitted && !showResult) {
    return (
      <div className="flex flex-col items-center justify-center h-screen py-20">
        <h2 className="text-2xl font-bold mb-4">Quiz Submitted</h2>
        <p className="mb-6">
          You scored {score} out of {questions.length}
        </p>
        <div className="flex gap-4">
          <Button onClick={() => setShowResult(true)}>View Result</Button>
          <Button onClick={handleBackToQuiz}>Back to Course</Button>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-row gap-4 px-4 py-10">
      {showSidebar && (
        <div className="w-1/5 border-r pr-4">
          <h3 className="font-bold text-lg mb-4">Questions</h3>
          <div className="flex flex-col gap-2">
            {questions.map((_, idx) => {
              let bg = "bg-slate-100";
              if (answers[idx] !== null) bg = "bg-green-200";
              if (review[idx]) bg = "bg-yellow-300";
              if (idx === current) bg = "bg-blue-500 text-white";

              return (
                <button
                  key={idx}
                  className={`w-full py-2 rounded text-sm font-semibold border ${bg}`}
                  onClick={() => setCurrent(idx)}
                >
                  Q{idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex-1">
        <div className="flex justify-between items-center mb-6 relative">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setShowSidebar((p) => !p)}
            >
              <Menu className="w-5 h-5" />
            </Button>
            <h2 className="text-xl font-bold">{quizTitle}</h2>
          </div>
          <div className="absolute right-0 -top-6 font-mono text-lg bg-slate-100 px-4 py-2 rounded">
            {mins}:{secs}
          </div>
        </div>

        <div className="mb-4 flex flex-col items-center text-center">
          <div className="w-full max-w-2xl bg-white shadow-lg rounded-xl p-6 border border-purple-200 mb-6 animate-fade-in">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-purple-600 font-semibold">
                Question {current + 1} of {questions.length}
              </span>
              <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                {quizTitle}
              </span>
            </div>

            <div className="mb-4 text-lg font-semibold text-gray-800 leading-relaxed whitespace-pre-line">
              {q.test}
            </div>

            {options.length > 0 ? (
              <div className="grid grid-cols-1 gap-3">
                {options.map((opt, idx) => (
                  <label
                    key={idx}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all duration-150 ${
                      answers[current] === opt
                        ? "bg-purple-50 border-purple-400 shadow"
                        : "bg-slate-50 border-slate-200 hover:border-purple-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`q${q.id}`}
                      checked={answers[current] === opt}
                      onChange={() => handleOptionChange(opt)}
                      className="accent-purple-600 h-4 w-4"
                    />
                    <span className="text-base text-gray-700">{opt}</span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="italic text-slate-600">Open-ended question</p>
            )}
          </div>
        </div>

        <div className="flex gap-2 mt-6 flex-wrap justify-center">
          <Button
            onClick={() => setCurrent((c) => Math.max(0, c - 1))}
            disabled={current === 0}
            variant="outline"
          >
            Previous
          </Button>
          <Button
            onClick={() => setCurrent((c) => Math.min(questions.length - 1, c + 1))}
            disabled={current === questions.length - 1}
            variant="outline"
          >
            Next
          </Button>
          <Button onClick={handleUnmark} variant="outline">
            Unmark
          </Button>
          <Button
            onClick={handleReview}
            variant={review[current] ? "default" : "outline"}
          >
            {review[current] ? "Unmark Review" : "Mark for Review"}
          </Button>

          {allAnswered && !existingAttempt && (
  <Button onClick={handleSubmit} variant="destructive">
    Submit
  </Button>
)}
        </div>
      </div>
    </div>
  );
};

export default QuizAttempt;
