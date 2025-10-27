"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { EventRegistrationFormData } from "@/lib/validations/registration";
import { eventRegistrationSchema } from "@/lib/validations/registration";
import type { DriverProfile } from "@/types";

interface EventRegistrationFormProps {
  eventId: string;
  drivers: DriverProfile[];
  onSubmit: (data: EventRegistrationFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function EventRegistrationForm({
  eventId,
  drivers,
  onSubmit,
  onCancel,
  isLoading = false,
}: EventRegistrationFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<EventRegistrationFormData>({
    resolver: zodResolver(eventRegistrationSchema),
    defaultValues: {
      event_id: eventId,
      driver_id: drivers.length === 1 ? drivers[0].driver_id : undefined,
    },
  });

  const selectedDriverId = watch("driver_id");
  const selectedDriver = drivers.find((d) => d.driver_id === selectedDriverId);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Driver Selection */}
      <div>
        <label className="block text-sm font-medium text-text mb-2">
          Select Driver *
        </label>
        <select
          {...register("driver_id")}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-text focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all disabled:bg-gray-50 disabled:cursor-not-allowed"
          disabled={isLoading || drivers.length === 1}
        >
          {drivers.length === 0 && (
            <option value="">No drivers available</option>
          )}
          {drivers.length === 1 ? (
            <option value={drivers[0].driver_id}>{drivers[0].name}</option>
          ) : (
            <>
              <option value="">Choose a driver...</option>
              {drivers.map((driver) => (
                <option key={driver.driver_id} value={driver.driver_id}>
                  {driver.name} - #{driver.racing_number} ({driver.class})
                </option>
              ))}
            </>
          )}
        </select>
        {errors.driver_id && (
          <p className="mt-1 text-sm text-red-600">{errors.driver_id.message}</p>
        )}
      </div>

      {/* Driver Info Preview */}
      {selectedDriver && (
        <Card className="bg-primary/5 border border-primary/20">
          <h3 className="font-semibold text-text mb-3">Driver Information</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-text-secondary">Name:</span>
              <p className="font-medium text-text">{selectedDriver.name}</p>
            </div>
            <div>
              <span className="text-text-secondary">Racing Number:</span>
              <p className="font-medium text-text">#{selectedDriver.racing_number}</p>
            </div>
            <div>
              <span className="text-text-secondary">Class:</span>
              <p className="font-medium text-text">{selectedDriver.class}</p>
            </div>
            {selectedDriver.chassis_id && (
              <div>
                <span className="text-text-secondary">Chassis:</span>
                <p className="font-medium text-text">{selectedDriver.chassis_id}</p>
              </div>
            )}
            {selectedDriver.engine_id && (
              <div>
                <span className="text-text-secondary">Engine:</span>
                <p className="font-medium text-text">{selectedDriver.engine_id}</p>
              </div>
            )}
            {selectedDriver.team_id && (
              <div>
                <span className="text-text-secondary">Team:</span>
                <p className="font-medium text-text">Team #{selectedDriver.team_id.slice(0, 8)}</p>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-text mb-2">
          Notes (Optional)
        </label>
        <textarea
          {...register("notes")}
          rows={4}
          placeholder="Any special requests or information..."
          className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-text focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all disabled:bg-gray-50 disabled:cursor-not-allowed resize-none"
          disabled={isLoading}
        />
        {errors.notes && (
          <p className="mt-1 text-sm text-red-600">{errors.notes.message}</p>
        )}
        <p className="mt-1 text-xs text-text-secondary">
          Maximum 500 characters
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 pt-4">
        <Button
          type="submit"
          variant="primary"
          disabled={isLoading || !selectedDriverId}
          className="flex-1"
        >
          {isLoading ? "Registering..." : "Complete Registration"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isLoading}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
