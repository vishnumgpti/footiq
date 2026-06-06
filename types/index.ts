export interface Team {
  id: number;
  name: string;
  city: string;
  founded: number;
  color: string;
  emoji: string;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  player_count?: number;
}

export interface Player {
  id: number;
  name: string;
  position: 'FW' | 'MF' | 'DF' | 'GK';
  team_id: number;
  team_name?: string;
  goals: number;
  assists: number;
  matches: number;
  rating: number;
  yellow_cards: number;
  red_cards: number;
  shirt_number?: number;
  preferred_foot?: string;
}

export interface Match {
  id: number;
  home_team_id: number;
  away_team_id: number;
  home_team_name?: string;
  away_team_name?: string;
  home_score: number;
  away_score: number;
  played_at: string;
  venue: string;
  status: 'scheduled' | 'live' | 'completed';
  events?: MatchEvent[];
}

export interface MatchEvent {
  id: number;
  match_id: number;
  type: 'goal' | 'yellow' | 'red' | 'assist' | 'substitution';
  player_name: string;
  team_side: 'home' | 'away';
  minute: number;
}

export interface Tournament {
  id: number;
  name: string;
  format: string;
  max_teams: number;
  status: 'upcoming' | 'active' | 'completed';
  prize: string;
  start_date: string;
  end_date: string;
  description: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: 'admin' | 'manager' | 'player';
}
