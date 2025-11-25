import React from 'react';
import { Agent, AgentTier } from '../types';
import { Star, ShieldCheck, Trophy, Clock } from 'lucide-react';

interface AgentCardProps {
  agent: Agent;
  taskStatus?: string;
  countdown?: string;
}

const AgentCard: React.FC<AgentCardProps> = ({ agent, taskStatus, countdown }) => {
  const getTierColor = (tier: AgentTier) => {
    switch (tier) {
      case AgentTier.PLATINUM: return 'bg-slate-800 text-slate-100 border-purple-400';
      case AgentTier.GOLD: return 'bg-yellow-100 text-yellow-800 border-yellow-400';
      case AgentTier.SILVER: return 'bg-gray-100 text-gray-800 border-gray-400';
      default: return 'bg-orange-50 text-orange-800 border-orange-200';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="p-4 flex items-center space-x-4">
        <div className="relative">
          <img 
            src={agent.avatarUrl} 
            alt={agent.name} 
            className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm"
          />
          <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow">
            <ShieldCheck className="w-5 h-5 text-green-500 fill-current" />
          </div>
        </div>
        
        <div className="flex-1">
          <div className="flex justify-between items-start">
            <h3 className="font-bold text-gray-900 text-lg">{agent.name}</h3>
            <span className={`text-xs px-2 py-0.5 rounded-full border ${getTierColor(agent.tier)} font-semibold flex items-center gap-1`}>
              {agent.tier === AgentTier.PLATINUM && <Trophy size={10} />}
              {agent.tier}
            </span>
          </div>
          
          <div className="flex items-center text-sm text-gray-500 mt-1">
            <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
            <span className="font-medium text-gray-900">{agent.rating}</span>
            <span className="mx-1">•</span>
            <span>{agent.completedTasks} tasks done</span>
          </div>
        </div>
      </div>

      {taskStatus && (
        <div className="bg-gray-50 px-4 py-3 border-t border-gray-100 flex justify-between items-center">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Status</p>
            <p className="text-sm font-medium text-indigo-600">{taskStatus}</p>
          </div>
          {countdown && (
            <div className="text-right">
              <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold flex items-center justify-end gap-1">
                <Clock size={12} /> Time Left
              </p>
              <p className="text-lg font-mono font-bold text-red-500">{countdown}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AgentCard;