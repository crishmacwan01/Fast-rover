import React from 'react';
import { Play, RotateCcw } from 'lucide-react';

interface ControlPanelProps {
  algorithm: string;
  setAlgorithm: (val: string) => void;
  onCompute: () => void;
  onReset: () => void;
  isComputing: boolean;
  hasStart: boolean;
  hasEnd: boolean;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ 
  algorithm, setAlgorithm, onCompute, onReset, isComputing, hasStart, hasEnd 
}) => {
  const canCompute = hasStart && hasEnd && !isComputing;

  return (
    <div className="flex flex-col md:flex-row items-center gap-4 bg-slate-800 p-4 rounded-xl shadow-lg border border-slate-700 w-full max-w-4xl mx-auto">
      <div className="flex items-center gap-2">
        <label className="text-slate-300 font-medium">Algorithm:</label>
        <select 
          value={algorithm}
          onChange={(e) => setAlgorithm(e.target.value)}
          className="bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        >
          <option value="astar">A* (A-Star)</option>
          <option value="dijkstra">Dijkstra</option>
        </select>
      </div>

      <div className="flex-1 flex justify-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500 border border-green-300"></div>
          <span className={hasStart ? 'text-green-400 font-medium' : 'text-slate-400'}>
            {hasStart ? 'Start Set' : 'Click to set Start'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500 border border-red-300"></div>
          <span className={hasEnd ? 'text-red-400 font-medium' : 'text-slate-400'}>
            {hasEnd ? 'End Set' : 'Click to set End'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button 
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
        >
          <RotateCcw size={16} /> Reset
        </button>
        <button 
          onClick={onCompute}
          disabled={!canCompute}
          className={`flex items-center gap-2 px-6 py-2 rounded-lg font-medium transition-all ${
            canCompute 
              ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(37,99,235,0.5)]' 
              : 'bg-slate-700 text-slate-400 cursor-not-allowed'
          }`}
        >
          {isComputing ? (
            <span className="animate-pulse">Computing...</span>
          ) : (
            <><Play size={16} /> Find Path</>
          )}
        </button>
      </div>
    </div>
  );
};

export default ControlPanel;
