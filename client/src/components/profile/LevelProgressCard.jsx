// components/profile/LevelProgressCard.jsx
import SegmentedLevelProgressBar from "../ui/SegmentedLevelProgressBar";
import { Target } from "lucide-react";

/**
 * Level progress card — current level, module progress bar, XP and streak.
 *
 * @param {Object} props
 * @param {number} [props.level=1]
 * @param {number} [props.xp=0]
 * @param {number} [props.streak=0]
 * @param {Object|null} [props.currentModule] - { lessonsCompleted, lessonCount }
 */
const LevelProgressCard = ({
  level = 1,
  xp = 0,
  streak = 0,
  currentModule = null,
  maxLevel,
  courseComplete = false,
}) => (
  <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-md">
    <div className="mb-4 flex items-center space-x-2">
      <Target className="h-5 w-5 text-theme" />
      <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
        Level Progress
      </h2>
    </div>
    <div className="space-y-4">
      <div className="text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Current Level
        </p>
        <p className="text-5xl font-bold text-theme">{level}</p>
      </div>
      <SegmentedLevelProgressBar
        currentLevel={level}
        maxLevel={maxLevel}
        courseComplete={courseComplete}
        currentModule={currentModule}
        lessonsCompleted={currentModule?.lessonsCompleted || 0}
        totalLessons={currentModule?.lessonCount || 0}
        showLabels={true}
      />
      <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
        <div className="text-center">
          <p className="font-medium">Total XP</p>
          <p className="text-lg font-bold text-python-blue dark:text-python-yellow">
            {xp}
          </p>
        </div>
        <div className="text-center">
          <p className="font-medium">Current Streak</p>
          <p className="text-lg font-bold text-green-700 dark:text-green-400">
            {streak} days
          </p>
        </div>
      </div>
    </div>
  </div>
);

export default LevelProgressCard;
