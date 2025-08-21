  // import React, { useState, useEffect } from "react";
  // import { useNavigate, useParams } from "react-router-dom";
  // import { Button } from "@/components/ui/button";

  // const QUIZ_DATA = {
  //   questions: [
  //     // Your quiz questions here (ensure they have id, text/test, correctAnswer)
  //   ],
  // };

  // const QuizReview = () => {
  //   const [answers, setAnswers] = useState<(string | null)[]>([]);
  //   const [score, setScore] = useState(0);
  //   const navigate = useNavigate();
  //   const { courseId, moduleId } = useParams();

  //   useEffect(() => {
  //   const token = localStorage.getItem("token");
  //   const user = JSON.parse(localStorage.getItem("user") || "{}");

  //   if (!user?.id) return;

  //   fetch(`http://localhost:8080/api/quiz-attempts/${user.id}/${moduleId}`, {
  //     headers: { Authorization: `Bearer ${token}` },
  //   })
  //     .then((res) => {
  //       if (!res.ok) throw new Error("Failed to fetch attempt");
  //       return res.json();
  //     })
  //     .then((data) => {
  //       const parsedAnswers =
  //         typeof data.answers === "string" ? JSON.parse(data.answers) : data.answers;

  //       setAnswers(parsedAnswers.map((a: any) => a.selected));
  //       setScore(data.score);
  //       setQuestions(data.questions || []); // if backend includes questions
  //     })
  //     .catch((err) => console.error(err));
  // }, [moduleId]);


  //   return (
  //     <div className="space-y-6">
  //       <h3 className="text-2xl font-bold text-purple-700 text-center">
  //         You scored {score} out of {QUIZ_DATA.questions.length}
  //       </h3>

  //       {questions.map((q, idx) => {
  //         const userAnswer = answers[idx];
  //         const isCorrect = userAnswer === q.correctAnswer;

  //         return (
  //           <div key={q.id} className="border rounded-lg p-5 bg-white shadow">
  //             <h4 className="font-semibold text-gray-800 mb-2">
  //               Q{idx + 1}: {q.text ?? q.test}
  //             </h4>

  //             <p>
  //               <strong>Your Answer:</strong>{" "}
  //               <span className={isCorrect ? "text-green-600" : "text-red-600"}>
  //                 {userAnswer ?? "Not Answered"}
  //               </span>
  //             </p>

  //             {!isCorrect && (
  //               <p>
  //                 <strong>Correct Answer:</strong>{" "}
  //                 <span className="text-green-700">{q.correctAnswer}</span>
  //               </p>
  //             )}

  //             <p className="text-sm text-gray-500">
  //               {isCorrect ? "✅ Correct" : "❌ Incorrect"}
  //             </p>
  //           </div>
  //         );
  //       })}

  //       <div className="text-center mt-10">
  //         <Button
  //           onClick={() => {
  //             navigate(`/module/${courseId}/${moduleId}/`);
  //             setTimeout(() => window.location.reload(), 100); // ensure navigation finishes
  //           }}
  //           className="bg-purple-600 text-white"
  //         >
  //           Back to Course
  //         </Button>
  //       </div>
  //     </div>
  //   );
  // };

  // export default QuizReview;


  // import React, { useState, useEffect } from "react";
  // import { useNavigate, useParams } from "react-router-dom";
  // import { Button } from "@/components/ui/button";

  // const QuizReview = () => {
  //   const [questions, setQuestions] = useState<any[]>([]);
  //   const [answers, setAnswers] = useState<(string | null)[]>([]);
  //   const [score, setScore] = useState(0);
  //   const navigate = useNavigate();
  //   const { courseId, moduleId } = useParams<{ courseId: string; moduleId: string }>();

  // console.log("Browser Debug → courseId:", courseId);
  // console.log("Browser Debug → moduleId:", moduleId);

  //   useEffect(() => {
  //     const token = localStorage.getItem("token");
  //     const user = JSON.parse(localStorage.getItem("user") || "{}");

  //     if (!user?.id) return;

  //     fetch(`http://localhost:8080/api/quiz-attempts/${user.id}/${quizId}`, {
  //   headers: { Authorization: `Bearer ${token}` },
  // })
  //   .then(async (res) => {
  //     if (!res.ok) throw new Error("Failed to fetch attempt");

  //     // read body as text first
  //     const text = await res.text();

  //     if (!text) {
  //       console.warn("No attempt data returned");
  //       return null;
  //     }

  //     // now safely parse JSON
  //     return JSON.parse(text);
  //   })
  //   .then((data) => {
  //     if (!data) return; // no attempt exists yet

  //     const parsedAnswers =
  //       typeof data.answers === "string" ? JSON.parse(data.answers) : data.answers;

  //     setAnswers(parsedAnswers.map((a: any) => a.selected));
  //     setScore(data.score ?? 0);

  //     if (data.questions) {
  //       setQuestions(data.questions);
  //     } else {
  //       setQuestions(parsedAnswers.map((a: any) => ({
  //         id: a.questionId,
  //         text: `Question ${a.questionId}`,
  //         correctAnswer: a.correctAnswer || "N/A",
  //       })));
  //     }
  //   })
  //   .catch((err) => console.error(err));

  //   }, [moduleId]);

  //   return (
  //     <div className="space-y-6">
  //       <h3 className="text-2xl font-bold text-purple-700 text-center">
  //         You scored {score} out of {questions.length}
  //       </h3>

  //       {questions.map((q, idx) => {
  //         const userAnswer = answers[idx];
  //         const isCorrect = userAnswer === q.correctAnswer;

  //         return (
  //           <div key={q.id} className="border rounded-lg p-5 bg-white shadow">
  //             <h4 className="font-semibold text-gray-800 mb-2">
  //               Q{idx + 1}: {q.text ?? q.test}
  //             </h4>

  //             <p>
  //               <strong>Your Answer:</strong>{" "}
  //               <span className={isCorrect ? "text-green-600" : "text-red-600"}>
  //                 {userAnswer ?? "Not Answered"}
  //               </span>
  //             </p>

  //             {!isCorrect && q.correctAnswer && (
  //               <p>
  //                 <strong>Correct Answer:</strong>{" "}
  //                 <span className="text-green-700">{q.correctAnswer}</span>
  //               </p>
  //             )}

  //             <p className="text-sm text-gray-500">
  //               {isCorrect ? "✅ Correct" : "❌ Incorrect"}
  //             </p>
  //           </div>
  //         );
  //       })}

  //       <div className="text-center mt-10">
  //         <Button
  //           onClick={() => {
  //             navigate(`/module/${courseId}/${moduleId}/`);
  //             setTimeout(() => window.location.reload(), 100);
  //           }}
  //           className="bg-purple-600 text-white"
  //         >
  //           Back to Course
  //         </Button>
  //       </div>
  //     </div>
  //   );
  // };

  // export default QuizReview;
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
interface QuizReviewProps {
  quizId: string | null;
  courseId: string;
}

