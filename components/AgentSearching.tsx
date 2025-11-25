import React, { useEffect, useState } from 'react';
import { UserCheck } from 'lucide-react';

const AgentSearching = ({ onFound, onCancel }: { onFound: () => void, onCancel: () => void }) => {
    const [status, setStatus] = useState('Broadcasting task...');

    useEffect(() => {
        const timers = [
            setTimeout(() => setStatus('Contacting nearby agents...'), 1500),
            setTimeout(() => setStatus('Negotiating availability...'), 3000),
            setTimeout(() => {
                setStatus('Agent found!');
                setTimeout(onFound, 800);
            }, 4500)
        ];
        return () => timers.forEach(clearTimeout);
    }, [onFound]);

    return (
        <div className="flex flex-col h-screen bg-indigo-600 text-white items-center justify-center relative overflow-hidden">
             {/* Ripple Effect Circles */}
             <div className="absolute w-96 h-96 bg-white opacity-5 rounded-full animate-ping"></div>
             <div className="absolute w-64 h-64 bg-white opacity-10 rounded-full animate-ping delay-75"></div>
             
             <div className="relative z-10 flex flex-col items-center">
                 <div className="bg-white p-4 rounded-full mb-6 shadow-xl animate-bounce">
                     <UserCheck className="text-indigo-600" size={40} />
                 </div>
                 <h2 className="text-2xl font-bold mb-2">Finding Agent</h2>
                 <p className="text-indigo-200 animate-pulse">{status}</p>
             </div>

             <button onClick={onCancel} className="absolute bottom-10 text-white opacity-80 hover:opacity-100 border border-white/30 px-6 py-2 rounded-full text-sm font-medium transition-colors">
                 Cancel Request
             </button>
        </div>
    );
};

export default AgentSearching;