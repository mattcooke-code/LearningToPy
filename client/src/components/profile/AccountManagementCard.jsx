// components/profile/AccountManagementCard.jsx
import AccountManagement from "../settings/AccountManagement";
import { Settings, Shield } from "lucide-react";

/**
 * Account management card — toggles between a three-action menu and the
 * detailed AccountManagement sub-view.
 *
 * @param {Object} props
 * @param {null|"password"|"export"|"delete"} props.activeSection
 * @param {(section: null|"password"|"export"|"delete") => void} props.onSectionChange
 */
const AccountManagementCard = ({ activeSection, onSectionChange }) => (
  <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-md">
    <div className="mb-4 flex items-center space-x-2">
      <Shield className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
        Account Management
      </h3>
    </div>

    {activeSection ? (
      <AccountManagement
        section={activeSection}
        onBack={() => onSectionChange(null)}
      />
    ) : (
      <div className="space-y-3">
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
          Manage your account security and data
        </p>

        <button
          onClick={() => onSectionChange("password")}
          className="w-full flex items-center justify-between rounded-lg
                     bg-gray-50 dark:bg-gray-700/50 p-4
                     hover:bg-gray-100 dark:hover:bg-gray-700
                     transition-colors text-left"
        >
          <div className="flex items-center space-x-3">
            <span className="text-xl">🔒</span>
            <div>
              <p className="font-medium text-gray-800 dark:text-white">
                Change Password
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Update your account password
              </p>
            </div>
          </div>
          <Settings className="h-5 w-5 text-gray-400" />
        </button>

        <button
          onClick={() => onSectionChange("export")}
          className="w-full flex items-center justify-between rounded-lg
                     bg-gray-50 dark:bg-gray-700/50 p-4
                     hover:bg-gray-100 dark:hover:bg-gray-700
                     transition-colors text-left"
        >
          <div className="flex items-center space-x-3">
            <span className="text-xl">📦</span>
            <div>
              <p className="font-medium text-gray-800 dark:text-white">
                Export My Data
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Download all your data as JSON
              </p>
            </div>
          </div>
          <Settings className="h-5 w-5 text-gray-400" />
        </button>

        <button
          onClick={() => onSectionChange("delete")}
          className="w-full flex items-center justify-between rounded-lg
                     bg-red-50 dark:bg-red-900/20 p-4
                     hover:bg-red-100 dark:hover:bg-red-900/30
                     transition-colors text-left border border-red-200
                     dark:border-red-800"
        >
          <div className="flex items-center space-x-3">
            <span className="text-xl">⚠️</span>
            <div>
              <p className="font-medium text-red-700 dark:text-red-400">
                Delete Account
              </p>
              <p className="text-sm text-red-700 dark:text-red-300">
                Permanently remove your account and data
              </p>
            </div>
          </div>
          <Settings className="h-5 w-5 text-red-400" />
        </button>
      </div>
    )}
  </div>
);

export default AccountManagementCard;
