// levelUtils.js
const Module = require("../models/Module");
const ModuleCompletion = require("../models/ModuleCompletion");
const User = require("../models/User");
const courseConfig = require("../config/courseConfig");

// Cache for module order map to avoid repeated database queries
let moduleOrderMapCache = null;
let lastCacheTime = null;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Get the module order map (with caching)
 * @returns {Promise<Map>} Map of module ID to order number
 */
const getModuleOrderMap = async () => {
  // Check if cache is still valid
  const now = Date.now();
  if (moduleOrderMapCache && lastCacheTime && now - lastCacheTime < CACHE_TTL) {
    return moduleOrderMapCache;
  }

  // Fetch fresh data
  const allModules = await Module.find({}).select("order").lean();
  const moduleOrderMap = new Map(
    allModules.map((m) => [m._id.toString(), m.order]),
  );

  // Update cache
  moduleOrderMapCache = moduleOrderMap;
  lastCacheTime = now;

  return moduleOrderMap;
};

/**
 * Clamp a numeric level into `[1, maxLevel]`.
 *
 * @param {number} level - Candidate level value.
 * @param {number} [maxLevel=courseConfig.TOTAL_CURRICULUM_MODULES] - Upper bound for clamping.
 * @returns {number} Clamped level.
 */
const clampLevel = (
  level,
  maxLevel = courseConfig.TOTAL_CURRICULUM_MODULES,
) => {
  const numericLevel =
    typeof level === "number" && !Number.isNaN(level) ? level : 1;
  const safeMaxLevel = Math.max(
    1,
    maxLevel || courseConfig.TOTAL_CURRICULUM_MODULES,
  );
  return Math.min(safeMaxLevel, Math.max(1, numericLevel));
};

const getCompletedCurriculumModuleIds = (
  completedModules,
  moduleOrderMap = null,
) => {
  if (!Array.isArray(completedModules)) return [];

  const uniqueModuleIds = [
    ...new Set(completedModules.map((id) => id?.toString()).filter(Boolean)),
  ];

  if (!moduleOrderMap) return uniqueModuleIds;

  return uniqueModuleIds.filter((moduleId) => {
    const order = moduleOrderMap.get(moduleId);
    return order !== undefined && order !== null
      ? courseConfig.isCurriculumModule(order)
      : true;
  });
};

/**
 * Calculate a user's level based on completed curriculum modules.
 *
 * Excludes M0 (tutorial module, order = 0). Level equals the number of completed
 * curriculum modules, clamped to `1–maxLevel`. If no `moduleOrderMap` is provided,
 * all completed modules are treated as curriculum modules (fallback).
 *
 * @param {Array} completedModules - Array of completed module IDs (strings or ObjectIds).
 * @param {Map|null} [moduleOrderMap=null] - Map of module ID string to module `order`.
 * @param {number} [maxLevel=courseConfig.TOTAL_CURRICULUM_MODULES] - Maximum allowed level.
 * @returns {number} Calculated user level (`1–maxLevel`).
 */
const calculateLevelFromModules = (
  completedModules,
  moduleOrderMap = null,
  maxLevel = courseConfig.TOTAL_CURRICULUM_MODULES,
) => {
  if (!completedModules || !Array.isArray(completedModules)) {
    return 1;
  }

  const safeMaxLevel = Math.max(
    1,
    maxLevel || courseConfig.TOTAL_CURRICULUM_MODULES,
  );
  const uniqueModuleIds = [
    ...new Set(completedModules.map((id) => id?.toString()).filter(Boolean)),
  ];

  // Count completed modules that are NOT tutorial (order > 0)
  const completedCurriculumModules = uniqueModuleIds.filter((moduleId) => {
    const order = moduleOrderMap ? moduleOrderMap.get(moduleId) : null;
    // If we don't have the map, we can't determine order, so assume it's a curriculum (non tutorial) module
    // (This is a fallback - ideally we always have the map)
    return order !== undefined && order !== null
      ? courseConfig.isCurriculumModule(order)
      : true;
  });

  return clampLevel(completedCurriculumModules.length, safeMaxLevel);
};

/**
 * Calculate level for a single user (with database fetch if needed)
 * @param {Object} user - User object with completedModules array
 * @param {Map} moduleOrderMap - Optional pre-fetched module order map
 * @returns {Promise<number>} Calculated level
 */
const calculateUserLevel = async (user, moduleOrderMap = null) => {
  if (!user || !user.completedModules) return 1;

  const orderMap = moduleOrderMap || (await getModuleOrderMap());
  return calculateLevelFromModules(user.completedModules, orderMap);
};

/**
 * Add calculated level to user objects
 * @param {Array} users - Array of user objects
 * @param {Map} moduleOrderMap - Optional pre-fetched module order map
 * @returns {Promise<Array>} Users with level added
 */
const addLevelToUsers = async (users, moduleOrderMap = null) => {
  if (!users || !Array.isArray(users)) return [];

  const orderMap = moduleOrderMap || (await getModuleOrderMap());

  return users.map((user) => {
    const level = calculateLevelFromModules(user.completedModules, orderMap);

    // Remove completedModules from response if it's a plain object (to keep response clean)
    const { completedModules, ...userWithoutModules } = user;
    return {
      ...userWithoutModules,
      level,
    };
  });
};

/**
 * Get a user with calculated level (for single user queries)
 * @param {Object} user - User object from database
 * @returns {Promise<Object>} User with level added
 */
const getUserWithLevel = async (user) => {
  if (!user) return null;

  const level = await calculateUserLevel(user);
  return {
    ...user,
    level,
  };
};

/**
 * Recompute and persist a user's level from their current module completions.
 *
 * Writes the computed value to `User.level`. Used after any operation that
 * mutates `ModuleCompletion` outside the normal lesson/module-completion
 * flow (e.g. admin overrides).
 *
 * @param {string} userId
 * @returns {Promise<number>} The new level (1–20)
 */
const recalculateUserLevel = async (userId) => {
  const completions = await ModuleCompletion.find({ userId })
    .select("moduleId")
    .lean();
  const level = await calculateUserLevel({
    completedModules: completions.map((c) => c.moduleId),
  });
  await User.updateOne({ _id: userId }, { $set: { level } });
  return level;
};

module.exports = {
  getModuleOrderMap,
  getCompletedCurriculumModuleIds,
  calculateLevelFromModules,
  calculateUserLevel,
  addLevelToUsers,
  getUserWithLevel,
  recalculateUserLevel,
  clampLevel,
};
