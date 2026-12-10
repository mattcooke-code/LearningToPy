// components/profile/LearningStatsCard.jsx
import { TrendingUp } from "lucide-react";

/**
 * Learning stats card — four live metrics from /progress/current.
 *
 * @param {Object} props
 * @param {number} [props.lessonsThisWeek=0]
 * @param {number|null} [props.averageQuizScore=null]
 * @param {number} [props.optimalSolutions=0]
 * @param {number} [props.firstAttemptPasses=0]
 */
const LearningStatsCard = ({
  lessonsThisWeek = 0,
  averageQuizScore = null,
  optimalSolutions = 0,
  firstAttemptPasses = 0,
}) => {
  const rows = [
    {
      label: "Lessons This Week",
      value: lessonsThisWeek,
      color: "text-blue-600 dark:text-blue-400",
      icon: "📅",
    },
    {
      label: "Avg. Quiz Score",
      value: averageQuizScore != null ? `${averageQuizScore}%` : "N/A",
      color: "text-green-700 dark:text-green-400",
      icon: "🎯",
    },
    {
      label: "Optimal Solutions",
      value: optimalSolutions,
      color: "text-purple-600 dark:text-purple-400",
      icon: "⚡",
    },
    {
      label: "First-Attempt Passes",
      value: firstAttemptPasses,
      color: "text-yellow-600 dark:text-yellow-400",
      icon: "✅",
    },
  ];

  return (
    <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-md">
      <div className="mb-4 flex items-center space-x-2">
        <TrendingUp className="h-5 w-5 text-python-blue" />
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
          Learning Stats
        </h2>
      </div>
      <div className="space-y-4">
        {rows.map((stat) => (
          <div
            key={stat.label}
            className="flex items-center justify-between rounded-lg bg-gray-50 dark:bg-gray-700/50 p-3"
          >
            <div className="flex items-center space-x-3">
              <span className="text-xl">{stat.icon}</span>
              <span className="font-medium text-gray-700 dark:text-gray-300">
                {stat.label}
              </span>
            </div>
            <span className={`text-lg font-bold ${stat.color}`}>
              {stat.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LearningStatsCard;
