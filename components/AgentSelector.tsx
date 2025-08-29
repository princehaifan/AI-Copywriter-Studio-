import React from 'react';
import type { Agent } from '../constants';
import { AgentType } from '../types';

interface AgentSelectorProps {
  agents: Agent[];
  selectedAgent: AgentType;
  onSelectAgent: (agentType: AgentType) => void;
}

export const AgentSelector: React.FC<AgentSelectorProps> = ({ agents, selectedAgent, onSelectAgent }) => {
  return (
    <div className="p-4 border-b border-gray-700 bg-gray-800/50">
      <div className="flex items-center justify-center space-x-2 md:space-x-4 flex-wrap gap-2">
        {agents.map((agent) => (
          <button
            key={agent.type}
            onClick={() => onSelectAgent(agent.type)}
            className={`px-3 py-2 md:px-4 md:py-2 text-sm md:text-base font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 flex items-center space-x-2
              ${selectedAgent === agent.type
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
          >
            <agent.icon className="w-5 h-5 flex-shrink-0" />
            <span>{agent.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};