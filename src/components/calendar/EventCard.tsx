"use client";

import { motion } from "framer-motion";
import { format } from "date-fns";
import Link from "next/link";
import type { Event } from "@/types";

interface EventCardProps {
  event: Event;
}

export function EventCard({ event }: EventCardProps) {
  const isRaceWeekend = event.type === "race_weekend";

  return (
    <Link href={`/events/${event.id}`}>
      <motion.div
        className="bg-surface rounded-xl p-6 shadow-sm border border-transparent hover:border-primary transition-all"
        whileHover={{ scale: 1.02, y: -4 }}
        transition={{ duration: 0.2 }}
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  isRaceWeekend
                    ? "bg-primary/10 text-primary"
                    : "bg-green-100 text-green-700"
                }`}
              >
                {isRaceWeekend ? "Race Weekend" : "Practice Day"}
              </span>
              {event.is_official && (
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
                  Official
                </span>
              )}
            </div>
            <h3 className="text-xl font-bold text-text mb-1">{event.title}</h3>
            {event.series_name && (
              <p className="text-sm text-text-secondary">{event.series_name}</p>
            )}
          </div>
          <div className="text-sm text-text-secondary text-right">
            <div className="font-medium text-text">
              {format(new Date(event.start_date), "MMM d")}
            </div>
            <div>{format(new Date(event.start_date), "yyyy")}</div>
          </div>
        </div>

        <div className="space-y-2">
          {event.track && (
            <div className="flex items-center text-sm text-text-secondary">
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              <span>
                {event.track.name}, {event.track.emirate}
              </span>
            </div>
          )}

          {event.classes.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {event.classes.map((cls) => (
                <span
                  key={cls}
                  className="px-2 py-1 bg-white rounded text-xs text-text-secondary"
                >
                  {cls}
                </span>
              ))}
            </div>
          )}

          {event.capacity && (
            <div className="flex items-center text-sm text-text-secondary">
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              <span>Capacity: {event.capacity}</span>
            </div>
          )}
        </div>
      </motion.div>
    </Link>
  );
}
