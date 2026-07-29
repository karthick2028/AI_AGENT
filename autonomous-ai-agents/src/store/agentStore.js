import { create } from 'zustand'

const mockAgents = [
  { id: 1, name: 'ResearchBot', status: 'active', tasks: 12, type: 'Research' },
  { id: 2, name: 'CodeAssist', status: 'idle', tasks: 8, type: 'Development' },
  { id: 3, name: 'DataAnalyzer', status: 'active', tasks: 5, type: 'Analytics' },
  { id: 4, name: 'ContentWriter', status: 'paused', tasks: 3, type: 'Content' },
]

export const useAgentStore = create((set) => ({
  agents: mockAgents,
  selectedAgent: null,
  setSelectedAgent: (agent) => set({ selectedAgent: agent }),
  addAgent: (agent) => set((s) => ({ agents: [...s.agents, { ...agent, id: Date.now() }] })),
  updateAgent: (id, data) =>
    set((s) => ({ agents: s.agents.map((a) => (a.id === id ? { ...a, ...data } : a)) })),
  removeAgent: (id) => set((s) => ({ agents: s.agents.filter((a) => a.id !== id) })),
}))
