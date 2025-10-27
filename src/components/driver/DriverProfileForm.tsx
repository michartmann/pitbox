"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { driverProfileSchema, type DriverProfileFormData } from "@/lib/validations/driver";
import type { DriverProfile, Team } from "@/types";

interface DriverProfileFormProps {
  initialData?: DriverProfile;
  teams?: Team[];
  onSubmit: (data: DriverProfileFormData) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

const KARTING_CLASSES = [
  { value: "Mini", label: "Mini" },
  { value: "Junior", label: "Junior" },
  { value: "Senior", label: "Senior" },
  { value: "X30 Mini", label: "X30 Mini" },
  { value: "X30 Junior", label: "X30 Junior" },
  { value: "X30 Senior", label: "X30 Senior" },
  { value: "DD2", label: "DD2" },
  { value: "Shifter", label: "Shifter" },
];

export function DriverProfileForm({
  initialData,
  teams = [],
  onSubmit,
  onCancel,
  isLoading = false,
}: DriverProfileFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DriverProfileFormData>({
    resolver: zodResolver(driverProfileSchema),
    defaultValues: initialData
      ? {
          name: initialData.name,
          class: initialData.class,
          racing_number: initialData.racing_number,
          chassis_id: initialData.chassis_id || "",
          engine_id: initialData.engine_id || "",
          team_id: initialData.team_id || "",
        }
      : undefined,
  });

  const teamOptions = teams.map((team) => ({
    value: team.id,
    label: team.name,
  }));

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-4">
        <Input
          {...register("name")}
          label="Driver Name"
          placeholder="e.g., Max Verstappen"
          error={errors.name?.message}
          disabled={isLoading}
        />

        <Select
          {...register("class")}
          label="Karting Class"
          options={KARTING_CLASSES}
          error={errors.class?.message}
          disabled={isLoading}
        />

        <Input
          {...register("racing_number", { valueAsNumber: true })}
          type="number"
          label="Racing Number"
          placeholder="e.g., 33"
          error={errors.racing_number?.message}
          disabled={isLoading}
        />

        <Input
          {...register("chassis_id")}
          label="Chassis ID (Optional)"
          placeholder="e.g., CRG-2024-001"
          error={errors.chassis_id?.message}
          disabled={isLoading}
        />

        <Input
          {...register("engine_id")}
          label="Engine ID (Optional)"
          placeholder="e.g., IAME-X30-2024"
          error={errors.engine_id?.message}
          disabled={isLoading}
        />

        {teams.length > 0 && (
          <Select
            {...register("team_id")}
            label="Team (Optional)"
            options={teamOptions}
            error={errors.team_id?.message}
            disabled={isLoading}
          />
        )}
      </div>

      <div className="flex gap-4 pt-4">
        <Button type="submit" isLoading={isLoading} className="flex-1">
          {initialData ? "Update Profile" : "Create Profile"}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1"
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
