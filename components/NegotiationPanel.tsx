import React, { useState, useEffect, useRef } from 'react';
import { TaskEstimation, ChatMessage, Agent, AgentTier } from '../types';
import { Send, AlertCircle, CheckCircle2 } from 'lucide-react';
import AgentCard from './AgentCard';

interface NegotiationPanelProps {
  estimation: TaskEstimation;
  agent: Agent;
  onConfirm: (finalPrice: number, agent: Agent) => void;
  onCancel: () => void;
  onUnassign: () => void;
}

const NegotiationPanel: React.FC<NegotiationPanelProps> = ({ estimation, agent, onConfirm, onCancel, onUnassign }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userOffer, setUserOffer] = useState<string>('');
  const [currentAgentAsk, setCurrentAgentAsk] = useState<number>(Math.ceil(estimation.estimatedBaseFare * 1.2)); // Agent starts 20% higher
  const [isTyping, setIsTyping] = useState(false);
  const [negotiationState, setNegotiationState] = useState<'active' | 'success' | 'failed'>('active');
  const scrollRef = useRef<HTMLDivElement>(null);

  const minFare = estimation.estimatedBaseFare;

  useEffect(() => {
    // Initial Agent Message
    const initialMsg: ChatMessage = {
      id: 'msg_1',
      sender: 'agent',
      text: `Namaste! I can help you with this task. Based on the effort required, my fee is ₹${currentAgentAsk}.`,
      amount: currentAgentAsk,
      timestamp: Date.now(),
    };
    setMessages([initialMsg]);
  }, [agent]); // Reset when agent changes

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleOfferSubmit = () => {
    const offer = parseInt(userOffer);
    if (isNaN(offer)) return;

    if (offer < minFare) {
      // User trying to go below projected base fare
      const systemMsg: ChatMessage = {
        id: `sys_${Date.now()}`,
        sender: 'system',
        text: `The projected base fare is ₹${minFare}. You cannot negotiate below this amount due to platform policies.`,
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, systemMsg]);
      return;
    }

    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text: `I offer ₹${offer}`,
      amount: offer,
      timestamp: Date.now(),
    };
    setMessages(prev => [...prev, userMsg]);
    setUserOffer('');
    setIsTyping(true);

    // Simulate Agent Decision Logic
    setTimeout(() => {
      setIsTyping(false);
      let reply: ChatMessage;

      // 1. Accept if offer is >= current ask
      if (offer >= currentAgentAsk) {
        reply = {
          id: `ag_${Date.now()}`,
          sender: 'agent',
          text: `Deal! I accept ₹${offer}. I'll get started right away.`,
          timestamp: Date.now(),
        };
        setMessages(prev => [...prev, reply]);
        setNegotiationState('success');
        setTimeout(() => onConfirm(offer, agent), 1500);
        return;
      }

      // 2. Meet in the middle logic
      const difference = currentAgentAsk - offer;
      
      if (difference <= (minFare * 0.15)) {
        // Small difference, agent accepts but maybe grumbles politely
        reply = {
          id: `ag_${Date.now()}`,
          sender: 'agent',
          text: `Alright, ₹${offer} is a bit low but I'll do it for you this time since I'm nearby.`,
          timestamp: Date.now(),
        };
        setMessages(prev => [...prev, reply]);
        setNegotiationState('success');
        setTimeout(() => onConfirm(offer, agent), 1500);
      } else {
        // Counter offer
        const newAsk = Math.max(minFare, Math.floor(currentAgentAsk - (difference * 0.4))); // Agent comes down 40% of the gap
        setCurrentAgentAsk(newAsk);
        reply = {
          id: `ag_${Date.now()}`,
          sender: 'agent',
          text: `That's too low for the effort. How about ₹${newAsk}? It's a fair price.`,
          amount: newAsk,
          timestamp: Date.now(),
        };
        setMessages(prev => [...prev, reply]);
      }
    }, 1500);
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 rounded-t-3xl shadow-2xl overflow-hidden mt-4">
      {/* Header */}
      <div className="bg-white p-4 border-b border-gray-100 flex justify-between items-center shadow-sm z-10">
        <div>
          <h2 className="text-lg font-bold text-gray-800">Negotiate Fare</h2>
          <p className="text-xs text-gray-500">Projected Base: ₹{minFare}</p>
        </div>
        <button onClick={onUnassign} className="text-sm text-red-500 font-medium hover:bg-red-50 px-3 py-1 rounded transition-colors">
          Unassign & Retry
        </button>
      </div>

      {/* Agent Card Preview */}
      <div className="bg-indigo-50 p-2">
        <AgentCard agent={agent} />
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div 
              className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                msg.sender === 'user' 
                  ? 'bg-indigo-600 text-white rounded-br-none' 
                  : msg.sender === 'system'
                  ? 'bg-red-50 text-red-600 border border-red-100 text-center w-full'
                  : 'bg-white text-gray-800 shadow-sm border border-gray-200 rounded-bl-none'
              }`}
            >
              {msg.sender === 'system' && <AlertCircle className="w-4 h-4 inline mr-1 mb-0.5" />}
              {msg.text}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white p-3 rounded-2xl rounded-bl-none shadow-sm border border-gray-200">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-200">
        {negotiationState === 'active' ? (
          <div className="flex gap-2">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 font-semibold">₹</span>
              </div>
              <input
                type="number"
                value={userOffer}
                onChange={(e) => setUserOffer(e.target.value)}
                placeholder="Enter amount"
                className="block w-full pl-8 pr-3 py-3 border border-gray-300 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>
            <button
              onClick={handleOfferSubmit}
              disabled={!userOffer}
              className="bg-indigo-600 text-white px-4 py-3 rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
            >
              <Send size={20} />
            </button>
          </div>
        ) : (
          <div className="bg-green-50 text-green-800 p-4 rounded-xl flex items-center justify-center font-bold border border-green-200">
            <CheckCircle2 className="mr-2 h-5 w-5" />
            Fare Agreed: ₹{messages[messages.length-1].amount || userOffer}
          </div>
        )}
        <p className="text-xs text-center text-gray-400 mt-2">
          Lowest allowed: ₹{minFare} • Negotiation impacts Agent acceptance.
        </p>
      </div>
    </div>
  );
};

export default NegotiationPanel;