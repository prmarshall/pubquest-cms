import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
});

// Quest Types
export interface ObjectiveDefinition {
  id?: number;
  quest_id?: number;
  order_index: number;
  description: string;
  type: string;
  target_value: string;
  target_count: number;
  reward_xp?: number;
  reward_gold?: number;
}

export interface QuestDefinition {
  id?: number;
  title: string;
  description: string;
  reward_xp: number;
  reward_gold: number;
  category?: string;
  is_repeatable: boolean;
  cooldown_hours?: number;
  giver_npc_id?: number;
  turn_in_npc_id?: number;
  prerequisites?: any;
  objectives: ObjectiveDefinition[];
  created_at?: string;
}

export interface QuestListItem {
  id: number;
  title: string;
  description: string;
  category: string;
  reward_xp: number;
  reward_gold: number;
  is_repeatable: boolean;
  giver_npc_id: number;
  giver_npc_name: string;
  objective_count: number;
  created_at: string;
}

// Venue Types
export interface Venue {
  id: number;
  name: string;
  category?: string;
  address?: string;
  lat?: number;
  lng?: number;
}

// NPC Types
export interface NPC {
  id?: number;
  name: string;
  description: string;
  avatar_url?: string;
  venue_id?: number;
  venue_name?: string;
  latitude?: number;
  longitude?: number;
  is_quest_giver: boolean;
  greeting_text: string;
  dialogue_tree?: any;
  quest_count?: number;
  quests?: any[];
  created_at?: string;
}

// Dialogue Types
export interface DialogueConditions {
  minLevel?: number;
  maxLevel?: number;
  completedQuests?: number[];
  activeQuests?: number[];
  notCompletedQuests?: number[];
  questState?: {
    questId: number;
    state: "AVAILABLE" | "ACTIVE" | "READY" | "COMPLETED";
  };
}

export interface DialogueAction {
  type:
    | "ACCEPT_QUEST"
    | "COMPLETE_QUEST"
    | "GIVE_ITEM"
    | "TAKE_ITEM"
    | "GIVE_GOLD"
    | "TAKE_GOLD"
    | "TRIGGER_EVENT"
    | "END_CONVERSATION";
  questId?: number;
  itemId?: number;
  amount?: number;
  eventId?: string;
}

export interface DialogueNode {
  id?: number;
  npc_id: number;
  text: string;
  return_text?: string;
  conditional_texts?: Array<{
    text: string;
    return_text?: string;
    conditions: any;
  }>;
  speaker: "NPC" | "PLAYER";
  parent_node_id?: number;
  next_node_id?: number;
  is_root: boolean;
  conditions?: DialogueConditions;
  actions?: DialogueAction[];
  button_text?: string;
  created_at?: string;
  depth?: number;
  path?: number[];
}

// Quest API
export const questsApi = {
  getAll: () => api.get<QuestListItem[]>("/cms/quests"),
  getById: (id: number) => api.get<QuestDefinition>(`/cms/quests/${id}`),
  create: (data: QuestDefinition) =>
    api.post<QuestDefinition>("/cms/quests", data),
  update: (id: number, data: QuestDefinition) =>
    api.put<QuestDefinition>(`/cms/quests/${id}`, data),
  delete: (id: number) => api.delete(`/cms/quests/${id}`),
  getStats: () => api.get("/cms/quests/stats"),
};

// NPC API
export const npcsApi = {
  getAll: () => api.get<NPC[]>("/cms/npcs"),
  getById: (id: number) => api.get<NPC>(`/cms/npcs/${id}`),
  create: (data: NPC) => api.post<NPC>("/cms/npcs", data),
  update: (id: number, data: NPC) => api.put<NPC>(`/cms/npcs/${id}`, data),
  delete: (id: number) => api.delete(`/cms/npcs/${id}`),
  assignQuest: (npcId: number, questData: any) =>
    api.post(`/cms/npcs/${npcId}/quests`, questData),
  removeQuest: (npcId: number, questId: number) =>
    api.delete(`/cms/npcs/${npcId}/quests/${questId}`),
};

// Venue API
export const venuesApi = {
  getAll: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get("/venues", { params }),
};

// Dialogue API
export const dialogueApi = {
  getAll: (npcId: number) =>
    api.get<{ data: DialogueNode[]; meta: any }>(`/cms/npcs/${npcId}/dialogue`),
  getById: (nodeId: number) =>
    api.get<{ data: DialogueNode }>(`/cms/dialogue/${nodeId}`),
  create: (npcId: number, data: Partial<DialogueNode>) =>
    api.post<{ data: DialogueNode }>(`/cms/npcs/${npcId}/dialogue`, data),
  update: (nodeId: number, data: Partial<DialogueNode>) =>
    api.put<{ data: DialogueNode }>(`/cms/dialogue/${nodeId}`, data),
  delete: (nodeId: number) => api.delete(`/cms/dialogue/${nodeId}`),
};

export default api;
