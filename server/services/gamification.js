// gamification.js

const {
  BADGE_DEFINITIONS_CORE,
} = require("../../shared/constants/badgeDefinitions.cjs");

const Module = require("../models/Module");
const Lesson = require("../models/Lesson");
const LessonCompletion = require("../models/LessonCompletion");
const ModuleCompletion = require("../models/ModuleCompletion");
const QuizAttempt = require("../models/QuizAttempt");
const CourseCompletion = require("../models/CourseCompletion");
const courseConfig = require("../config/courseConfig");
const { ACTIVE_LEADERBOARD_FILTER } = require("./leaderboardService");
const generalUtils = require("../utils/generalUtils");
const lessonHelpers = require("../utils/lessonHelpers");

// --- DB HELPERS ---

const buildModuleOrderCache = async () => {
  const modules = await Module.find({ isPublished: true })
    .select("_id order")
    .lean();
  const cache = new Map();
  modules.forEach((m) => cache.set(m.order, generalUtils.toStringId(m._id)));
  return cache;
};

const getTotalLessonsInModule = async (moduleId) => {
  return Lesson.countDocuments({ moduleId, isPublished: true });
};

// --- BADGE EVALUATION HELPERS ---

/**
 * Creates the helpers object used by BADGE_LOGIC_MAP checks.
 * Queries ModuleCompletion, LessonCompletion, and QuizAttempt
 * collections instead of reading embedded User arrays.
 *
 * @param {Object} user - The user document (requires _id)
 * @returns {Promise<Object>} Helpers object with check functions
 */
const createBadgeHelpers = async (user) => {
  const userId = user._id;

  // Fetch completion data from new collections
  const [moduleCompletions, lessonCompletions, quizAttempts] =
    await Promise.all([
      ModuleCompletion.find({ userId }).select("moduleId").lean(),
      LessonCompletion.find({ userId }).select("lessonId contentType").lean(),
      QuizAttempt.find({ userId }).select("_id").lean(),
    ]);

  const completedModuleSet = new Set(
    moduleCompletions
      .map((mc) => generalUtils.toStringId(mc.moduleId))
      .filter(Boolean),
  );

  const completedLessonSet = new Set(
    lessonCompletions
      .map((lc) => generalUtils.toStringId(lc.lessonId))
      .filter(Boolean),
  );

  // Store lesson completions for engagement badge checks
  const lessonCompletionHistory = lessonCompletions;

  // Single DB call — cache order → moduleId for the entire evaluation run
  const moduleOrderCache = await buildModuleOrderCache();

  // Prefetch every curriculum module's lessons once so per-badge progress
  // calculations don't each issue their own Lesson query.
  const lessonsByModule = await lessonHelpers.fetchLessonsByModule([
    ...moduleOrderCache.values(),
  ]);

  const hasCompletedModuleByOrder = (order) => {
    const moduleId = moduleOrderCache.get(order);
    return moduleId ? completedModuleSet.has(moduleId) : false;
  };

  const hasSweptModule = async (order) => {
    const moduleId = moduleOrderCache.get(order);
    if (!moduleId) return false;

    const totalLessons = await getTotalLessonsInModule(moduleId);
    if (totalLessons === 0) return false;

    const completedInModule = (
      await Lesson.find({ moduleId, isPublished: true }).select("_id").lean()
    ).filter((l) =>
      completedLessonSet.has(generalUtils.toStringId(l._id)),
    ).length;

    return completedInModule >= totalLessons;
  };

  const completedCurriculumModuleCount = () =>
    [...completedModuleSet].filter((id) => {
      for (const [order, moduleId] of moduleOrderCache.entries()) {
        if (moduleId === id && order > 0) return true;
      }
      return false;
    }).length;

  /**
   * Percentage of a module's published lessons the user has completed.
   * Returns 0 if the module has no published lessons or doesn't exist.
   * Note: this is *lesson* progress, which is what the badge progress bar
   * displays. Module *badge earning* still requires full module completion
   * (all lessons + passing the module quiz, except the final module) via
   * `check` — see BADGE_LOGIC_MAP.
   */
  const getModuleLessonProgressPercentage = (order) => {
    const moduleId = moduleOrderCache.get(order);
    if (!moduleId) return 0;

    const lessons = lessonsByModule[moduleId] || [];
    if (lessons.length === 0) return 0;

    const completedCount = lessons.filter((l) =>
      completedLessonSet.has(generalUtils.toStringId(l._id)),
    ).length;

    return Math.round((completedCount / lessons.length) * 100);
  };

  return {
    hasCompletedModuleByOrder,
    hasSweptModule,
    completedCurriculumModuleCount,
    getModuleLessonProgressPercentage,
    completedModuleSet,
    completedLessonSet,
    moduleOrderCache,
    // Pass through for engagement badge checks
    quizAttempts,
    lessonCompletionHistory,
  };
};

