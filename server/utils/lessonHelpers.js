// /server/utils/lessonHelpers.js
const Lesson = require("../models/Lesson");

/**
 * @fileoverview Shared lesson-query helpers used by both learningEngine and
 * gamification. Kept in utils to avoid a circular dependency between those
 * two services.
 */

/**
 * Fetch all published lessons for a set of module IDs in one query,
 * grouped by moduleId for O(1) lookup.
 *
 * @param {Array<string|ObjectId>} moduleIds
 * @returns {Promise<Object<string, Object[]>>} Map of moduleId → lessons array
 */
const fetchLessonsByModule = async (moduleIds) => {
  if (!moduleIds || moduleIds.length === 0) return {};

  const allLessons = await Lesson.find({
    moduleId: { $in: moduleIds },
    isPublished: true,
  })
    .select("_id moduleId")
    .lean();

  const lessonsByModule = {};
  allLessons.forEach((lesson) => {
    const key = lesson.moduleId.toString();
    if (!lessonsByModule[key]) lessonsByModule[key] = [];
    lessonsByModule[key].push(lesson);
  });

  return lessonsByModule;
};

module.exports = { fetchLessonsByModule };
