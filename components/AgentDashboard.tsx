
import React, { useState } from 'react';
import { Agent, Task } from '../types';
import { Briefcase, MapPin, Clock, IndianRupee, Zap, Filter, ArrowLeft, CheckCircle } from 'lucide-react';

interface AgentDashboardProps {
  agent: Agent;
  tasks: Task[];
  onAcceptTask: (task: Task) => void;
  onSwitchMode: () => void;
}

const AgentDashboard: React.FC<AgentDashboardProps> = ({ agent, tasks, onAcceptTask, onSwitchMode }) => {
  const [activeTab, setActiveTab] = useState<'find' | 'active'>('find');
  const [filterSkill, setFilterSkill] = useState<string>('All');

  // Filter tasks that are available (Queued) and not assigned
  const availableTasks = tasks.filter(t => t.status === 'Queued');
  
  // Get all unique skills from tasks to populate filter options
  // Priority: All -> Agent Skills -> Other Task Skills
  const agentSkills = agent.skills || [];
  const taskSkills = Array.from(new Set(availableTasks.map(t => t.requiredSkill || 'General')));
  const otherSkills = taskSkills.filter(s => !agentSkills.includes(s));
  const filterOptions = ['All', ...agentSkills, ...otherSkills];
  
  // Categorize for 'All' view
  const skillMatches = availableTasks.filter(t => 
    t.requiredSkill && agent.skills?.includes(t.requiredSkill)
  );
  
  const otherTasks = availableTasks.filter(t => 
    !t.requiredSkill || !agent.skills?.includes(t.requiredSkill)
  );

  const myActiveTasks = tasks.filter(t => t.assignedAgent?.id === agent.id && (t.status === 'InProgress' || t.status === 'Assigned'));

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-slate-900 text-white p-4 pb-8 rounded-b-3xl shadow-lg relative z-10">
        <div className="flex justify-between items-start mb-4">
           <div className="flex items-center gap-3">
             <img src={agent.avatarUrl} className="w-12 h-12 rounded-full border-2 border-green-400" alt="Agent" />
             <div>
                <h2 className="font-bold text-lg">{agent.name}</h2>
                <div className="flex items-center gap-2 text-xs text-slate-300">
                    <span className="bg-slate-700 px-2 py-0.5 rounded">{agent.tier} Partner</span>
                    <span>•</span>
                    <span>{agent.rating} ★</span>
                </div>
             </div>
           </div>
           <button 
             onClick={onSwitchMode}
             className="text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full transition-colors backdrop-blur-md"
           >
             Switch to Customer
           </button>
        </div>
        
        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 mt-2">
            <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
                <p className="text-xs text-slate-400 uppercase">Today's Earnings</p>
                <p className="text-xl font-bold">₹1,250</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
                <p className="text-xs text-slate-400 uppercase">Completed</p>
                <p className="text-xl font-bold">4</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
                <p className="text-xs text-slate-400 uppercase">Online Hours</p>
                <p className="text-xl font-bold">5.2</p>
            </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex px-4 mt-4 mb-2">
          <button 
            onClick={() => setActiveTab('find')}
            className={`flex-1 py-3 text-center font-bold text-sm rounded-xl mr-2 transition-all ${activeTab === 'find' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-gray-500 border border-gray-100'}`}
          >
            Find Work ({availableTasks.length})
          </button>
          <button 
             onClick={() => setActiveTab('active')}
             className={`flex-1 py-3 text-center font-bold text-sm rounded-xl transition-all ${activeTab === 'active' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-gray-500 border border-gray-100'}`}
          >
            My Tasks ({myActiveTasks.length})
          </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-24">
         {activeTab === 'find' && (
             <>
                {/* Filter Bar */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-2 px-2 no-scrollbar">
                    <Filter size={16} className="text-gray-400 shrink-0" />
                    {filterOptions.map(skill => (
                        <button
                            key={skill}
                            onClick={() => setFilterSkill(skill)}
                            className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors border ${
                                filterSkill === skill 
                                ? 'bg-slate-800 text-white border-slate-800' 
                                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                            }`}
                        >
                            {skill}
                        </button>
                    ))}
                </div>

                {filterSkill === 'All' ? (
                    <>
                        {/* Recommended Section */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                    <Zap className="text-yellow-500 fill-current" size={18} />
                                    Recommended for you
                                </h3>
                                <span className="text-xs font-medium bg-indigo-100 text-indigo-700 px-2 py-1 rounded">
                                     Skill: {agent.skills?.join(', ')}
                                </span>
                            </div>
                            
                            {skillMatches.length === 0 ? (
                                <div className="bg-white p-6 rounded-xl border border-dashed border-gray-300 text-center">
                                    <p className="text-gray-500 text-sm">No tasks matching your specific skills right now.</p>
                                </div>
                            ) : (
                                skillMatches.map(task => (
                                    <TaskCard key={task.id} task={task} onAccept={onAcceptTask} isRecommended={true} />
                                ))
                            )}
                        </div>

                        {/* Other Tasks Section */}
                        <div className="space-y-3">
                            <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                <Briefcase className="text-gray-500" size={18} />
                                Other Opportunities
                            </h3>
                            
                            {otherTasks.length === 0 ? (
                                <div className="bg-white p-6 rounded-xl border border-dashed border-gray-300 text-center">
                                    <p className="text-gray-500 text-sm">No other tasks available nearby.</p>
                                </div>
                            ) : (
                                otherTasks.map(task => (
                                    <TaskCard key={task.id} task={task} onAccept={onAcceptTask} />
                                ))
                            )}
                        </div>
                    </>
                ) : (
                    // Filtered View
                    <div className="space-y-3">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                            <Filter className="text-indigo-600" size={18} />
                            {filterSkill} Tasks
                        </h3>
                        
                        {availableTasks.filter(t => (t.requiredSkill || 'General') === filterSkill).length === 0 ? (
                             <div className="bg-white p-8 rounded-xl border border-dashed border-gray-300 text-center">
                                <p className="text-gray-500 font-medium">No tasks found for "{filterSkill}"</p>
                                <button onClick={() => setFilterSkill('All')} className="text-indigo-600 text-sm font-bold mt-2">Clear Filter</button>
                            </div>
                        ) : (
                            availableTasks
                                .filter(t => (t.requiredSkill || 'General') === filterSkill)
                                .map(task => (
                                    <TaskCard 
                                        key={task.id} 
                                        task={task} 
                                        onAccept={onAcceptTask} 
                                        isRecommended={agent.skills?.includes(task.requiredSkill || '')} 
                                    />
                                ))
                        )}
                    </div>
                )}
             </>
         )}

         {activeTab === 'active' && (
             <div className="space-y-3">
                 {myActiveTasks.length === 0 ? (
                     <div className="text-center py-10">
                         <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                             <Briefcase className="text-gray-400" size={32} />
                         </div>
                         <h3 className="text-gray-600 font-bold">No Active Tasks</h3>
                         <p className="text-gray-400 text-sm">Accept a task from the 'Find Work' tab to get started.</p>
                     </div>
                 ) : (
                     myActiveTasks.map(task => (
                         <div key={task.id} className="bg-white p-5 rounded-xl shadow-md border-l-4 border-green-500">
                             <div className="flex justify-between items-start mb-2">
                                 <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded font-bold uppercase">{task.status}</span>
                                 <span className="font-bold text-lg">₹{task.finalFare}</span>
                             </div>
                             <h4 className="font-bold text-gray-800 mb-1">{task.description}</h4>
                             <p className="text-sm text-gray-500 flex items-center gap-1 mb-4">
                                <MapPin size={14} /> {task.location}
                             </p>
                             <div className="flex gap-2">
                                <button className="flex-1 bg-green-600 text-white py-2 rounded-lg font-bold text-sm">Mark Complete</button>
                                <button className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-bold text-sm">Call User</button>
                             </div>
                         </div>
                     ))
                 )}
             </div>
         )}
      </div>
    </div>
  );
};

interface TaskCardProps {
    task: Task;
    onAccept: (t: Task) => void;
    isRecommended?: boolean;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onAccept, isRecommended = false }) => (
    <div className={`bg-white p-4 rounded-xl shadow-sm border ${isRecommended ? 'border-indigo-200 ring-1 ring-indigo-50 bg-indigo-50/30' : 'border-gray-100'}`}>
        <div className="flex justify-between items-start mb-3">
            <div>
                <span className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded ${isRecommended ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
                    {task.requiredSkill || 'General'}
                </span>
                <h4 className="font-bold text-gray-800 mt-1 line-clamp-2">{task.description}</h4>
            </div>
            <div className="text-right">
                <span className="block font-bold text-lg text-gray-900">₹{task.estimation?.estimatedBaseFare || task.finalFare || 100}</span>
                <span className="text-xs text-gray-500">Est.</span>
            </div>
        </div>
        
        <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
            <span className="flex items-center gap-1"><MapPin size={12} /> {task.location}</span>
            <span className="flex items-center gap-1"><Clock size={12} /> {task.estimation?.estimatedDurationMinutes || 60} mins</span>
        </div>

        <button 
            onClick={() => onAccept(task)}
            className={`w-full py-2.5 rounded-lg font-bold text-sm transition-colors ${isRecommended ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-black text-white hover:bg-gray-800'}`}
        >
            Accept Task
        </button>
    </div>
);

export default AgentDashboard;
