# 1. High-Level Overview

This file defines the _QuizComponent_ component, an interactive quiz renderer supporting both individual lesson quizzes (question-by-question validation) and module quizzes (batch submission), complete with attempt tracking, progressive feedback, XP toasts, and completion callbacks.

# 2. Props, Hooks & State

## Props:

    - `quizArray`: Array of quiz questions (`_id` or `id`, `question`, `options`, `correctAnswer`, `explanation`).
    - `lessonId` & `moduleId`: Identifiers used in lesson and module quiz submission endpoints.
    - `onAnswerSubmit`: Callback receiving submission/completion data.
    - `isModuleQuiz` (`false`): Switches between lesson quiz mode and module quiz mode.
    - `onQuizComplete`: Callback invoked when a lesson quiz reaches completion.

## Hooks, State & Ref:

    - `useNotification()` provides `showToast`.
    - `completionFiredRef` tracks if a completion has already fired - prevents duplicate completions.
    - Local state tracks `answers`, `results`, `isSubmitting`, `serverFeedback`, `attempts`, and `quizCompleted`.

# 3. Lesson vs. Module Submission & Completion

- Lesson Quiz Flow: `handleSelect` records the chosen option unless the question is already marked `completed`. `checkSingleAnswer` increments the attempt count and posts `{ answer, questionIndex, attemptNumber, userLocalDate }` to `/content/lessons/${lessonId}/submit`, updates `results` and `serverFeedback`, displays an XP toast when `data.isCorrect && data.xpEarned > 0` (unless `data.completed && onAnswerSubmit` is true, deferring to the parent's completion toast), and triggers `onQuizComplete` / `onAnswerSubmit` when all questions are correct or `data.completed` is true. A `useEffect` also monitors `isLessonQuizComplete(quizArray, results)` for non-module quizzes.
- Module Quiz Flow & Reset: `handleFinalSubmit` posts `{ answers }` to `/content/modules/${moduleId}/submit-quiz`, maps `data.results` using `processModuleQuizResults`, populates `serverFeedback` with explanations, and calls `onAnswerSubmit(data)` if `data.passed`. `resetQuestion` resets a question's answer and result state and clears `quizCompleted`.

# 4. Feedback & Rendered UI

- Progressive Feedback & Answer Reveal: `getFeedbackContent` returns feedback/explanation on correct answers or after `>= 2` attempts, and a prompt to try again on the first incorrect attempt. `shouldShowCorrectAnswer` reveals the correct answer once answered correctly or after at least 2 attempts.
- Question Cards & Controls: Renders each question with attempt badge, status icon, Markdown question text, selectable option buttons styled via `getOptionButtonClass` (with explicit green highlighting when revealing the correct answer), a `Check Answer` button in lesson mode, feedback/retry controls, a `Submit Final Quiz` button in module mode when `allAnswered` is true, and a completion banner when a lesson quiz finishes.
