// components/dashboard/RecentBadgesCard.jsx

/**
 * Recent Badges card — shows up to the last N earned badges with icon,
 * name, and description. Falls back to a friendly empty state when the
 * learner has no badges yet.
 *
 * Presentational only: `badges` must already be resolved metadata objects
 * (see `mapBadgeIds` in `utils/badgeUtils.js`), not raw badge IDs.
 *
 * @param {Object} props
 * @param {Array<{ id: string, name: string, description?: string, image?: string }>} [props.badges=[]]
 */
const RecentBadgesCard = ({ badges = [] }) => (
  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
    <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
      Recent Badges
    </h3>
    {badges.length > 0 ? (
      <div className="flex flex-col space-y-3">
        {badges.map((badge) => (
          <div
            key={badge.id}
            className="flex items-center space-x-3 rounded-xl border border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20 px-3 py-2"
          >
            <div className="h-12 w-12 overflow-hidden rounded-lg border border-yellow-200 dark:border-yellow-800 bg-yellow-100 dark:bg-yellow-900/30">
              {badge.image ? (
                <img
                  src={badge.image}
                  alt={badge.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-lg font-semibold text-yellow-600 dark:text-yellow-400">
                  {badge.name.charAt(0)}
                </div>
              )}
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-yellow-800 dark:text-yellow-300">
                {badge.name}
              </p>
              {badge.description && (
                <p className="text-xs text-yellow-700 dark:text-yellow-400">
                  {badge.description}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    ) : (
      <p className="text-gray-600 dark:text-gray-400">
        No badges earned yet. Complete lessons to earn badges!
      </p>
    )}
  </div>
);

export default RecentBadgesCard;