// --- BADGE LOGIC MAP ---

const BADGE_LOGIC_MAP = {
  // ─── M0 ───────────────────────────────────────────────────────
  "orientation-complete": {
    check: (h) => h.hasCompletedModuleByOrder(0),
    progress: (h) =>
      h.hasCompletedModuleByOrder(0)
        ? 100
        : h.getModuleLessonProgressPercentage(0),
  },
};

// ─── MODULE BADGES (M1–M20 Generated Dynamically) ───────────────
for (let i = 1; i <= 20; i++) {
  BADGE_LOGIC_MAP[`module-${i}-complete`] = {
    check: (h) => h.hasCompletedModuleByOrder(i),
    progress: (h) =>
      h.hasCompletedModuleByOrder(i)
        ? 100
        : h.getModuleLessonProgressPercentage(i),
  };
}

// ─── PHASE & MILESTONE BADGES ─────────────────────────────────
Object.assign(BADGE_LOGIC_MAP, {
  "phase-1-complete": {
    check: (h) => h.hasCompletedModuleByOrder(9),
    progress: (h) => {
      let count = 0;
      for (let i = 1; i <= 9; i++) {
        if (h.hasCompletedModuleByOrder(i)) count++;
      }
      return Math.round((count / 9) * 100);
    },
  },
  "phase-2-complete": {
    check: (h) => h.hasCompletedModuleByOrder(15),
    progress: (h) => {
      let count = 0;
      for (let i = 10; i <= 15; i++) {
        if (h.hasCompletedModuleByOrder(i)) count++;
      }
      return Math.round((count / 6) * 100);
    },
  },
  "phase-3-complete": {
    check: (h) => h.hasCompletedModuleByOrder(20),
    progress: (h) => {
      let count = 0;
      for (let i = 16; i <= 20; i++) {
        if (h.hasCompletedModuleByOrder(i)) count++;
      }
      return Math.round((count / 5) * 100);
    },
  },
  "halfway-there": {
    check: (h) =>
      h.completedCurriculumModuleCount() >=
      courseConfig.TOTAL_CURRICULUM_MODULES / 2,
    progress: (h) =>
      Math.min(
        100,
        Math.round(
          (h.completedCurriculumModuleCount() /
            (courseConfig.TOTAL_CURRICULUM_MODULES / 2)) *
            100,
        ),
      ),
  },
  "course-complete": {
    check: (h) =>
      h.completedCurriculumModuleCount() >=
      courseConfig.TOTAL_CURRICULUM_MODULES,
    progress: (h) =>
      Math.min(
        100,
        Math.round(
          (h.completedCurriculumModuleCount() /
            courseConfig.TOTAL_CURRICULUM_MODULES) *
            100,
        ),
      ),
  },

  // ─── ENGAGEMENT BADGES ────────────────────────────────────────
  "first-quiz": {
    check: (h) => (h.quizAttempts || []).length > 0,
    progress: (h) => ((h.quizAttempts || []).length > 0 ? 100 : 0),
  },
  "first-challenge": {
    check: (h) =>
      (h.lessonCompletionHistory || []).some(
        (entry) =>
          entry.contentType === "EXERCISE" || entry.contentType === "PROJECT",
      ),
    progress: (h) =>
      (h.lessonCompletionHistory || []).some(
        (entry) =>
          entry.contentType === "EXERCISE" || entry.contentType === "PROJECT",
      )
        ? 100
        : 0,
  },

  // ─── LEADERBOARD BADGES ───────────────────────────────────────
  "reached-the-summit": {
    check: () => false,
    progress: () => 0,
  },
  "top-ten": {
    check: () => false,
    progress: () => 0,
  },
  hof: {
    check: async (h, user) => {
      const completion = await CourseCompletion.findOne({
        userId: user._id,
        hofJoinedAt: { $ne: null },
      }).lean();
      return !!completion;
    },
    progress: async (h, user) => {
      const completion = await CourseCompletion.findOne({
        userId: user._id,
      }).lean();

      if (!completion) return 0;
      if (completion.hofJoinedAt) return 100;

      // Calculate progress toward 30-day waiting period
      if (completion.hofEligibleAt) {
        const now = new Date();
        const totalWaitMs = 30 * 24 * 60 * 60 * 1000;
        const waitedMs = Math.min(now - completion.completedAt, totalWaitMs);
        return Math.round((waitedMs / totalWaitMs) * 100);
      }

      return 0;
    },
  },
});

