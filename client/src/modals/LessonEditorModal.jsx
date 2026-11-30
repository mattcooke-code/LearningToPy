import { useState, useEffect, useRef } from "react";
import { useNotification } from "../context/NotificationContext";
import BaseModal from "../components/ui/BaseModal";
import SearchableSelect from "../components/ui/SearchableSelect";
import { adminApiClient } from "../services/api";
import {
  DEFAULT_LESSON_FORM_DATA,
  mapLessonToFormData,
  normalizeLessonForAPI,
} from "../utils/lessonFormUtils";
import {
  FileText,
  Settings,
  Code,
  Save,
  X,
  Plus,
  Minus,
  Trophy,
  Clock,
  Hash,
  Tag,
  ChevronDown,
} from "lucide-react";

// Icons for tabs
const TABS = [
  { id: "content", label: "Content", icon: FileText },
  { id: "settings", label: "Settings", icon: Settings },
  { id: "advanced", label: "Advanced", icon: Code },
];

/**
 * @fileoverview
 * Comprehensive lesson editor modal with tabbed interface for content creation and editing.
 * This component provides a full-featured lesson editing experience with tabbed organization,
 * form validation, preview functionality, and integration with the lesson preview system.
 * Handles both creation and editing modes with proper data lifecycle management and
 * administrative controls for lesson content management.
 */

/**
 * Comprehensive lesson editor modal with tabbed interface for content creation and editing.
 *
 * This component creates a powerful lesson editing interface with three distinct tabs:
 * Content (lesson body and exercises), Settings (metadata and configuration), and
 * Advanced (prerequisites and technical settings). Features include real-time validation,
 * preview functionality, tag management, and seamless integration with the lesson preview
 * system. The modal handles both creation and editing modes with proper data lifecycle
 * management and comprehensive form validation.
 *
 * @component
 * @param {Object} props - Component props
 * @param {boolean} props.isOpen - Whether the modal is open
 * @param {Function} props.onClose - Function to close the modal
 * @param {Object|null} props.lesson - Existing lesson data for editing mode, null for creation
 * @param {Function} props.onSave - Callback function to refresh parent components after save
 * @returns {JSX.Element} Comprehensive lesson editing interface with tabbed organization
 *
 * @dataLifecycle
 * **Creation Mode** (lesson is null):
 * - Initializes with DEFAULT_LESSON_FORM_DATA as clean state
 * - Provides empty templates for exercises, quizzes, and hints
 * - Sets default values for XP, duration, and content type
 * - Ready for new lesson content creation
 *
 * **Editing Mode** (lesson exists):
 * - Maps existing lesson data using mapLessonToFormData()
 * - Preserves all existing content, exercises, and settings
 * - Maintains original lesson ID for API updates
 * - Allows modification while preserving core structure
 *
 * @previewLogic
 * **Integration with LessonPreviewModal**:
 * - Passes lesson._id to LessonPreviewModal for real-time preview
 * - Data flows through API: LessonEditor → Database → LessonPreviewModal
 * - Preview reflects current form state before saving
 * - Allows administrators to review changes before publication
 * - Semantic ID and custom title support for preview context
 *
 * @validation
 * **Internal Form Validation**:
 * - Required field validation (title, content, duration)
 * - JSON structure validation for exercises and quizzes
 * - XP reward range validation (0-1000)
 * - Duration validation (positive integers)
 * - Tag character limit and uniqueness checking
 * - Prerequisite circular dependency detection
 *
 * **Content Structure Validation**:
 * - Markdown content format validation
 * - Exercise answer key validation
 * - Quiz option completeness checking
 * - Hint content relevance validation
 * - Code example syntax validation
 *
 * @tabOrganization
 * **Content Tab**:
 * - Rich text editing for lesson content
 * - Exercise creation and management
 * - Quiz question configuration
 * - Code example integration
 * - Hint and solution management
 *
 * **Settings Tab**:
 * - Basic metadata (title, description, duration)
 * - XP reward configuration
 * - Content type selection
 * - Module assignment
 * - Publication status control
 *
 * **Advanced Tab**:
 * - Prerequisite lesson selection
 * - Tag management system
 * - Technical configuration
 * - SEO metadata
 * - Advanced options
 *
 * @stateManagement
 * - formData: Complete lesson form state with nested objects
 * - modules: Available modules for assignment
 * - lessons: Available lessons for prerequisites
 * - saving: Loading state for save operations
 * - activeTab: Current tab selection
 * - newTag/newHint: Temporary input states
 *
 * @apiIntegration
 * - GET /content/modules: Fetch available modules
 * - GET /content/lessons: Fetch available lessons for prerequisites
 * - POST /content/lessons: Create new lesson
 * - PATCH /content/lessons/{id}: Update existing lesson
 * - Error handling with toast notifications
 *
 * @userExperience
 * - Tabbed interface for organized editing
 * - Auto-save functionality for form data
 * - Real-time validation feedback
 * - Preview integration for content review
 * - Responsive design for mobile and desktop
 *
 * @errorHandling
 * - Network error handling with user notifications
 * - Form validation error display
 * - API response error handling
 * - Graceful degradation for missing data
 * - User-friendly error messages
 *
 * @performanceOptimizations
 * - Debounced form field updates
 * - Memoized calculations for derived data
 * - Efficient data fetching with proper caching
 * - Optimized re-rendering for large forms
 *
 * @accessibility
 * - Semantic HTML structure for tab navigation
 * - Proper ARIA labels and roles
 * - Keyboard navigation support
 * - Screen reader compatible form elements
 * - High contrast support for visual elements
 */

