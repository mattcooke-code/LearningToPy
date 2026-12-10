// /ui/SegmentedLevelProgressBar.jsx
/**
 * Segmented progress bar showing lesson progress within a module and overall
 * course completion.
 *
 * @param {Object} props
 * @param {number} [props.currentLevel=1] - Current level (module) number.
 * @param {number} [props.maxLevel] - Server-provided total number of modules/levels, used for completed state display.
 * @param {boolean} [props.courseComplete=false] - Whether the course is marked complete by the server.
 * @param {{ order: number, title: string }|null} [props.currentModule=null] - Active module metadata.
 * @param {number} [props.lessonsCompleted=0] - Completed lessons in the active module.
 * @param {number} [props.totalLessons=0] - Total lessons in the active module (defaults to 6 segments when `0`).
 * @param {boolean} [props.showLabels=true] - Toggles header, footer, and segment number labels.
 * @returns {JSX.Element}
 *
 * @example
 * <SegmentedLevelProgressBar
 *   currentLevel={5}
 *   maxLevel={12}
 *   courseComplete={false}
 *   currentModule={{ order: 5, title: "Functions" }}
 *   lessonsCompleted={3}
 *   totalLessons={8}
 * />
 */

const getSegmentColor = (index, segmentCount, isCourseComplete) => {
  if (isCourseComplete) return "#800080";
  const segmentProgress = ((index + 1) / segmentCount) * 100;
  if (segmentProgress <= 25) return "#ef4444";
  if (segmentProgress <= 45) return "#f97316";
  if (segmentProgress <= 65) return "#FFD700";
  if (segmentProgress <= 85) return "#84cc16";
  return "#22c55e";
};

const SegmentedLevelProgressBar = ({
  currentLevel = 1,
  maxLevel,
  courseComplete = false,
  currentModule = null,
  lessonsCompleted = 0,
  totalLessons = 0,
  showLabels = true,
}) => {
  // Completion comes from the server.
  const isCourseComplete = courseComplete === true;

  const segmentCount = isCourseComplete
    ? (maxLevel ?? currentLevel)
    : totalLessons > 0
      ? totalLessons
      : 6;

  const progressPercentage = isCourseComplete
    ? 100
    : totalLessons > 0
      ? (lessonsCompleted / totalLessons) * 100
      : 0;

  return (
    <div className="w-full">
      {showLabels && (
        <div className="mb-3 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">
              {isCourseComplete
                ? "🎉 Course Complete"
                : `Level ${currentLevel}`}
            </span>
            {!isCourseComplete && currentModule && (
              <span className="text-xs text-gray-500 dark:text-gray-200">
                Module {currentModule.order}: {currentModule.title}
              </span>
            )}
          </div>
          <div className="text-right">
            <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
              {Math.round(progressPercentage)}%
            </span>
            <span className="ml-1 text-xs text-gray-500 dark:text-gray-300">
              Complete
            </span>
          </div>
        </div>
      )}

      {/* Segmented Progress Bar - Restored to Old Styling */}
      <div className="flex h-6 w-full space-x-1 rounded-full bg-gray-200 dark:bg-gray-700 p-1">
        {Array.from({ length: segmentCount }).map((_, index) => {
          const isFilled = isCourseComplete || index < lessonsCompleted;
          const segmentColor = getSegmentColor(
            index,
            segmentCount,
            isCourseComplete,
          );

          return (
            <div
              key={index}
              className="relative flex-1 overflow-hidden rounded-full transition-all duration-300"
              style={{
                backgroundColor: isFilled ? segmentColor : "transparent",
                border: `2px solid ${isFilled ? segmentColor : "#e5e7eb"}`,
              }}
              title={
                isCourseComplete
                  ? `Module ${index + 1} ✓`
                  : `Lesson ${index + 1}`
              }
            >
              {/* Optional: Segment Number */}
              {showLabels && segmentCount <= 12 && (
                <span
                  className={`absolute inset-0 flex items-center justify-center text-[10px] font-bold ${isFilled ? "text-white" : "text-gray-400"}`}
                >
                  {index + 1}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer Labels - Merged Context */}
      {showLabels && (
        <div className="mt-3 flex justify-between text-xs">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <div className="h-2 w-2 rounded-full bg-red-500" />
              <span className="text-gray-500 dark:text-gray-300">Start</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="h-2 w-2 rounded-full bg-green-500" />
              <span className="text-gray-500 dark:text-gray-300">Finish</span>
            </div>
          </div>

          <div className="text-right font-medium text-gray-600 dark:text-gray-300">
            {isCourseComplete
              ? `🏆 ${maxLevel}/${maxLevel} Modules Mastered`
              : `${lessonsCompleted} / ${totalLessons} Lessons`}
          </div>
        </div>
      )}
    </div>
  );
};

export default SegmentedLevelProgressBar;