// --- PUBLIC API ---

// Checks if a user has earned new badges
const evaluateBadges = async (user, context = {}) => {
  const helpers = await createBadgeHelpers(user);
  const newlyUnlocked = [];
  const unlockedDetails = [];

  for (const badge of BADGE_DEFINITIONS_CORE) {
    if (user.badges?.includes(badge.id)) continue;

    const logic = BADGE_LOGIC_MAP[badge.id];
    if (!logic) continue;

    const qualifies = await logic.check(helpers, user, context);
    if (qualifies) {
      newlyUnlocked.push(badge.id);
      unlockedDetails.push({ ...badge });
    }
  }

  return { newlyUnlocked, unlockedDetails };
};

// Calculates how close a user is to completing each badge for display purposes
const getBadgeProgress = async (user) => {
  const helpers = await createBadgeHelpers(user);
  const results = [];

  for (const badge of BADGE_DEFINITIONS_CORE) {
    const logic = BADGE_LOGIC_MAP[badge.id];
    if (!logic) continue;

    const progressValue = await logic.progress(helpers, user);

    results.push({
      id: badge.id,
      name: badge.name,
      description: badge.description,
      category: badge.category,
      tier: badge.tier,
      module: badge.module,
      phase: badge.phase,
      progressPercentage: progressValue ?? 0,
    });
  }

  return results;
};

const checkLeaderboardBadges = async (user, User) => {
  const hasSummit = user.badges?.includes("reached-the-summit");
  const hasTopTen = user.badges?.includes("top-ten");

  if (hasSummit && hasTopTen) return;

  if (!user.privacySettings?.showOnLeaderboards) return;

  let awarded = false;

  if (!hasTopTen) {
    const tenthPlace = await User.findOne({
      ...ACTIVE_LEADERBOARD_FILTER,
      _id: { $ne: user._id },
    })
      .sort({ xp: -1 })
      .skip(9)
      .select("xp")
      .lean();

    if (!tenthPlace || user.xp >= tenthPlace.xp) {
      awarded = awardLeaderboardBadge(user, "top-ten") || awarded;
    }
  }

  if (!hasSummit) {
    const firstPlace = await User.findOne({
      ...ACTIVE_LEADERBOARD_FILTER,
      _id: { $ne: user._id },
    })
      .sort({ xp: -1 })
      .select("xp")
      .lean();

    if (!firstPlace || user.xp >= firstPlace.xp) {
      awarded = awardLeaderboardBadge(user, "reached-the-summit") || awarded;
    }
  }

  if (awarded) await user.save();
};

/**
 * Applies a leaderboard badge to the in-memory user document.
 * Does NOT persist — the caller is responsible for saving `user`.
 *
 * @param {Object} user    - User document (mutated: user.badges)
 * @param {string} badgeId - Badge id to award ("top-ten" | "reached-the-summit")
 * @returns {boolean} Whether the badge was actually applied
 */
const awardLeaderboardBadge = (user, badgeId) => {
  if (!["reached-the-summit", "top-ten"].includes(badgeId)) return false;
  if (user.badges?.includes(badgeId)) return false;

  user.badges = [...(user.badges || []), badgeId];
  return true;
};

/**
 * Evaluates badge conditions and applies any newly-unlocked badges to the
 * in-memory user document. Does NOT persist — the caller is responsible for
 * saving `user` as part of its own completion transaction.
 *
 * @param {Object} user    - User document (mutated: user.badges)
 * @param {Object} context - Badge evaluation context (e.g. { type, lessonId })
 * @returns {Promise<Array>} Detail objects for newly-unlocked badges
 */
const evaluateAndApplyBadges = async (user, context = {}) => {
  const { newlyUnlocked, unlockedDetails } = await evaluateBadges(
    user,
    context,
  );

  if (newlyUnlocked?.length > 0) {
    user.badges = user.badges || [];
    newlyUnlocked.forEach((id) => {
      if (!user.badges.includes(id)) user.badges.push(id);
    });
  }
  return unlockedDetails || [];
};

module.exports = {
  ACTIVE_LEADERBOARD_FILTER,
  evaluateBadges,
  getBadgeProgress,
  awardLeaderboardBadge,
  checkLeaderboardBadges,
  evaluateAndApplyBadges,
};
