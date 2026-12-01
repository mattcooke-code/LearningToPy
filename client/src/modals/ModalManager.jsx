// ModalManager.jsx
import BadgeModal from "./BadgeModal";
import BadgeAwardModal from "./BadgeAwardModal";
import FlaggedLessonPreviewModal from "./FlaggedLessonPreviewModal";
import FlagResolutionModal from "./FlagResolutionModal";
import HallOfFameModal from "./HallOfFameModal";
import LeaderboardModal from "./LeaderboardModal";
import LessonEditorModal from "./LessonEditorModal";
import LessonPreviewModal from "./LessonPreviewModal";
import ModuleEditorModal from "./ModuleEditorModal";
import ProgressOverrideModal from "./ProgressOverrideModal";
import ReportModal from "./ReportModal";
import UserDetailModal from "./UserDetailModal";
import XPAdjustmentModal from "./XPAdjustmentModal";
import useModalStore from "../store/useModalStore";

/**
 * @fileoverview Central modal dispatcher. Renders the modal matching the
 * current `type` from the global modal store, passing through `data` as props
 * along with `isOpen` and `onClose`.
 *
 * To add a modal: import it above and add it to MODAL_REGISTRY. Unknown types
 * are logged and render nothing.
 */

const MODAL_REGISTRY = {
  BadgeModal,
  BadgeAwardModal,
  FlaggedLessonPreviewModal,
  FlagResolutionModal,
  HallOfFameModal,
  LeaderboardModal,
  LessonEditorModal,
  LessonPreviewModal,
  ModuleEditorModal,
  ProgressOverrideModal,
  ReportModal,
  UserDetailModal,
  XPAdjustmentModal,
};

const ModalManager = () => {
  const { type, data, isOpen, closeModal } = useModalStore();

  if (!isOpen || !type) return null;

  const ModalComponent = MODAL_REGISTRY[type];

  if (!ModalComponent) {
    console.error(`Modal type "${type}" not found in MODAL_REGISTRY.`);
    return null;
  }

  return <ModalComponent isOpen={isOpen} onClose={closeModal} {...data} />;
};

export default ModalManager;