const QuizReview: React.FC<QuizReviewProps> = ({ quizId, courseId }) => {
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<(string | null)[]>([]);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (!quizId) return; // Wait until quizId exists

    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user?.id) return;

    fetch(`http://localhost:8080/api/quiz-attempts/${user.id}/${quizId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to fetch attempt');
        const text = await res.text();
        if (!text) return null;
        return JSON.parse(text);
      })
      .then((data) => {
        if (!data) return;
        const parsedAnswers = typeof data.answers === 'string' ? JSON.parse(data.answers) : data.answers;
        setAnswers(parsedAnswers.map((a: any) => a.selected));
        setScore(data.score ?? 0);
        if (data.questions) {
          setQuestions(data.questions);
        } else {
          setQuestions(parsedAnswers.map((a: any) => ({
            id: a.questionId,
            text: `Question ${a.questionId}`,
            correctAnswer: a.correctAnswer || 'N/A',
          })));
        }
      })
      .catch(console.error);
  }, [quizId]);

  if (!quizId) return <p>Loading quiz data...</p>;
  if (!questions.length) return <p>Loading questions...</p>;

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold text-purple-700 text-center">
        You scored {score} out of {questions.length}
      </h3>
      {questions.map((q, idx) => {
        const userAnswer = answers[idx];
        const isCorrect = userAnswer === q.correctAnswer;
        return (
          <div key={q.id} className="border rounded-lg p-5 bg-white shadow">
            <h4 className="font-semibold text-gray-800 mb-2">
              Q{idx + 1}: {q.text ?? q.test}
            </h4>
            <p>
              <strong>Your Answer:</strong>{' '}
              <span className={isCorrect ? 'text-green-600' : 'text-red-600'}>
                {userAnswer ?? 'Not Answered'}
              </span>
            </p>
            {!isCorrect && q.correctAnswer && (
              <p>
                <strong>Correct Answer:</strong>{' '}
                <span className="text-green-700">{q.correctAnswer}</span>
              </p>
            )}
            <p className="text-sm text-gray-500">
              {isCorrect ? '✅ Correct' : '❌ Incorrect'}
            </p>
          </div>
        );
      })}
      <div className="text-center mt-10">
        <Button
          onClick={() => {
            navigate(`/module/${courseId}/${quizId}/`);
            setTimeout(() => window.location.reload(), 100);
          }}
          className="bg-purple-600 text-white"
        >
          Back to Course
        </Button>
      </div>
    </div>
  );
};

export default QuizReview;