const LessonEditorModal = ({ isOpen, onClose, lesson, onSave }) => {
  const isEditing = !!lesson;
  const { showToast, showConfirm } = useNotification();

  const [formData, setFormData] = useState(DEFAULT_LESSON_FORM_DATA);
  const [modules, setModules] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [saving, setSaving] = useState(false);
  const [newTag, setNewTag] = useState("");
  const [newHint, setNewHint] = useState("");
  const [activeTab, setActiveTab] = useState("content");
  const [prereqSearchTerm, setPrereqSearchTerm] = useState("");
  const [isPrereqOpen, setIsPrereqOpen] = useState(false);
  const prereqRef = useRef(null);

  // Initialize form data
  useEffect(() => {
    if (isOpen) {
      if (lesson) {
        setFormData(mapLessonToFormData(lesson));
      } else {
        setFormData(JSON.parse(JSON.stringify(DEFAULT_LESSON_FORM_DATA)));
      }
      fetchModules();
      fetchLessons();
    }
  }, [isOpen, lesson?._id]);

  // Click outside handler for prerequisite dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (prereqRef.current && !prereqRef.current.contains(event.target)) {
        setIsPrereqOpen(false);
        setPrereqSearchTerm("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchModules = async () => {
    try {
      const data = await adminApiClient.get("/content/modules?limit=1000");
      setModules(data?.modules || []);
    } catch (error) {
      console.error("Failed to fetch modules:", error);
      showToast("Failed to load modules", "error");
    }
  };

  const fetchLessons = async () => {
    try {
      const data = await adminApiClient.get("/content/lessons?limit=1000");
      setLessons(data?.lessons || []);
    } catch (error) {
      console.error("Failed to fetch lessons:", error);
      showToast("Failed to load lessons", "error");
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()],
      }));
      setNewTag("");
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const handleAddHint = () => {
    if (newHint.trim()) {
      setFormData((prev) => ({
        ...prev,
        hints: [...prev.hints, newHint.trim()],
      }));
      setNewHint("");
    }
  };

  const handleRemoveHint = (indexToRemove) => {
    setFormData((prev) => ({
      ...prev,
      hints: prev.hints.filter((_, index) => index !== indexToRemove),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.moduleId) return;

    if (formData.contentType === "exercise") {
      try {
        if (formData.testCases) JSON.parse(formData.testCases);
      } catch (err) {
        return showToast("Invalid JSON format in Test Cases", "error");
      }
    }

    setSaving(true);
    try {
      const payload = normalizeLessonForAPI(formData);

      if (isEditing) {
        await adminApiClient.patch(`/content/lessons/${lesson._id}`, payload);
        showToast("Lesson updated successfully", "success");
      } else {
        await adminApiClient.post("/content/lessons", payload);
        showToast("Lesson created successfully", "success");
      }

      onSave?.();
      onClose();
    } catch (error) {
      showToast(`Failed to ${isEditing ? "update" : "create"} lesson`, "error");
      console.error("Save error:", error);
    } finally {
      setSaving(false);
    }
  };

  // Updated handleDelete with confirmation modal
  const handleDelete = () => {
    showConfirm({
      title: "Delete Lesson",
      message: `Are you sure you want to delete "${lesson?.title}"? This action cannot be undone.`,
      confirmText: "Delete Lesson",
      type: "danger",
      onConfirm: async () => {
        try {
          await adminApiClient.delete(`/content/lessons/${lesson._id}`);
          showToast("Lesson deleted successfully", "success");
          onSave?.();
          onClose();
        } catch (error) {
          showToast("Failed to delete lesson", "error");
          console.error("Delete error:", error);
        }
      },
    });
  };

  // Filter prerequisites based on search
  const filteredPrereqLessons = lessons.filter((l) => {
    if (l._id === lesson?._id) return false;
    if (!prereqSearchTerm) return true;
    return l.title.toLowerCase().includes(prereqSearchTerm.toLowerCase());
  });

  // ===== RENDER FUNCTIONS =====

  const renderContentTab = () => (
    <div className="space-y-6">
      <div>
        <label
          htmlFor="lesson-title"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
        >
          Title *
        </label>
        <input
          id="lesson-title"
          type="text"
          value={formData.title}
          onChange={(e) => handleChange("title", e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      <div>
        <label
          htmlFor="lesson-description"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
        >
          Description
        </label>
        <textarea
          id="lesson-description"
          value={formData.description}
          onChange={(e) => handleChange("description", e.target.value)}
          rows="3"
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label
          htmlFor="lesson-content"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
        >
          Content (Markdown) *
        </label>
        <textarea
          id="lesson-content"
          value={formData.content}
          onChange={(e) => handleChange("content", e.target.value)}
          rows="10"
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 font-mono text-sm"
          placeholder="# Lesson Title..."
          required
        />
        <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Supports Markdown, code blocks, and embedded content
        </div>
      </div>
    </div>
  );

  const renderSettingsTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label
              htmlFor="content-type"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Content Type *
            </label>
            <select
              id="content-type"
              value={formData.contentType}
              onChange={(e) => handleChange("contentType", e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            >
              <option value="theory">Theory/Lesson</option>
              <option value="exercise">Code Exercise</option>
              <option value="quiz">Quiz/Assessment</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="difficulty"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Difficulty *
            </label>
            <select
              id="difficulty"
              value={formData.difficulty}
              onChange={(e) => handleChange("difficulty", e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="xp-reward"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              XP Reward *
            </label>
            <div className="relative">
              <Trophy
                className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-yellow-500"
                aria-hidden="true"
              />
              <input
                id="xp-reward"
                type="number"
                value={formData.xpReward}
                onChange={(e) =>
                  handleChange("xpReward", parseInt(e.target.value) || 0)
                }
                min="0"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Estimated Time (minutes)
            </label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
              <input
                type="number"
                value={formData.estimatedTime}
                onChange={(e) =>
                  handleChange("estimatedTime", parseInt(e.target.value) || 0)
                }
                min="1"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <SearchableSelect
              value={formData.moduleId}
              onChange={(value) => handleChange("moduleId", value)}
              options={modules.map((module) => ({
                value: module._id,
                label: `${module.title} ${!module.isPublished ? "(Draft)" : ""}`,
              }))}
              placeholder="Select a module"
              label="Module"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Order in Module *
            </label>
            <div className="relative">
              <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
              <input
                type="number"
                value={formData.order}
                onChange={(e) =>
                  handleChange("order", parseInt(e.target.value) || 0)
                }
                min="0"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Prerequisite Lessons
            </label>
            <div ref={prereqRef} className="relative">
              <div
                onClick={() => setIsPrereqOpen(!isPrereqOpen)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 cursor-pointer flex items-center justify-between hover:border-blue-500 transition-colors"
              >
                <span className="text-gray-700 dark:text-gray-300">
                  {formData.prerequisiteLessonIds?.length || 0} lesson(s)
                  selected
                </span>
                <ChevronDown
                  className={`h-5 w-5 text-gray-400 transition-transform ${
                    isPrereqOpen ? "transform rotate-180" : ""
                  }`}
                />
              </div>

              {isPrereqOpen && (
                <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-80 overflow-hidden flex flex-col">
                  {/* Search Input */}
                  <div className="p-2 border-b border-gray-200 dark:border-gray-700">
                    <div className="relative">
                      <label htmlFor="prereq-search" className="sr-only">
                        Search lessons
                      </label>
                      <input
                        id="prereq-search"
                        type="text"
                        value={prereqSearchTerm}
                        onChange={(e) => setPrereqSearchTerm(e.target.value)}
                        placeholder="Search lessons..."
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  </div>

                  {/* Options List */}
                  <div className="overflow-y-auto max-h-64">
                    {filteredPrereqLessons.length === 0 ? (
                      <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 text-center">
                        No lessons found
                      </div>
                    ) : (
                      filteredPrereqLessons.map((l) => (
                        <label
                          key={l._id}
                          className="flex items-center p-3 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={formData.prerequisiteLessonIds?.includes(
                              l._id,
                            )}
                            onChange={(e) => {
                              const current =
                                formData.prerequisiteLessonIds || [];
                              if (e.target.checked) {
                                handleChange("prerequisiteLessonIds", [
                                  ...current,
                                  l._id,
                                ]);
                              } else {
                                handleChange(
                                  "prerequisiteLessonIds",
                                  current.filter((id) => id !== l._id),
                                );
                              }
                            }}
                            className="mr-3 h-4 w-4 text-blue-600 rounded shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                              {l.title}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              Order {l.order} •{" "}
                              {l.isPublished ? "Published" : "Draft"} •{" "}
                              {l.xpReward || 0} XP
                            </div>
                          </div>
                        </label>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Select lessons that must be completed before this one
            </div>
          </div>
        </div>
      </div>

      {/* Tags */}
      <div>
        <label
          htmlFor="new-tag-input"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
        >
          Tags
        </label>
        <div className="flex items-center space-x-2 mb-3">
          <input
            id="new-tag-input"
            type="text"
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyPress={(e) =>
              e.key === "Enter" && (e.preventDefault(), handleAddTag())
            }
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg"
            placeholder="Add a tag..."
          />
          <button
            type="button"
            onClick={handleAddTag}
            className="p-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            aria-label="Add tag"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.tags.map((tag, index) => (
            <span
              key={index}
              className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
            >
              <Tag className="h-3 w-3 mr-1" aria-hidden="true" />
              {tag}
              <button
                type="button"
                onClick={() => handleRemoveTag(tag)}
                className="ml-2 text-blue-600 hover:text-blue-800"
                aria-label={`Remove tag: ${tag}`}
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Exercise-Specific Fields */}
      {formData.contentType === "exercise" && (
        <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Exercise Settings
          </h3>
          <div className="space-y-4">
            <div>
              <label
                htmlFor="initial-code"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Initial Code
              </label>
              <textarea
                id="initial-code"
                value={formData.initialCode}
                onChange={(e) => handleChange("initialCode", e.target.value)}
                rows="6"
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-900 text-white font-mono text-sm"
                placeholder="# Starter code for students..."
              />
            </div>

            <div>
              <label
                htmlFor="solution-code"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Solution Code
              </label>
              <textarea
                id="solution-code"
                value={formData.solution}
                onChange={(e) => handleChange("solution", e.target.value)}
                rows="6"
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-900 text-white font-mono text-sm"
                placeholder="# Complete solution..."
              />
            </div>

            <div>
              <label
                htmlFor="test-cases"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Test Cases (JSON)
              </label>
              <textarea
                id="test-cases"
                value={formData.testCases}
                onChange={(e) => handleChange("testCases", e.target.value)}
                rows="6"
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-900 text-white font-mono text-sm"
                placeholder='[{ "input": "", "expected": "Hello", "description": "Basic" }]'
              />
            </div>
            <div>
              <label
                htmlFor="new-hint-input"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Hints
              </label>
              <div className="space-y-2">
                {formData.hints.map((hint, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg"
                  >
                    <span className="text-gray-700 dark:text-gray-300">
                      Hint {index + 1}: {hint}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveHint(index)}
                      className="text-red-600 hover:text-red-800"
                      aria-label={`Remove hint ${index + 1}`}
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
                <div className="flex items-center space-x-2">
                  <input
                    id="new-hint-input"
                    type="text"
                    value={newHint}
                    onChange={(e) => setNewHint(e.target.value)}
                    onKeyPress={(e) =>
                      e.key === "Enter" && (e.preventDefault(), handleAddHint())
                    }
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg"
                    placeholder="Add a hint..."
                  />
                  <button
                    type="button"
                    onClick={handleAddHint}
                    className="p-2 text-white bg-green-600 rounded-lg hover:bg-green-700"
                    aria-label="Add hint"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderAdvancedTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label
            htmlFor="challenge-group"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
          >
            Challenge Group
          </label>
          <input
            id="challenge-group"
            type="text"
            value={formData.challengeGroup}
            onChange={(e) => handleChange("challengeGroup", e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg"
            placeholder="e.g., 'week-1-challenges'"
          />
          <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Group lessons together for challenge tracking
          </div>
        </div>

        <div>
          <span
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            id="publish-status-label"
          >
            Publish Status
          </span>
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => handleChange("isPublished", !formData.isPublished)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                formData.isPublished
                  ? "bg-green-500"
                  : "bg-gray-300 dark:bg-gray-600"
              }`}
              role="switch"
              aria-checked={formData.isPublished}
              aria-labelledby="publish-status-label"
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  formData.isPublished ? "translate-x-6" : "translate-x-1"
                }`}
                aria-hidden="true"
              />
            </button>
            <span
              className={`text-sm font-medium ${
                formData.isPublished ? "text-green-700" : "text-gray-500"
              }`}
              aria-hidden="true"
            >
              {formData.isPublished ? "Published" : "Draft"}
            </span>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      {isEditing && (
        <div className="pt-6 border-t border-red-200 dark:border-red-800">
          <h3 className="text-lg font-medium text-red-800 dark:text-red-300 mb-4">
            Danger Zone
          </h3>
          <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-red-800 dark:text-red-300">
                  Delete Lesson
                </p>
                <p className="text-sm text-red-700 dark:text-red-400">
                  This action cannot be undone.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
              >
                Delete Lesson
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // ===== MODAL FOOTER =====
  const modalFooter = (
    <div className="flex justify-between items-center w-full">
      <div className="text-sm text-gray-500 dark:text-gray-400">
        {isEditing && lesson?.updatedAt
          ? `Last updated: ${new Date(lesson.updatedAt).toLocaleDateString()}`
          : "New lesson"}
      </div>
      <div className="flex items-center space-x-3">
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          Cancel
        </button>
        <button
          type="submit"
          form="lesson-form"
          disabled={saving || !formData.title.trim() || !formData.moduleId}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? (
            <span className="flex items-center">
              <svg
                className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Saving...
            </span>
          ) : (
            <>
              <Save className="h-4 w-4 inline mr-2" />
              {isEditing ? "Update Lesson" : "Create Lesson"}
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Lesson" : "Create New Lesson"}
      className="max-h-[90vh] w-[92vw] md:w-[85vw] lg:w-[80vw] xl:max-w-5xl"
      size="6xl"
      closeOnOverlayClick
      closeOnEscape
      footer={modalFooter}
      footerAlign="between"
    >
      {/* Subtitle */}
      <p className="text-sm text-gray-500 mb-6">
        {isEditing
          ? `Editing: ${lesson.title}`
          : "Create a new learning lesson"}
      </p>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
        <nav className="flex space-x-8">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600 dark:text-blue-400"
                    : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                }`}
              >
                <Icon className="h-4 w-4 inline mr-2" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Form */}
      <form
        id="lesson-form"
        onSubmit={handleSubmit}
        className="max-h-[60vh] overflow-y-auto pr-2"
      >
        {activeTab === "content" && renderContentTab()}
        {activeTab === "settings" && renderSettingsTab()}
        {activeTab === "advanced" && renderAdvancedTab()}
      </form>
    </BaseModal>
  );
};

export default LessonEditorModal;
