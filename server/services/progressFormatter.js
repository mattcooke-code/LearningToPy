// progressFormatter.js
const courseConfig = require("../config/courseConfig");
const levelUtils = require("../utils/levelUtils");

/**
 * --- PERCENTAGE CALCULATORS ---
 */

const calculateProgress = (count, total) => {
  if (!total || total === 0) return 0;
  return Math.min(100, Math.round((count / total) * 100));
};

const isModuleFinished = (userCompletedLessonIds, moduleLessons) => {
  if (!moduleLessons || moduleLessons.length === 0) return false;

  const completedSet = new Set(
    userCompletedLessonIds.map((id) => id.toString()),
  );
  return moduleLessons.every((lesson) =>
    completedSet.has(lesson._id.toString()),
  );
};

const calculateModuleLessonProgress = (
  completedLessonsInModule,
  totalLessonsInModule,
) => {
  if (totalLessonsInModule === 0) return 0;
  return Math.round((completedLessonsInModule / totalLessonsInModule) * 100);
};

/**
 * --- FORMATTERS ---
 */

/**
 * Formats a comprehensive progress object for the API response.
 * Accepts pre-fetched completion data rather than relying solely on embedded user arrays.
 *
 * @param {Object} user - User object (requires `_id`, `xp`, `username`, `streak`, etc.).
 * @param {number} totalCourseLessons - Total published curriculum lessons.
 * @param {number|null} [completedCurriculumCount=null] - Completed curriculum lesson count, or `null` to fall back to unique completed lessons.
 * @param {Object|null} [currentModuleData=null] - Current active module summary data.
 * @param {Map|null} [moduleOrderCache=null] - Map of module ID string to module `order`.
 * @param {Object} [completionData={}] - Pre-fetched completion data.
 * @param {Array<string>} [completionData.completedModules] - Completed module IDs.
 * @param {Array<string>} [completionData.completedLessons] - Completed lesson IDs.
 * @param {Array<Object>} [completionData.lessonCompletions] - Full `LessonCompletion` documents.
 * @param {Array<Object>} [completionData.moduleCompletions] - Full `ModuleCompletion` documents.
 * @param {number} [totalCurriculumModules=courseConfig.TOTAL_CURRICULUM_MODULES] - Total curriculum modules (excludes M0).
 * @returns {Object} Formatted progress payload including `level`, `maxLevel`, `courseComplete`, `stats` (`modulesCompleted` raw vs. `curriculumModulesCompleted` curriculum-only), and `progress` percentages.
 */
const formatProgressResponse = (
  user,
  totalCourseLessons,
  completedCurriculumCount = null,
  currentModuleData = null,
  moduleOrderCache = null,
  completionData = {},
  totalCurriculumModules = courseConfig.TOTAL_CURRICULUM_MODULES,
) => {
  const maxModules = Math.max(
    1,
    totalCurriculumModules || courseConfig.TOTAL_CURRICULUM_MODULES,
  );

  // Use provided completion data or fall back to user arrays (backward compat)
  // Without a moduleOrderMap we cannot filter M0, so report 0 rather than guess. Callers that need courseComplete MUST pass the map.
  const completedModules =
    completionData.completedModules || user.completedModules || [];
  const completedLessons =
    completionData.completedLessons || user.completedLessons || [];

  // Calculate level based on completed modules (exclude M0)
  let currentLevel = 1;
  if (moduleOrderCache && completedModules.length > 0) {
    currentLevel = levelUtils.calculateLevelFromModules(
      completedModules,
      moduleOrderCache,
      maxModules,
    );
  } else if (typeof user.completedModulesCount === "number") {
    currentLevel = levelUtils.clampLevel(
      user.completedModulesCount,
      maxModules,
    );
  } else if (user.level) {
    currentLevel = levelUtils.clampLevel(user.level, maxModules);
  }

  // Course progress
  const uniqueLessons = [
    ...new Set(completedLessons.map((id) => id?.toString())),
  ].filter(Boolean);

  const uniqueModules = [
    ...new Set(completedModules.map((id) => id?.toString())),
  ].filter(Boolean);

  const curriculumCompletedCount =
    completedCurriculumCount !== null
      ? completedCurriculumCount
      : uniqueLessons.length;

  const curriculumModuleIds = moduleOrderCache
    ? levelUtils.getCompletedCurriculumModuleIds(
        completedModules,
        moduleOrderCache,
      )
    : [];

  const curriculumModulesCompleted = curriculumModuleIds.length;

  const courseComplete = curriculumModulesCompleted >= maxModules;

  const courseProgressPercentage = calculateProgress(
    curriculumCompletedCount,
    totalCourseLessons,
  );

  const levelPercentage = calculateProgress(currentLevel, maxModules);

  // Calculate days active from pre-fetched data if available
  const daysActive =
    completionData.lessonCompletions || completionData.moduleCompletions
      ? calculateDaysActiveFromCompletions(
          completionData.lessonCompletions,
          completionData.moduleCompletions,
          user.streakLastCheckedDate,
        )
      : calculateDaysActive(user); // Fallback to old method

  return {
    username: user.username,
    xp: user.xp,
    level: currentLevel,
    maxLevel: maxModules,
    courseComplete,
    streak: user.streak || 0,
    streakStatus: user.streakStatus || "ACTIVE",
    weeklyProgress: user.weeklyProgress || null,
    stats: {
      lessonsCompleted: uniqueLessons.length,
      modulesCompleted: uniqueModules.length,
      curriculumModulesCompleted,
      totalLearningTime: user.totalLearningTime || 0,
      daysActive,
      ...(completionData.trackingStats || {}),
    },
    courseProgressPercentage,
    progress: {
      coursePercentage: courseProgressPercentage,
      levelPercentage,
    },
    currentModule: currentModuleData,
    badges: user.badges || [],
  };
};

