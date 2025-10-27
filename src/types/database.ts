export type UserRole = "driver" | "parent" | "team_owner";

export type EventType = "race_weekend" | "practice_day";

export type RegistrationStatus = "pending" | "confirmed" | "cancelled";

export type KartingClass =
  | "Mini"
  | "Junior"
  | "Senior"
  | "X30 Mini"
  | "X30 Junior"
  | "X30 Senior"
  | "DD2"
  | "Shifter";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  roles: UserRole[];
  linked_driver_ids: string[];
  team_ids: string[];
  created_at: string;
  updated_at: string;
}

export interface DriverProfile {
  driver_id: string;
  user_id?: string;
  name: string;
  class: KartingClass;
  racing_number: number;
  chassis_id?: string;
  engine_id?: string;
  team_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Team {
  team_id: string;
  name: string;
  logo_url?: string;
  owner_user_id: string;
  created_at: string;
  updated_at: string;
}

export interface Track {
  track_id: string;
  name: string;
  location: string;
  map_link?: string;
  created_at: string;
  updated_at: string;
}

export interface Event {
  event_id: string;
  event_type: EventType;
  name: string;
  series_name?: string;
  start_date: string;
  end_date: string;
  track_id: string;
  track?: Track;
  classes: KartingClass[];
  capacity: number;
  description?: string;
  created_by_team_id?: string;
  created_by_team?: Team;
  is_official?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Registration {
  registration_id: string;
  event_id: string;
  event?: Event;
  driver_id: string;
  driver?: DriverProfile;
  parent_id?: string;
  parent?: User;
  user_id?: string;
  team_id?: string;
  team?: Team;
  status: RegistrationStatus;
  class_selected: KartingClass;
  auto_filled: boolean;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface EventPack {
  id: string;
  event_id: string;
  event?: Event;
  driver_id: string;
  driver?: DriverProfile;
  arrival_time?: string;
  notes?: string;
  track_link?: string;
  fee_breakdown: {
    item: string;
    amount: number;
  }[];
  created_at: string;
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      users: {
        Row: User;
        Insert: Omit<User, "created_at" | "updated_at"> & { id?: string };
        Update: Partial<Omit<User, "created_at" | "updated_at">>;
      };
      driver_profiles: {
        Row: DriverProfile;
        Insert: Omit<DriverProfile, "created_at" | "updated_at">;
        Update: Partial<Omit<DriverProfile, "driver_id" | "created_at" | "updated_at">>;
      };
      teams: {
        Row: Team;
        Insert: Omit<Team, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Team, "id" | "created_at" | "updated_at">>;
      };
      tracks: {
        Row: Track;
        Insert: Omit<Track, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Track, "id" | "created_at" | "updated_at">>;
      };
      events: {
        Row: Event;
        Insert: Omit<Event, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Event, "id" | "created_at" | "updated_at">>;
      };
      registrations: {
        Row: Registration;
        Insert: Omit<Registration, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Registration, "id" | "created_at" | "updated_at">>;
      };
      event_packs: {
        Row: EventPack;
        Insert: Omit<EventPack, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<EventPack, "id" | "created_at" | "updated_at">>;
      };
    };
  };
}
