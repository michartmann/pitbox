"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { eventCreationSchema, type EventCreationFormData } from "@/lib/validations/event";
import type { Track } from "@/types";
import { useState } from "react";

interface EventCreationFormProps {
  tracks: Track[];
  onSubmit: (data: EventCreationFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  mode?: "create" | "edit";
  initialValues?: Partial<EventCreationFormData>;
}

const KARTING_CLASSES = [
  "Mini",
  "Junior",
  "Senior",
  "X30 Mini",
  "X30 Junior",
  "X30 Senior",
  "DD2",
  "Shifter",
];

export function EventCreationForm({
  tracks,
  onSubmit,
  onCancel,
  isLoading = false,
  mode = "create",
  initialValues,
}: EventCreationFormProps) {
  const [selectedClasses, setSelectedClasses] = useState<string[]>(
    initialValues?.classes || []
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<EventCreationFormData>({
    resolver: zodResolver(eventCreationSchema),
    defaultValues: initialValues || {
      event_type: "practice_day",
      capacity: 30,
      classes: [],
    },
  });

  const eventType = watch("event_type");

  const handleClassToggle = (className: string) => {
    const newClasses = selectedClasses.includes(className)
      ? selectedClasses.filter((c) => c !== className)
      : [...selectedClasses, className];

    setSelectedClasses(newClasses);
    setValue("classes", newClasses as any);
  };

  const onFormSubmit = (data: EventCreationFormData) => {
    onSubmit({
      ...data,
      classes: selectedClasses as any,
    });
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      {/* Event Type */}
      <div>
        <label className="block text-sm font-medium text-text mb-2">
          Event Type *
        </label>
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setValue("event_type", "practice_day")}
            className={`p-4 rounded-xl border-2 transition-all ${
              eventType === "practice_day"
                ? "border-primary bg-primary/5"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <div className="text-2xl mb-2">🏁</div>
            <div className="font-medium text-text">Practice Day</div>
            <div className="text-xs text-text-secondary mt-1">
              Open practice session
            </div>
          </button>
          <button
            type="button"
            onClick={() => setValue("event_type", "race_weekend")}
            className={`p-4 rounded-xl border-2 transition-all ${
              eventType === "race_weekend"
                ? "border-primary bg-primary/5"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <div className="text-2xl mb-2">🏆</div>
            <div className="font-medium text-text">Race Weekend</div>
            <div className="text-xs text-text-secondary mt-1">
              Official race event
            </div>
          </button>
        </div>
        {errors.event_type && (
          <p className="mt-1 text-sm text-red-600">{errors.event_type.message}</p>
        )}
      </div>

      {/* Event Name */}
      <Input
        label="Event Name *"
        {...register("name")}
        placeholder="e.g., Dubai Kartdrome Practice Session"
        error={errors.name?.message}
        disabled={isLoading}
      />

      {/* Series Name (optional for race weekends) */}
      {eventType === "race_weekend" && (
        <Input
          label="Series Name (Optional)"
          {...register("series_name")}
          placeholder="e.g., IAME UAE Championship"
          error={errors.series_name?.message}
          disabled={isLoading}
        />
      )}

      {/* Track Selection */}
      <Select
        label="Track *"
        {...register("track_id")}
        options={tracks.map((track) => ({
          value: track.track_id,
          label: `${track.name} - ${track.location}`,
        }))}
        error={errors.track_id?.message}
        disabled={isLoading}
      />

      {/* Date Range */}
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Start Date *"
          type="datetime-local"
          {...register("start_date")}
          error={errors.start_date?.message}
          disabled={isLoading}
        />
        <Input
          label="End Date *"
          type="datetime-local"
          {...register("end_date")}
          error={errors.end_date?.message}
          disabled={isLoading}
        />
      </div>

      {/* Classes */}
      <div>
        <label className="block text-sm font-medium text-text mb-2">
          Classes * (Select all that apply)
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {KARTING_CLASSES.map((className) => (
            <button
              key={className}
              type="button"
              onClick={() => handleClassToggle(className)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedClasses.includes(className)
                  ? "bg-primary text-white"
                  : "bg-gray-100 text-text-secondary hover:bg-gray-200"
              }`}
              disabled={isLoading}
            >
              {className}
            </button>
          ))}
        </div>
        {errors.classes && (
          <p className="mt-1 text-sm text-red-600">{errors.classes.message}</p>
        )}
      </div>

      {/* Capacity */}
      <Input
        label="Capacity *"
        type="number"
        {...register("capacity", { valueAsNumber: true })}
        placeholder="30"
        error={errors.capacity?.message}
        disabled={isLoading}
      />

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-text mb-2">
          Description (Optional)
        </label>
        <textarea
          {...register("description")}
          rows={4}
          placeholder="Add event details, requirements, or special instructions..."
          className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-text focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all disabled:bg-gray-50 disabled:cursor-not-allowed resize-none"
          disabled={isLoading}
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 pt-4 border-t border-gray-200">
        <Button
          type="submit"
          variant="primary"
          disabled={isLoading}
          className="flex-1"
        >
          {isLoading
            ? (mode === "edit" ? "Saving Changes..." : "Creating Event...")
            : (mode === "edit" ? "Save Changes" : "Create Event")}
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
