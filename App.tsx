
import React, { useState, useEffect } from 'react';
import { 
  ShoppingBasket, 
  Utensils, 
  Car, 
  UserCheck, 
  MapPin, 
  Calendar, 
  ArrowLeft,
  Search,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Home as HomeIcon,
  LayoutGrid,
  Package,
  ChefHat,
  Briefcase,
  Sun,
  Moon,
  CalendarDays,
  Wrench,
  Sparkles,
  Droplets,
  Box
} from 'lucide-react';
import { AppView, Task, Agent, AgentTier, TaskType } from './types';
import { estimateTaskFare } from './services/geminiService';
import NegotiationPanel from './components/NegotiationPanel';
import AgentCard from './components/AgentCard';
import { FoodView, GroceryView, RideView, CateringView, PackageView } from './components/ServiceModules';
import AgentSearching from './components/AgentSearching';
import AgentDashboard from './components/AgentDashboard';

const generateRandomAgent = (role: string = 'Agent'): Agent => {
  const names = ['Rahul Verma', 'Priya Singh', 'Amit Kumar', 'Sneha Reddy', 'Vikram Malhotra', 'Arjun Kapoor', 'Mohammed Ali'];
  const tiers = [AgentTier.BRONZE, AgentTier.SILVER, AgentTier.GOLD, AgentTier.PLATINUM];
  const rand = Math.floor(Math.random() * names.length);
  return {
    id: `ag_${Date.now()}_${rand}`,
    name: names[rand],
    rating: Number((4 + Math.random()).toFixed(1)),
    tier: tiers[Math.floor(Math.random() * tiers.length)],
    completedTasks: Math.floor(Math.random() * 500) + 50,
    avatarUrl: `https://picsum.photos/seed/${rand}/200/200`,
    skills: role === 'Agent' ? ['General'] : [role]
  };
};

const TASK_TEMPLATES = [
  { label: 'Electrician', icon: <Zap size={20} className="text-yellow-600"/>, text: "Need an electrician to fix " },
  { label: 'Plumbing', icon: <Droplets size={20} className="text-blue-500"/>, text: "Need a plumber for " },
  { label: 'Cleaning', icon: <Sparkles size={20} className="text-purple-500"/>, text: "Need deep cleaning service for " },
  { label: 'Shifting', icon: <Box size={20} className="text-orange-500"/>, text: "Help me move/shift " },
  { label: 'Repairs', icon: <Wrench size={20} className="text-gray-600"/>, text: "General repair needed for " },
  { label: 'Errands', icon: <ShoppingBasket size={20} className="text-green-500"/>, text: "Run an errand to " },
];

const MOCK_TASKS: Task[] = [
    {
        id: 't_mock_1',
        type: 'AGENT',
        description: 'Fix the ceiling fan in the master bedroom, it is wobbling.',
        location: 'Koramangala, Bangalore',
        status: 'Queued',
        requiredSkill: 'Electrician',
        estimation: { estimatedBaseFare: 350, difficulty: 'Medium', reasoning: 'Standard electrical repair', estimatedDurationMinutes: 45, suggestedSkill: 'Electrician' }
    },
    {
        id: 't_mock_2',
        type: 'AGENT',
        description: 'Leaking tap in kitchen sink need immediate repair.',
        location: 'Indiranagar, Bangalore',
        status: 'Queued',
        requiredSkill: 'Plumber',
        estimation: { estimatedBaseFare: 400, difficulty: 'Medium', reasoning: 'Plumbing standard rate', estimatedDurationMinutes: 60, suggestedSkill: 'Plumber' }
    },
    {
        id: 't_mock_3',
        type: 'AGENT',
        description: 'Need someone to stand in queue at the bank for 1 hour.',
        location: 'MG Road, Bangalore',
        status: 'Queued',
        requiredSkill: 'General',
        estimation: { estimatedBaseFare: 200, difficulty: 'Low', reasoning: 'Time based effort', estimatedDurationMinutes: 60, suggestedSkill: 'General' }
    },
    {
        id: 't_mock_4',
        type: 'AGENT',
        description: 'Install new switchboard for AC unit.',
        location: 'Whitefield, Bangalore',
        status: 'Queued',
        requiredSkill: 'Electrician',
        estimation: { estimatedBaseFare: 500, difficulty: 'High', reasoning: 'Technical electrical work', estimatedDurationMinutes: 90, suggestedSkill: 'Electrician' }
    }
];

