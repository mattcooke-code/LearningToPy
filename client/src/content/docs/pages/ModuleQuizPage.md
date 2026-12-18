---
title: ModuleQuizPage.jsx
category: Components
description: End of module quiz display.
---

# 1. High-Level Overview

This file defines the _ModuleQuizPage_ component, a full-featured module final quiz view that randomizes question and option order, provides immediate per-question feedback, enforces linear progression and full completion before submission, scores quizzes via the backend, updates course-progress theme styling, and offers a post-submission review modal for missed questions.

# 2. Hooks, Context & State

- Router, Context & State:
  - `useParams()` reads `moduleId`; `useNavigate()` handles route navigation.
  - `useTheme()` provides `themeColor`, `themeTextColor`, and `updateThemeFromCourseProgress`.
  - `useNotification()` provides `showToast`.
  - State tracks module loading/errors/submission (`module`, `loading`, `error`, `isSubmitting`), quiz flow (`currentQuestionIndex`, `userAnswers`, `questionFeedback`, `quizSubmitted`, `quizResults`), randomization (`shuffledQuestions`, `shuffledOptions`), and post-quiz review (`reviewMode`, `selectedReviewQuestion`).

# 3. Quiz Flow, Shuffling & Submission

- Loading & Shuffling: `fetchModule` loads `/content/modules/${moduleId}` and sets an error if `!moduleData.allLessonsComplete`. When `module.moduleQuiz.questions` is available, a `useEffect` shuffles questions via `shuffleArray`, resets `currentQuestionIndex` to `0`, and builds shuffled option mappings via `buildShuffledOptions`.
- Answering & Advancing: `handleAnswerSelect` maps `displayIndex` to `actualIndex` via `getActualIndex`, records the answer and immediate feedback (`isCorrect`, `selectedOption`, `correctAnswer`, `explanation`, `showFeedback: true`), and shows a toast. `handleNext` advances to the next question only after the current question has been answered.
- Submission & Retake: `handleSubmitQuiz` checks that every question is answered, posts `{ answers, questionOrder, userLocalDate }` to `/content/modules/${moduleId}/submit-quiz`, stores `quizResults`, shows a pass/fail toast, and updates the theme when `result.passed` and `result.progress?.courseProgressPercentage !== undefined` are present. `handleRetakeQuiz` clears answers, feedback, index, submission/results state, and review state; `handleContinue` navigates to `/modules/${quizResults.nextModuleId}/lessons` or `/modules`.

# 4. Results, Review Modal & Quiz View

- Results & Incorrect-Question Review: After submission, renders a pass/fail summary, score/passing percentage, XP banner when passed, and—when failed with `incorrectQuestions.length > 0`—a toggleable list of incorrect questions that opens a modal displaying the question, user answer, correct answer, and explanation via _MarkdownRenderer_.
- Active Quiz & Progress Grid: Renders the header, linear progress bar, current question card with shuffled options (`A`, `B`, `C`...) and immediate feedback box, `Next Question` / `Submit Quiz` action button, a non-clickable 10-column question progress grid, and _BackToTopButton_.
