import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Rocket, Sparkles, Map, ChevronRight, Activity } from 'lucide-react';
import axios from 'axios';
import Moon3D from '../components/dashboard/Moon3D';

interface MissionLog {
  _id: string;
  timestamp: string;
  start_point: [number, number];
  end_point: [number, number];
  algorithm: string;
  nodes_traversed: number;
  high_cost_cells: number;
  cost_score: number;
  explanation: string;
}

const Dashboard = () => {
  const [missions, setMissions] = useState<MissionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = (e: Event) => {
      const target = e.target as HTMLElement;
      setScrollY(target.scrollTop);
    };

    const mainElement = document.querySelector('main');
    if (mainElement) {
      mainElement.addEventListener('scroll', handleScroll);
    }
    
    return () => {
      if (mainElement) {
        mainElement.removeEventListener('scroll', handleScroll);
      }
    };
  }, []);

  useEffect(() => {
    const fetchMissions = async () => {
      try {
        const res = await axios.get('http://127.0.0.1:8000/api/missions');
        setMissions(res.data);
      } catch (err) {
        console.error("Failed to fetch mission logs", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMissions();
  }, []);

  return (
    <div className="min-h-full flex flex-col justify-center max-w-6xl mx-auto py-12 pb-24 animate-in fade-in slide-in-from-bottom-8 duration-700">
      
      <Moon3D scrollY={scrollY} />

      {/* Background Decorators */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/15 rounded-full blur-[140px] -z-10 pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/15 rounded-full blur-[140px] -z-10 pointer-events-none"></div>

      <div className="text-center space-y-6 mb-20 relative z-10 px-4 md:px-0">
        <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-900/80 backdrop-blur-md border border-slate-700/80 text-blue-400 text-sm font-semibold mb-2 shadow-xl">
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>System Online & Real-time Active</span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white drop-shadow-sm">
          Explore the <br className="hidden md:block" />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400">
            Lunar Surface
          </span>
        </h1>
        
        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed font-medium">
          Upload satellite imagery, let the AI model identify craters and traversable terrain, and instantly compute optimal rover pathways.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto w-full relative z-10 px-4 md:px-0">
        {/* Core Feature Card */}
        <div className="group relative bg-slate-900/60 backdrop-blur-lg border border-slate-700/60 p-8 rounded-3xl hover:border-slate-600 transition-all duration-500 shadow-2xl overflow-hidden hover:shadow-[0_0_60px_rgba(59,130,246,0.15)] flex flex-col h-full ring-1 ring-white/5">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          
          <div className="relative flex-1">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-indigo-500/20 flex items-center justify-center mb-8 border border-blue-500/30 shadow-inner group-hover:scale-105 transition-transform duration-500">
              <Map className="w-8 h-8 text-blue-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4 tracking-tight">Semantic Heatmaps</h3>
            <p className="text-slate-400 leading-relaxed font-medium">
              Our U-Net model natively translates raw lunar maps into rich probability heatmaps, intelligently calculating obstacles boundaries using resilient Softmax algorithms.
            </p>
          </div>
        </div>

        {/* Call to Action Card */}
        <div className="group relative bg-slate-900/60 backdrop-blur-lg border border-slate-700/60 p-8 rounded-3xl hover:border-slate-600 transition-all duration-500 shadow-2xl overflow-hidden hover:shadow-[0_0_60px_rgba(79,70,229,0.15)] flex flex-col h-full ring-1 ring-white/5">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          
          <div className="relative flex-1 flex flex-col">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center mb-8 border border-indigo-500/30 shadow-inner group-hover:scale-105 transition-transform duration-500 group-hover:-translate-y-1">
              <Rocket className="w-8 h-8 text-indigo-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4 tracking-tight">Start Pathfinding</h3>
            <p className="text-slate-400 leading-relaxed mb-8 flex-1 font-medium">
              Ready to navigate? Jump straight into the application suite to upload a map and test traversal logic via A* or Dijkstra.
            </p>
            
            <Link 
              to="/pathfinding" 
              className="inline-flex items-center justify-center gap-3 w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-blue-600 hover:from-blue-500 to-indigo-600 hover:to-indigo-500 text-white font-bold text-lg tracking-wide transition-all shadow-[0_10px_30px_rgba(59,130,246,0.25)] hover:shadow-[0_10px_40px_rgba(59,130,246,0.4)] active:scale-[0.98]"
            >
              Launch Platform
              <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      {/* Mission History Table */}
      <div className="w-full max-w-5xl mx-auto mt-16 relative z-10 px-4 md:px-0">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Activity className="w-6 h-6 text-fuchsia-400" />
            Recent Pathfinding Missions
          </h2>
          {missions.length > 0 && (
            <span className="text-sm font-medium text-slate-400">
              Showing last {missions.length} runs
            </span>
          )}
        </div>

        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/60 rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/5">
          {loading ? (
            <div className="p-12 flex flex-col items-center justify-center text-slate-400">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-4"></div>
              <p>Syncing telemetry DB...</p>
            </div>
          ) : missions.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <p>No pathfinding runs logged yet. Launch the Pathfinding platform to start exploring!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-800/50 border-b border-slate-700/50 text-slate-400 text-sm">
                    <th className="py-4 px-6 font-semibold">Timestamp</th>
                    <th className="py-4 px-6 font-semibold">Algorithm</th>
                    <th className="py-4 px-6 font-semibold">Coordinates</th>
                    <th className="py-4 px-6 font-semibold text-right">Nodes</th>
                    <th className="py-4 px-6 font-semibold text-right">Cost Penalty</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {missions.map((m) => (
                    <tr key={m._id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                      <td className="py-4 px-6 text-slate-300">
                        {new Date(m.timestamp).toLocaleString()}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide ${
                          m.algorithm === 'A*' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                        }`}>
                          {m.algorithm}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-400 font-mono text-xs">
                        {`(${m.start_point[1]}, ${m.start_point[0]}) → (${m.end_point[1]}, ${m.end_point[0]})`}
                      </td>
                      <td className="py-4 px-6 text-slate-300 text-right">
                        {m.nodes_traversed}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <span className={`font-medium ${m.high_cost_cells > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                          {m.cost_score.toFixed(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* System Architecture Section */}
      <div className="w-full max-w-5xl mx-auto mt-24 relative z-10 px-4 md:px-0">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-extrabold text-white flex items-center gap-3">
            <svg className="w-8 h-8 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
            System Architecture & Performance
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/60 p-6 rounded-2xl shadow-xl hover:bg-slate-800/80 transition-all duration-300">
            <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center mb-4 border border-blue-500/30 shadow-inner">
              <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
              </svg>
            </div>
            <h4 className="text-lg font-bold text-white mb-2">U-Net Segmentation</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              PyTorch-powered deep learning model utilizing a ResNet34 encoder. Dynamically processes large 1536px orbital images into 3-class structural heatmaps under 200ms.
            </p>
          </div>

          <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/60 p-6 rounded-2xl shadow-xl hover:bg-slate-800/80 transition-all duration-300">
            <div className="w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center mb-4 border border-indigo-500/30 shadow-inner">
              <svg className="w-6 h-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h4 className="text-lg font-bold text-white mb-2">FastAPI Backend</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              Asynchronous Python backend built for raw speed. Features multi-threading for parallel A* and Dijkstra computations, ensuring zero-block concurrent analysis.
            </p>
          </div>

          <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/60 p-6 rounded-2xl shadow-xl hover:bg-slate-800/80 transition-all duration-300">
            <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center mb-4 border border-purple-500/30 shadow-inner">
              <svg className="w-6 h-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
              </svg>
            </div>
            <h4 className="text-lg font-bold text-white mb-2">Motor Async Telemetry</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              Non-blocking MongoDB integration via Motor. Stores thousands of historical mission coordinate logs instantly via background processes.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
