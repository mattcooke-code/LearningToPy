// courseConfig.js
const { MODULE_CONFIGS } = require("./moduleConfig");

/**
 * Sorted numeric order values for all non-tutorial curriculum modules (excludes M0).
 * @type {number[]}
 */
const CURRICULUM_MODULE_ORDERS = Object.keys(MODULE_CONFIGS)
  .map((k) => parseInt(k.replace("M", ""), 10))
  .filter((n) => n > 0) // excludes M0
  .sort((a, b) => a - b);

/**
 * Total count of curriculum modules (excludes M0).
 * @type {number}
 */
const TOTAL_CURRICULUM_MODULES = CURRICULUM_MODULE_ORDERS.length;

/**
 * Order of the final curriculum module: a 1-lesson capstone project with no module quiz.
 * It is the ONLY module that auto-completes (so the whole course can complete
 * when the capstone is submitted). Every other module completes by passing
 * its module quiz. M0 is an optional tutorial and never auto-completes.
 * @type {number|undefined}
 */
const FINAL_MODULE_ORDER = CURRICULUM_MODULE_ORDERS.at(-1);
if (FINAL_MODULE_ORDER === undefined) {
  throw new Error(
    "courseConfig: no curriculum modules found in MODULE_CONFIGS",
  );
}

/**
 * Module order assigned to the optional tutorial module (M0).
 * @type {number}
 */
const TUTORIAL_MODULE_ORDER = 0;

/**
 * Returns whether a module `order` belongs to the main curriculum (above tutorial order).
 *
 * @param {number|null|undefined} order - Module order value.
 * @returns {boolean} `true` if `order` is a curriculum module, otherwise `false`.
 */
const isCurriculumModule = (order) =>
  order !== undefined && order !== null && order > TUTORIAL_MODULE_ORDER;

module.exports = {
  CURRICULUM_MODULE_ORDERS,
  TOTAL_CURRICULUM_MODULES,
  FINAL_MODULE_ORDER,
  TUTORIAL_MODULE_ORDER,
  isCurriculumModule,
};
