export type Availability =
  | 'matin'
  | 'apres-midi'
  | 'soir'
  | 'week-end'
  | 'flexible';

export interface Profile {
  city: string;
  availability: Availability;
  offers: string[];
  needs: string[];
}

export interface User {
  id: number;
  name: string;
  email: string;
  profile: Profile | null;
}

export interface Skill {
  id: number;
  slug: string;
  label: string;
  usageCount: number;
}

export interface Participant {
  id: number;
  name: string;
}

export interface Message {
  id: number;
  content: string;
  sender: Participant;
  createdAt: string;
}

export interface Conversation {
  id: number;
  participants: Participant[];
  messages: Message[];
  updatedAt: string;
}

export interface Match {
  matchId: number;
  pseudo: string;
  givesSkills: string[];
  wantsSkills: string[];
  city: string;
  availability: string;
  compatibility: number;
}

export interface ProfileFormData {
  city: string;
  availability: Availability;
  offers: string[];
  needs: string[];
}

export interface MatchFilters {
  city: string;
  availability: string;
}

export interface AvailabilityOption {
  value: string;
  label: string;
}
