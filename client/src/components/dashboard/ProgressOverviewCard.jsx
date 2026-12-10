// components/dashboard/ProgressOverviewCard.jsx
import { CheckCircle } from "lucide-react";

/**
 * Progress Overview card — lessons completed, modules completed (out of
 * the curriculum total), and either a "Next Up" hint (in progress) or a
 * "Course Complete!" celebration (finished).
 *
 * Presentational only. Completion is passed in as `isCourseComplete`
 * (server-computed) rather than derived from `modulesCompleted` vs
 * `maxLevel`, because `level` is clamped server-side and re-deriving
 * would misreport for capped users.
 *
 * The caller is responsible for rendering any page-level affordances
 * (e.g. BackToTopButton) — this card does not include one.
 *
 * @param {Object} props
 * @param {number} [props.lessonsCompleted=0]
 * @param {number} [props.curriculumModulesCompleted=0]
 * @param {number|undefined} [props.maxLevel] - undefined while loading
 * @param {boolean} [props.isCourseComplete=false]
 * @param {Object|null} [props.currentModule] - { order, title, lessonsCompleted, lessonCount }
 */
const ProgressOverviewCard = ({
  lessonsCompleted = 0,
  curriculumModulesCompleted = 0,
  maxLevel,
  isCourseComplete = false,
  currentModule = null,
}) => (
  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
    <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
      Progress Overview
    </h3>
    <div className="space-y-4">
      <div>
        <p className="text-gray-700 dark:text-gray-300">Lessons Completed</p>
        <p className="text-lg font-semibold text-python-blue dark:text-python-light">
          {lessonsCompleted}
        </p>
      </div>
      <div>
        <p className="text-gray-700 dark:text-gray-300">Modules Completed</p>
        <p className="text-lg font-semibold text-python-blue dark:text-python-light">
          {curriculumModulesCompleted}
          {maxLevel !== undefined ? ` / ${maxLevel}` : ""}
        </p>
      </div>
      {!isCourseComplete && currentModule && (
        <div className="pt-2 border-t border-gray-100 dark:border-gray-700">
          <p className="text-gray-700 dark:text-gray-300 mb-1">Next Up</p>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-800 dark:text-gray-200">
                Module {currentModule.order}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {currentModule.title}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-green-700 dark:text-green-400">
                {currentModule.lessonsCompleted} / {currentModule.lessonCount}{" "}
                lessons
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                Complete to level up!
              </p>
            </div>
          </div>
        </div>
      )}
      {isCourseComplete && (
        <div className="pt-2 border-t border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-2 text-green-800 dark:text-green-400">
            <CheckCircle className="h-5 w-5" />
            <p className="font-semibold">Course Complete!</p>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            You've mastered all {maxLevel} modules. Great job!
          </p>
        </div>
      )}
    </div>
  </div>
);

export default ProgressOverviewCard;
