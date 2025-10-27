"use client";

import type { Registration, DriverProfile } from "@/types";

type RosterRegistration = Registration & {
  driver: DriverProfile;
};

interface RosterTableProps {
  registrations: RosterRegistration[];
  onUpdateStatus?: (registrationId: string, newStatus: "confirmed" | "cancelled") => void;
  isUpdating?: boolean;
}

export function RosterTable({
  registrations,
  onUpdateStatus,
  isUpdating = false,
}: RosterTableProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "cancelled":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatStatus = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  if (registrations.length === 0) {
    return (
      <div className="text-center py-12 bg-surface rounded-xl">
        <div className="text-6xl mb-4">🏁</div>
        <h3 className="text-xl font-bold text-text mb-2">No Registrations Yet</h3>
        <p className="text-text-secondary">
          Drivers will appear here once they register for this event.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-3 px-4 text-sm font-semibold text-text">
              #
            </th>
            <th className="text-left py-3 px-4 text-sm font-semibold text-text">
              Driver
            </th>
            <th className="text-left py-3 px-4 text-sm font-semibold text-text">
              Class
            </th>
            <th className="text-left py-3 px-4 text-sm font-semibold text-text">
              Number
            </th>
            <th className="text-left py-3 px-4 text-sm font-semibold text-text">
              Chassis
            </th>
            <th className="text-left py-3 px-4 text-sm font-semibold text-text">
              Engine
            </th>
            <th className="text-left py-3 px-4 text-sm font-semibold text-text">
              Status
            </th>
            {onUpdateStatus && (
              <th className="text-left py-3 px-4 text-sm font-semibold text-text">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {registrations.map((registration, index) => (
            <tr
              key={registration.registration_id}
              className="border-b border-gray-100 hover:bg-surface/50 transition-colors"
            >
              <td className="py-3 px-4 text-sm text-text-secondary">
                {index + 1}
              </td>
              <td className="py-3 px-4">
                <div className="font-medium text-text">
                  {registration.driver.name}
                </div>
              </td>
              <td className="py-3 px-4 text-sm text-text">
                {registration.class_selected}
              </td>
              <td className="py-3 px-4 text-sm text-text">
                #{registration.driver.racing_number}
              </td>
              <td className="py-3 px-4 text-sm text-text-secondary">
                {registration.driver.chassis_id || "-"}
              </td>
              <td className="py-3 px-4 text-sm text-text-secondary">
                {registration.driver.engine_id || "-"}
              </td>
              <td className="py-3 px-4">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                    registration.status
                  )}`}
                >
                  {formatStatus(registration.status)}
                </span>
              </td>
              {onUpdateStatus && (
                <td className="py-3 px-4">
                  {registration.status === "pending" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          onUpdateStatus(registration.registration_id, "confirmed")
                        }
                        disabled={isUpdating}
                        className="text-sm text-green-600 hover:text-green-700 font-medium transition-colors disabled:opacity-50"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() =>
                          onUpdateStatus(registration.registration_id, "cancelled")
                        }
                        disabled={isUpdating}
                        className="text-sm text-red-600 hover:text-red-700 font-medium transition-colors disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
