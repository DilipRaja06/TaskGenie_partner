
export enum AppView {
  HOME = 'HOME',
  FOOD = 'FOOD',
  GROCERY = 'GROCERY',
  RIDES = 'RIDES',
  CATERING = 'CATERING',
  PACKAGE = 'PACKAGE',
  AGENT_REQUEST = 'AGENT_REQUEST',
  FINDING_AGENT = 'FINDING_AGENT',
  NEGOTIATION = 'NEGOTIATION',
  ACTIVE_TASK = 'ACTIVE_TASK',
  HISTORY = 'HISTORY',
  AGENT_DASHBOARD = 'AGENT_DASHBOARD',
}

export enum AgentTier {
  BRONZE = 'Bronze',
  SILVER = 'Silver',
  GOLD = 'Gold',
  PLATINUM = 'Platinum',
}

export interface Agent {
  id: string;
  name: string;
  rating: number;
  tier: AgentTier;
  completedTasks: number;
  avatarUrl: string;
  skills?: string[];
}

export interface TaskEstimation {
  estimatedBaseFare: number;
  difficulty: 'Low' | 'Medium' | 'High';
  reasoning: string;
  estimatedDurationMinutes: number;
  suggestedSkill?: string;
}

export type TaskType = 'AGENT' | 'FOOD' | 'GROCERY' | 'RIDE' | 'CATERING' | 'PACKAGE';

export interface Task {
  id: string;
  type: TaskType;
  description: string;
  location: string;
  scheduledTime?: string; // ISO string
  estimation?: TaskEstimation;
  finalFare?: number;
  status: 'Draft' | 'Queued' | 'Negotiating' | 'Assigned' | 'InProgress' | 'Completed' | 'Cancelled';
  assignedAgent?: Agent;
  items?: { name: string; quantity: number; price: number }[];
  requiredSkill?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent' | 'system';
  text: string;
  amount?: number; // If it's an offer
  timestamp: number;
}