/**
 * Get count of completed lessons by tag.
 * Now accepts pre-fetched LessonCompletion array.
 *
 * @param {Array} lessonCompletions - LessonCompletion documents
 * @param {string} tag - Tag to search for (will be lowercased)
 * @returns {number} Count of lessons with this tag
 */
const getLessonCompletionCountByTag = (lessonCompletions, tag) => {
  if (!tag || !Array.isArray(lessonCompletions)) return 0;

  const normalizedTag = tag.toLowerCase();

  return lessonCompletions.filter((entry) =>
    Array.isArray(entry.tags)
      ? entry.tags.map((t) => (t || "").toLowerCase()).includes(normalizedTag)
      : false,
  ).length;
};

/**
 * Check if user has completed a specific challenge group.
 * Now accepts pre-fetched LessonCompletion array.
 *
 * @param {Array} lessonCompletions - LessonCompletion documents
 * @param {string} groupId - Challenge group ID to check
 * @returns {boolean} True if challenge group is completed
 */
const hasCompletedChallengeGroup = (lessonCompletions, groupId) => {
  if (!groupId || !Array.isArray(lessonCompletions)) return false;

  const normalizedGroupId = groupId.toLowerCase();

  return lessonCompletions.some(
    (entry) =>
      typeof entry.challengeGroup === "string" &&
      entry.challengeGroup.toLowerCase() === normalizedGroupId,
  );
};

/**
 * Calculate unique active days from user's embedded arrays (legacy).
 * Used as fallback when pre-fetched completion data is not available.
 *
 * @param {Object} user - User document with completion histories
 * @returns {number} Number of unique days
 */
const calculateDaysActive = (user) => {
  const uniqueDays = new Set();

  if (Array.isArray(user.lessonCompletionHistory)) {
    user.lessonCompletionHistory.forEach((entry) => {
      if (entry.completedAt) {
        const dateKey = new Date(entry.completedAt).toISOString().split("T")[0];
        uniqueDays.add(dateKey);
      }
    });
  }

  if (user.streakLastCheckedDate) {
    const dateKey = new Date(user.streakLastCheckedDate)
      .toISOString()
      .split("T")[0];
    uniqueDays.add(dateKey);
  }

  if (Array.isArray(user.moduleCompletionHistory)) {
    user.moduleCompletionHistory.forEach((entry) => {
      if (entry.completedAt) {
        const dateKey = new Date(entry.completedAt).toISOString().split("T")[0];
        uniqueDays.add(dateKey);
      }
    });
  }

  return uniqueDays.size;
};

/**
 * Calculate unique active days from pre-fetched completion collections.
 * Preferred method when LessonCompletion and ModuleCompletion data is available.
 *
 * @param {Array} lessonCompletions - LessonCompletion documents
 * @param {Array} moduleCompletions - ModuleCompletion documents
 * @param {Date} streakLastCheckedDate - User's last streak check
 * @returns {number} Number of unique days
 */
const calculateDaysActiveFromCompletions = (
  lessonCompletions = [],
  moduleCompletions = [],
  streakLastCheckedDate = null,
) => {
  const uniqueDays = new Set();

  lessonCompletions.forEach((entry) => {
    if (entry.completedAt) {
      const dateKey = new Date(entry.completedAt).toISOString().split("T")[0];
      uniqueDays.add(dateKey);
    }
  });

  moduleCompletions.forEach((entry) => {
    if (entry.completedAt) {
      const dateKey = new Date(entry.completedAt).toISOString().split("T")[0];
      uniqueDays.add(dateKey);
    }
  });

  if (streakLastCheckedDate) {
    const dateKey = new Date(streakLastCheckedDate).toISOString().split("T")[0];
    uniqueDays.add(dateKey);
  }

  return uniqueDays.size;
};

module.exports = {
  calculateProgress,
  calculateModuleLessonProgress,
  isModuleFinished,
  formatProgressResponse,
  getLessonCompletionCountByTag,
  hasCompletedChallengeGroup,
  calculateDaysActive,
};
