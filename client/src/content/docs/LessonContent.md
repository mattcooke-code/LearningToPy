# 1. High-Level Overview

This file defines the _LessonContent_ component, which renders the main body of a lesson—combining Markdown content, an optional Python code example, interactive coding exercises and quizzes, a completion banner, and a manual completion button for theory lessons.

# 2. Props & Hooks Used

## Props:

- `lesson`: Lesson object containing `content`, `codeExample`, `exercise`, `quiz`, `isCompleted`, `contentType`, `xpReward`, `_id`, `moduleNumber`, and `module`.

- `isReviewMode`: Boolean indicating whether the lesson is in review mode.

- `onAnswerSubmit` & `onQuizComplete`: Callbacks passed to _QuizComponent_ for answer submissions and quiz completion state.

- `onCodeSubmit`: Callback passed to _ExerciseComponent_ for exercise code submissions.

- `markTheoryComplete`: Handler triggered when marking a theory lesson complete.

- `isSubmitting`: Loading state disabling the theory completion button while in progress.

- `lessonId`: Lesson identifier passed to _ExerciseComponent_.

# 3. Content & Interactive Sections

- Lesson Body & Example: Renders `lesson.content` via _MarkdownRenderer_ with a derived `moduleId` (`lesson.moduleNumber`, falling back to `M${lesson.module.order}` or `"M0"`). If `lesson.codeExample` is present, displays a lightbulb heading, a Python `CodeBlock`, and a Markdown explanation.

- Exercises & Quizzes: Renders _ExerciseComponent_ when `lesson.exercise` exists, and _QuizComponent_ (`isModuleQuiz={false}`) when `lesson.quiz` is a non-empty array.

- Completion & Theory Controls: Displays a _"Lesson Mastered!"_ banner when `lesson.isCompleted` is true. For theory lessons (`lesson.contentType === "THEORY"`) without a quiz that are neither completed nor in review mode, renders an XP reward prompt and a "Mark Lesson Complete" button calling `markTheoryComplete`.