const App = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.HOME);
  const [homeTab, setHomeTab] = useState<'home' | 'tasks' | 'profile'>('home');
  
  // App Data State
  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);
  
  // Customer Flow State
  const [taskInput, setTaskInput] = useState('');
  const [locationInput, setLocationInput] = useState('Indiranagar, Bangalore');
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledDate, setScheduledDate] = useState('');
  const [isEstimating, setIsEstimating] = useState(false);
  const [currentTask, setCurrentTask] = useState<Task | null>(null);
  const [negotiationAgent, setNegotiationAgent] = useState<Agent | null>(null);

  // Agent Mode State
  const [partnerProfile, setPartnerProfile] = useState<Agent>({
      id: 'partner_me',
      name: 'Rohan Sharma',
      rating: 4.8,
      tier: AgentTier.GOLD,
      completedTasks: 124,
      avatarUrl: 'https://picsum.photos/id/1005/200/200',
      skills: ['Electrician', 'General']
  });

  const startNewTaskRequest = () => {
      setCurrentTask(null);
      setTaskInput('');
      setCurrentView(AppView.AGENT_REQUEST);
  };

  const handleServiceOrder = (task: Task) => {
      let role = 'Agent';
      if (task.type === 'RIDE') role = 'Driver';
      if (task.type === 'FOOD' || task.type === 'GROCERY') role = 'Delivery Partner';
      if (task.type === 'PACKAGE') role = 'Courier Partner';
      if (task.type === 'CATERING') role = 'Catering Manager';

      const assigned = generateRandomAgent(role);
      
      const fullTask: Task = {
          ...task,
          assignedAgent: assigned,
          status: (task.type === 'RIDE' || task.type === 'CATERING') ? 'InProgress' : 'Queued'
      };
      
      setTasks(prev => [fullTask, ...prev]);
      setCurrentTask(fullTask);
      setTimeout(() => setCurrentView(AppView.ACTIVE_TASK), 500);
  };

  const handleAgentTaskAccept = (task: Task) => {
      // Agent accepts task from dashboard
      const updatedTask: Task = {
          ...task,
          status: 'InProgress',
          assignedAgent: partnerProfile,
          finalFare: task.estimation?.estimatedBaseFare || 100 // Auto accept at base fare for demo
      };
      
      setTasks(prev => prev.map(t => t.id === task.id ? updatedTask : t));
      alert(`You accepted the task: ${task.description}`);
  };

  const renderTaskList = () => (
    <div className="p-4 pb-24 space-y-4">
        <header className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Your Tasks</h1>
            <div className="bg-gray-200 rounded-full p-2">
                <img src="https://picsum.photos/40/40" alt="Profile" className="w-8 h-8 rounded-full" />
            </div>
        </header>

        {tasks.filter(t => t.assignedAgent?.id !== partnerProfile.id).length === 0 ? ( // Filter out tasks assigned to self in agent mode
            <div className="flex flex-col items-center justify-center h-[60vh] text-center text-gray-500">
                <div className="bg-gray-100 rounded-full w-20 h-20 flex items-center justify-center mb-4">
                    <UserCheck className="text-gray-300" size={40} />
                </div>
                <h3 className="text-lg font-bold text-gray-700">No active tasks</h3>
                <p className="max-w-[200px] mt-2 text-sm">You haven't placed any orders or requests yet.</p>
                <button 
                    onClick={() => setHomeTab('home')}
                    className="mt-6 bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold shadow-md hover:bg-indigo-700 transition"
                >
                    Explore Services
                </button>
            </div>
        ) : (
            <div className="space-y-4">
                {tasks.filter(t => t.assignedAgent?.id !== partnerProfile.id && t.status !== 'Draft').map(task => (
                    <div 
                        key={task.id} 
                        onClick={() => {
                            setCurrentTask(task);
                            setCurrentView(AppView.ACTIVE_TASK);
                        }}
                        className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 active:scale-95 transition-transform cursor-pointer relative overflow-hidden"
                    >
                        <div className={`absolute top-0 left-0 w-1 h-full ${task.status === 'InProgress' ? 'bg-green-500' : 'bg-blue-500'}`}></div>
                        
                        <div className="flex justify-between items-start mb-2 pl-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                task.status === 'InProgress' ? 'bg-green-100 text-green-700' : 
                                task.status === 'Assigned' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                            }`}>
                                {task.type === 'AGENT' ? (task.status === 'Assigned' && task.scheduledTime ? 'Scheduled' : task.status) : task.type}
                            </span>
                            <span className="text-xs text-gray-400 font-mono">#{task.id.slice(-4)}</span>
                        </div>
                        
                        <h3 className="font-bold text-gray-800 mb-1 pl-2 line-clamp-2 text-sm">{task.description}</h3>
                        
                        <div className="flex items-center justify-between mt-3 pl-2">
                            <div className="flex items-center space-x-2">
                                {task.assignedAgent && (
                                    <>
                                        <img src={task.assignedAgent.avatarUrl} className="w-6 h-6 rounded-full border border-gray-200" alt="Agent" />
                                        <span className="text-xs font-medium text-gray-600">{task.assignedAgent.name}</span>
                                    </>
                                )}
                            </div>
                            <span className="font-bold text-gray-900 text-sm">₹{task.finalFare || task.estimation?.estimatedBaseFare}</span>
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
  );

  const renderProfile = () => (
      <div className="p-4 flex flex-col items-center justify-center h-[80vh]">
          <div className="w-24 h-24 bg-gray-200 rounded-full mb-4 overflow-hidden border-4 border-white shadow-lg">
              <img src="https://picsum.photos/200" className="w-full h-full object-cover" alt="Profile"/>
          </div>
          <h2 className="text-2xl font-bold text-gray-800">User Name</h2>
          <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-3 py-1 rounded-full mt-2">Gold Member</span>
          
          <div className="w-full max-w-xs mt-8 space-y-2">
              <div className="flex justify-between p-3 bg-white rounded-lg shadow-sm">
                  <span className="text-gray-600">Tasks Completed</span>
                  <span className="font-bold">{tasks.filter(t => t.status === 'Completed').length}</span>
              </div>
          </div>
          
          <div className="mt-12 w-full max-w-xs">
              <button 
                onClick={() => setCurrentView(AppView.AGENT_DASHBOARD)}
                className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold shadow-xl flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors"
              >
                  <Briefcase size={20} /> Switch to Partner Mode
              </button>
              <p className="text-center text-xs text-gray-400 mt-2">Earn money by completing tasks</p>
          </div>
      </div>
  );

  const renderHome = () => (
    <div className="min-h-screen bg-gray-100 relative">
      {homeTab === 'home' && (
        <div className="p-4 pb-24 space-y-6">
          <header className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Sahayak</h1>
              <p className="text-sm text-gray-500">One app for all your needs.</p>
            </div>
            <div className="bg-gray-200 rounded-full p-2" onClick={() => setHomeTab('profile')}>
               <img src="https://picsum.photos/40/40" alt="Profile" className="w-8 h-8 rounded-full" />
            </div>
          </header>

          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
            <div className="relative z-10">
              <h2 className="text-xl font-bold mb-2">Need something special done?</h2>
              <p className="text-indigo-100 mb-4 text-sm">Send a personal agent for custom chores.</p>
              <button 
                onClick={startNewTaskRequest}
                className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-semibold text-sm shadow-md hover:bg-gray-50 transition"
              >
                Request Agent
              </button>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-4 translate-y-4">
              <UserCheck size={120} />
            </div>
          </div>

          <h3 className="font-bold text-gray-800 text-lg">Services</h3>
          <div className="grid grid-cols-2 gap-4">
            <div 
              onClick={() => setCurrentView(AppView.FOOD)}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center space-y-2 hover:bg-gray-50 cursor-pointer transition active:scale-95"
            >
              <div className="bg-orange-100 p-3 rounded-full text-orange-600">
                <Utensils size={24} />
              </div>
              <span className="font-medium text-gray-700">Food</span>
            </div>
            <div 
              onClick={() => setCurrentView(AppView.GROCERY)}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center space-y-2 hover:bg-gray-50 cursor-pointer transition active:scale-95"
            >
              <div className="bg-green-100 p-3 rounded-full text-green-600">
                <ShoppingBasket size={24} />
              </div>
              <span className="font-medium text-gray-700">Grocery</span>
            </div>
            <div 
              onClick={() => setCurrentView(AppView.RIDES)}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center space-y-2 hover:bg-gray-50 cursor-pointer transition active:scale-95"
            >
              <div className="bg-blue-100 p-3 rounded-full text-blue-600">
                <Car size={24} />
              </div>
              <span className="font-medium text-gray-700">Rides</span>
            </div>
            <div 
              onClick={() => setCurrentView(AppView.PACKAGE)}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center space-y-2 hover:bg-gray-50 cursor-pointer transition active:scale-95"
            >
              <div className="bg-yellow-100 p-3 rounded-full text-yellow-600">
                <Package size={24} />
              </div>
              <span className="font-medium text-gray-700">Send Package</span>
            </div>
            <div 
              onClick={() => setCurrentView(AppView.CATERING)}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center space-y-2 hover:bg-gray-50 cursor-pointer transition active:scale-95"
            >
              <div className="bg-red-100 p-3 rounded-full text-red-600">
                <ChefHat size={24} />
              </div>
              <span className="font-medium text-gray-700">Catering</span>
            </div>
            <div 
              onClick={startNewTaskRequest}
              className="bg-purple-50 p-4 rounded-xl shadow-md border border-purple-200 flex flex-col items-center justify-center space-y-2 cursor-pointer transform hover:scale-105 transition"
            >
              <div className="bg-purple-600 p-3 rounded-full text-white">
                <UserCheck size={24} />
              </div>
              <span className="font-bold text-purple-900">Agent</span>
            </div>
          </div>
        </div>
      )}

      {homeTab === 'tasks' && renderTaskList()}
      {homeTab === 'profile' && renderProfile()}

      <div className="absolute bottom-0 w-full bg-white border-t border-gray-200 flex justify-around py-3 pb-6 px-2 text-xs font-medium text-gray-500 z-20">
        <button 
            onClick={() => setHomeTab('home')}
            className={`flex flex-col items-center w-1/3 transition-colors ${homeTab === 'home' ? 'text-indigo-600' : 'hover:text-gray-900'}`}
        >
          <div className="mb-1"><HomeIcon size={24} strokeWidth={homeTab === 'home' ? 2.5 : 2} /></div>
          Home
        </button>
        <button 
            onClick={() => setHomeTab('tasks')}
            className={`flex flex-col items-center w-1/3 transition-colors ${homeTab === 'tasks' ? 'text-indigo-600' : 'hover:text-gray-900'}`}
        >
          <div className="relative mb-1">
              <Zap size={24} strokeWidth={homeTab === 'tasks' ? 2.5 : 2} />
              {tasks.filter(t => t.assignedAgent?.id !== partnerProfile.id && t.status !== 'Draft').length > 0 && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>}
          </div>
          Tasks
        </button>
        <button 
            onClick={() => setHomeTab('profile')}
            className={`flex flex-col items-center w-1/3 transition-colors ${homeTab === 'profile' ? 'text-indigo-600' : 'hover:text-gray-900'}`}
        >
          <div className="mb-1"><UserCheck size={24} strokeWidth={homeTab === 'profile' ? 2.5 : 2} /></div>
          Profile
        </button>
      </div>
    </div>
  );

  const handleTaskEstimation = async () => {
    if (!taskInput) return;
    setIsEstimating(true);
    
    const estimation = await estimateTaskFare(taskInput, locationInput, isScheduled);
    
    setCurrentTask({
      id: `task_${Date.now()}`,
      type: 'AGENT',
      description: taskInput,
      location: locationInput,
      scheduledTime: isScheduled ? scheduledDate : undefined,
      status: 'Draft',
      estimation: estimation,
      requiredSkill: estimation.suggestedSkill
    });
    
    setIsEstimating(false);
  };

  const handlePostTask = () => {
    if (currentTask) {
        const postedTask = { ...currentTask, status: 'Queued' } as Task;
        setTasks(prev => [postedTask, ...prev]);
        setCurrentTask(postedTask);
        setCurrentView(AppView.FINDING_AGENT);
    }
  };

  const renderAgentRequest = () => (
    <div className="flex flex-col h-screen bg-white">
      <div className="p-4 border-b border-gray-100 flex items-center space-x-3">
        <button 
            onClick={() => {
                setCurrentView(AppView.HOME);
                setCurrentTask(null);
                setTaskInput('');
            }} 
            className="p-2 hover:bg-gray-100 rounded-full"
        >
          <ArrowLeft className="text-gray-600" />
        </button>
        <h2 className="font-bold text-lg text-gray-800">Personal Agent Task</h2>
      </div>

      <div className="flex-1 p-5 space-y-6 overflow-y-auto pb-20">
        {currentTask?.estimation ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="bg-green-50 p-6 rounded-2xl border border-green-200 text-center space-y-3">
                    <p className="text-sm font-semibold text-green-800 uppercase tracking-wide">Projected Base Fare</p>
                    <h3 className="text-4xl font-bold text-green-700">₹{currentTask.estimation.estimatedBaseFare}</h3>
                    <p className="text-sm text-gray-600">{currentTask.estimation.reasoning}</p>
                    
                    <div className="flex justify-center gap-4 mt-4 pt-4 border-t border-green-100">
                        <div className="text-center">
                            <p className="text-xs text-gray-500 font-bold uppercase">Difficulty</p>
                            <p className="font-bold text-gray-800">{currentTask.estimation.difficulty}</p>
                        </div>
                        <div className="w-px bg-green-200"></div>
                        <div className="text-center">
                            <p className="text-xs text-gray-500 font-bold uppercase">Duration</p>
                            <p className="font-bold text-gray-800">{currentTask.estimation.estimatedDurationMinutes} mins</p>
                        </div>
                    </div>
                </div>

                <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-200 flex items-start gap-3">
                    <Zap className="text-indigo-600 shrink-0 mt-0.5" size={20} />
                    <p className="text-sm text-indigo-800">
                        <strong>Category Detected:</strong> {currentTask.estimation.suggestedSkill}<br/>
                        Agents with this skill will see your task first.
                    </p>
                </div>
                
                <div className="space-y-3">
                    <button
                        onClick={handlePostTask}
                        className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-indigo-700 flex items-center justify-center gap-2 transition-all"
                    >
                        Post Task to Queue <UserCheck size={20} />
                    </button>
                    <button
                        onClick={() => setCurrentTask(null)}
                        className="w-full bg-white text-gray-500 py-3 rounded-xl font-bold border border-gray-200 hover:bg-gray-50"
                    >
                        Edit Details
                    </button>
                </div>
            </div>
        ) : (
            <>
                <div className="mb-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Quick Select Category</label>
                    <div className="grid grid-cols-3 gap-2">
                        {TASK_TEMPLATES.map((t, i) => (
                            <button 
                                key={i}
                                onClick={() => setTaskInput(t.text)}
                                className="flex flex-col items-center justify-center p-3 bg-white border border-gray-200 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition-all shadow-sm active:scale-95 group"
                            >
                                <div className="mb-2 p-2 bg-gray-50 group-hover:bg-white rounded-full transition-colors">{t.icon}</div>
                                <span className="text-xs font-bold text-gray-700">{t.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">What needs to be done?</label>
                <textarea
                    value={taskInput}
                    onChange={(e) => setTaskInput(e.target.value)}
                    placeholder="E.g., Pick up documents from RTO office and deliver to my home. Need to wait in line for 20 mins."
                    className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 min-h-[120px]"
                />
                </div>

                <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Location Context</label>
                <div className="relative">
                    <MapPin className="absolute left-3 top-3 text-gray-400" size={18} />
                    <input
                    type="text"
                    value={locationInput}
                    onChange={(e) => setLocationInput(e.target.value)}
                    className="w-full pl-10 p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 transition-all duration-300 ease-in-out">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-700 font-medium flex items-center gap-2">
                    <Calendar size={18} className="text-indigo-600"/> Schedule for later?
                    </span>
                    <div 
                    className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors ${isScheduled ? 'bg-indigo-600' : 'bg-gray-300'}`}
                    onClick={() => setIsScheduled(!isScheduled)}
                    >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${isScheduled ? 'translate-x-6' : 'translate-x-0'}`} />
                    </div>
                </div>
                
                {isScheduled && (
                    <div className="mt-6 bg-white rounded-xl border border-indigo-100 p-4 shadow-sm animate-in fade-in slide-in-from-top-4">
                        <div className="mb-4">
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Pick Date & Time</label>
                            <div className="relative">
                                <input
                                    type="datetime-local"
                                    value={scheduledDate}
                                    onChange={(e) => setScheduledDate(e.target.value)}
                                    className="w-full p-3 pl-10 text-gray-900 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none font-medium text-base appearance-none"
                                />
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18}/>
                            </div>
                        </div>

                        <div className="mb-4">
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Quick Pick</label>
                            <div className="grid grid-cols-3 gap-3">
                                <button 
                                    onClick={() => {
                                        const d = new Date();
                                        d.setDate(d.getDate() + 1);
                                        d.setHours(10, 0, 0, 0);
                                        const iso = new Date(d.getTime() - (d.getTimezoneOffset() * 60000)).toISOString().slice(0, 16);
                                        setScheduledDate(iso);
                                    }}
                                    className="flex flex-col items-center justify-center py-3 px-2 bg-white border border-gray-200 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition-all group active:scale-95"
                                >
                                    <Sun size={20} className="text-orange-500 mb-1.5 group-hover:scale-110 transition-transform" />
                                    <span className="text-xs font-bold text-gray-700">Tom. Morn</span>
                                    <span className="text-[10px] text-gray-400 mt-0.5">10:00 AM</span>
                                </button>

                                <button 
                                    onClick={() => {
                                        const d = new Date();
                                        d.setDate(d.getDate() + 1);
                                        d.setHours(18, 0, 0, 0);
                                        const iso = new Date(d.getTime() - (d.getTimezoneOffset() * 60000)).toISOString().slice(0, 16);
                                        setScheduledDate(iso);
                                    }}
                                    className="flex flex-col items-center justify-center py-3 px-2 bg-white border border-gray-200 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition-all group active:scale-95"
                                >
                                    <Moon size={20} className="text-indigo-500 mb-1.5 group-hover:scale-110 transition-transform" />
                                    <span className="text-xs font-bold text-gray-700">Tom. Eve</span>
                                    <span className="text-[10px] text-gray-400 mt-0.5">06:00 PM</span>
                                </button>

                                <button 
                                    onClick={() => {
                                        const d = new Date();
                                        const daysUntilSat = (6 - d.getDay() + 7) % 7;
                                        d.setDate(d.getDate() + (daysUntilSat === 0 ? 7 : daysUntilSat)); 
                                        d.setHours(10, 0, 0, 0);
                                        const iso = new Date(d.getTime() - (d.getTimezoneOffset() * 60000)).toISOString().slice(0, 16);
                                        setScheduledDate(iso);
                                    }}
                                    className="flex flex-col items-center justify-center py-3 px-2 bg-white border border-gray-200 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition-all group active:scale-95"
                                >
                                    <CalendarDays size={20} className="text-green-500 mb-1.5 group-hover:scale-110 transition-transform" />
                                    <span className="text-xs font-bold text-gray-700">Weekend</span>
                                    <span className="text-[10px] text-gray-400 mt-0.5">Sat 10:00 AM</span>
                                </button>
                            </div>
                        </div>

                        {scheduledDate && (
                            <div className="mt-4 pt-4 border-t border-gray-100 animate-in fade-in">
                                <p className="text-xs text-gray-500 font-bold uppercase tracking-wide mb-2">Selected Schedule</p>
                                <div className="flex items-start gap-3 bg-indigo-50 p-3 rounded-xl border border-indigo-100">
                                    <div className="bg-white p-2 rounded-lg text-indigo-600 shadow-sm">
                                        <CheckCircle2 size={18} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-indigo-900">
                                            {new Date(scheduledDate).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                                        </p>
                                        <p className="text-xs text-indigo-600 font-medium">
                                            at {new Date(scheduledDate).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
                </div>

                <div className="pt-4">
                    <button
                        onClick={handleTaskEstimation}
                        disabled={!taskInput || isEstimating}
                        className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-indigo-700 disabled:opacity-70 flex items-center justify-center gap-2 transition-all"
                    >
                        {isEstimating ? (
                            <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                            Analyzing Effort...
                            </>
                        ) : (
                            <>
                            Analyze & Estimate Fare <Search size={20} />
                            </>
                        )}
                    </button>
                </div>
            </>
        )}
      </div>
    </div>
  );

  const renderActiveTask = () => {
    if (!currentTask || !currentTask.assignedAgent) return null;

    const duration = currentTask.estimation?.estimatedDurationMinutes || (currentTask.type === 'RIDE' ? 25 : 45);
    const statusText = currentTask.type === 'RIDE' 
        ? 'Driver is on the way' 
        : currentTask.type === 'FOOD' 
        ? 'Preparing your order' 
        : currentTask.type === 'CATERING'
        ? 'Catering Confirmed'
        : currentTask.type === 'PACKAGE'
        ? 'Courier Partner Assigned'
        : currentTask.status === 'InProgress' ? 'Working on your task' : 'Scheduled';

    return (
      <div className="flex flex-col h-screen bg-gray-50">
        <div className={`
            ${currentTask.type === 'RIDE' ? 'bg-black' : 
              currentTask.type === 'FOOD' ? 'bg-orange-600' : 
              currentTask.type === 'GROCERY' ? 'bg-green-600' : 
              currentTask.type === 'CATERING' ? 'bg-red-700' :
              currentTask.type === 'PACKAGE' ? 'bg-yellow-600' :
              'bg-indigo-600'} 
            text-white p-6 pb-12 rounded-b-3xl shadow-md transition-colors duration-500`}>
          <div className="flex justify-between items-start">
            <h2 className="text-xl font-bold">
                {currentTask.status === 'InProgress' ? (currentTask.type === 'RIDE' ? 'On Trip' : 'In Progress') : 'Task Scheduled'}
            </h2>
            <span className="bg-white/20 px-2 py-1 rounded text-xs backdrop-blur-sm">
              ID: #{currentTask.id.slice(-6)}
            </span>
          </div>
          <p className="mt-2 text-white opacity-90">{currentTask.description}</p>
        </div>

        <div className="px-4 -mt-8">
           <AgentCard 
             agent={currentTask.assignedAgent} 
             taskStatus={statusText}
             countdown={`${Math.floor(duration)}:00 min`}
           />
        </div>

        <div className="flex-1 p-6 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
               <div className="w-2 h-full bg-gray-200 rounded-full flex flex-col items-center">
                  <div className={`w-4 h-4 rounded-full shadow mb-10 ${currentTask.type === 'RIDE' ? 'bg-black' : 'bg-green-500'}`}></div>
                  <div className="w-2 h-20 bg-gray-200"></div>
                  <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
               </div>
               <div className="space-y-12">
                  <div>
                    <h4 className="font-bold text-gray-800">
                        {currentTask.type === 'RIDE' ? 'Driver' : currentTask.type === 'CATERING' ? 'Manager' : 'Partner'} Assigned
                    </h4>
                    <p className="text-xs text-gray-500">{new Date().toLocaleTimeString()}</p>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-400">Estimated Completion</h4>
                    <p className="text-xs text-gray-400">{duration} mins</p>
                  </div>
               </div>
            </div>
          </div>

          {currentTask.type === 'AGENT' && (
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <h4 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
                <Zap className="text-yellow-500" size={18} />
                Agent Incentive
                </h4>
                <p className="text-sm text-gray-600">
                Completing this task on time helps <strong>{currentTask.assignedAgent.name}</strong> maintain 
                <span className="text-indigo-600 font-bold ml-1">{currentTask.assignedAgent.tier}</span> status.
                </p>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-200 bg-white">
          <button 
            onClick={() => {
              setHomeTab('tasks');
              setCurrentView(AppView.HOME);
            }}
            className={`w-full border border-gray-300 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-50`}
          >
            Go to My Tasks
          </button>
        </div>
      </div>
    );
  };

  if (currentView === AppView.AGENT_DASHBOARD) {
      return (
          <AgentDashboard 
            agent={partnerProfile} 
            tasks={tasks}
            onSwitchMode={() => setCurrentView(AppView.HOME)}
            onAcceptTask={handleAgentTaskAccept}
          />
      );
  }

  return (
    <div className="min-h-screen bg-gray-100 max-w-md mx-auto shadow-2xl overflow-hidden relative font-sans">
      {currentView === AppView.HOME && renderHome()}
      
      {currentView === AppView.FOOD && <FoodView onBack={() => setCurrentView(AppView.HOME)} onOrderPlaced={handleServiceOrder} />}
      {currentView === AppView.GROCERY && <GroceryView onBack={() => setCurrentView(AppView.HOME)} onOrderPlaced={handleServiceOrder} />}
      {currentView === AppView.RIDES && <RideView onBack={() => setCurrentView(AppView.HOME)} onOrderPlaced={handleServiceOrder} />}
      {currentView === AppView.CATERING && <CateringView onBack={() => setCurrentView(AppView.HOME)} onOrderPlaced={handleServiceOrder} />}
      {currentView === AppView.PACKAGE && <PackageView onBack={() => setCurrentView(AppView.HOME)} onOrderPlaced={handleServiceOrder} />}

      {currentView === AppView.AGENT_REQUEST && renderAgentRequest()}
      
      {currentView === AppView.FINDING_AGENT && (
        <AgentSearching 
            onFound={() => {
                setNegotiationAgent(generateRandomAgent('Agent'));
                setCurrentView(AppView.NEGOTIATION);
            }}
            onCancel={() => {
                setCurrentView(AppView.AGENT_REQUEST);
                setCurrentTask(t => t ? { ...t, status: 'Draft' } : null);
            }}
        />
      )}

      {currentView === AppView.NEGOTIATION && currentTask && currentTask.estimation && negotiationAgent && (
        <NegotiationPanel 
          estimation={currentTask.estimation}
          agent={negotiationAgent}
          onCancel={() => {
             setCurrentTask(null);
             setCurrentView(AppView.AGENT_REQUEST);
          }}
          onUnassign={() => {
             setCurrentView(AppView.FINDING_AGENT);
             setNegotiationAgent(null);
          }}
          onConfirm={(finalPrice, agent) => {
            const newTask: Task = {
                ...currentTask,
                status: isScheduled ? 'Assigned' : 'InProgress',
                finalFare: finalPrice,
                assignedAgent: agent
            };
            setTasks(prev => [newTask, ...prev]);
            setCurrentTask(newTask);
            setCurrentView(AppView.ACTIVE_TASK);
          }}
        />
      )}
      {currentView === AppView.ACTIVE_TASK && renderActiveTask()}
    </div>
  );
};

export default App;
