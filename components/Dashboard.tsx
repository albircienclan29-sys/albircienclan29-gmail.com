import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Cloud, Server, Wifi, Database } from 'lucide-react';

const data = [
  { name: '00:00', aws: 40, gcp: 24, azure: 24 },
  { name: '04:00', aws: 30, gcp: 13, azure: 22 },
  { name: '08:00', aws: 20, gcp: 98, azure: 22 },
  { name: '12:00', aws: 27, gcp: 39, azure: 20 },
  { name: '16:00', aws: 18, gcp: 48, azure: 21 },
  { name: '20:00', aws: 23, gcp: 38, azure: 25 },
  { name: '23:59', aws: 34, gcp: 43, azure: 21 },
];

const resourceData = [
  { name: 'T-60', cpu: 45, mem: 60 },
  { name: 'T-50', cpu: 55, mem: 65 },
  { name: 'T-40', cpu: 40, mem: 55 },
  { name: 'T-30', cpu: 70, mem: 75 },
  { name: 'T-20', cpu: 65, mem: 70 },
  { name: 'T-10', cpu: 50, mem: 60 },
  { name: 'NOW', cpu: 48, mem: 62 },
];

const StatCard: React.FC<{ icon: any; label: string; value: string; sub: string; color: string }> = ({ icon: Icon, label, value, sub, color }) => (
  <div className="bg-jarvis-panel border border-jarvis-border p-4 relative overflow-hidden group">
    <div className={`absolute top-0 right-0 p-2 opacity-20 text-${color}`}>
      <Icon size={48} />
    </div>
    <div className="relative z-10">
      <div className="flex items-center space-x-2 text-gray-400 mb-2">
        <Icon size={16} />
        <span className="text-xs font-mono tracking-widest">{label}</span>
      </div>
      <div className="text-2xl font-bold font-display text-white">{value}</div>
      <div className={`text-xs mt-1 text-${color}`}>{sub}</div>
    </div>
    <div className={`absolute bottom-0 left-0 h-1 bg-${color} transition-all duration-1000 w-full opacity-50`} />
  </div>
);

const Dashboard: React.FC = () => {
  return (
    <div className="h-full flex flex-col space-y-6 overflow-y-auto p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Cloud} label="AWS KINESIS" value="1.2 GB/s" sub="STREAM STABLE" color="jarvis-cyan" />
        <StatCard icon={Database} label="AZURE BLOB" value="845 TB" sub="CAPACITY OK" color="blue-500" />
        <StatCard icon={Server} label="GCP PUBSUB" value="98.2%" sub="UPTIME" color="green-500" />
        <StatCard icon={Wifi} label="NETWORK" value="45ms" sub="LATENCY" color="purple-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-[300px]">
        {/* Cloud Traffic */}
        <div className="bg-jarvis-panel border border-jarvis-border p-6 flex flex-col">
          <h3 className="text-sm font-mono text-jarvis-cyan mb-4 flex items-center">
            <span className="w-2 h-2 bg-jarvis-cyan rounded-full mr-2 animate-pulse"></span>
            MULTI-CLOUD TRAFFIC ANALYSIS
          </h3>
          <div className="flex-1 w-full min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a35" />
                <XAxis dataKey="name" stroke="#666" fontSize={10} tickLine={false} />
                <YAxis stroke="#666" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#11111a', borderColor: '#2a2a35' }}
                  itemStyle={{ fontFamily: 'monospace' }}
                />
                <Line type="monotone" dataKey="aws" stroke="#00f0ff" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="gcp" stroke="#10b981" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="azure" stroke="#3b82f6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* System Load */}
        <div className="bg-jarvis-panel border border-jarvis-border p-6 flex flex-col">
          <h3 className="text-sm font-mono text-jarvis-alert mb-4 flex items-center">
            <span className="w-2 h-2 bg-jarvis-alert rounded-full mr-2"></span>
            NEURAL ENGINE LOAD
          </h3>
          <div className="flex-1 w-full min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={resourceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a35" />
                <XAxis dataKey="name" stroke="#666" fontSize={10} />
                <YAxis stroke="#666" fontSize={10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#11111a', borderColor: '#2a2a35' }}
                />
                <Area type="monotone" dataKey="cpu" stackId="1" stroke="#ff3333" fill="#ff3333" fillOpacity={0.1} />
                <Area type="monotone" dataKey="mem" stackId="1" stroke="#ff9900" fill="#ff9900" fillOpacity={0.1} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      <div className="bg-jarvis-panel border border-jarvis-border p-4">
         <div className="font-mono text-xs text-gray-500 mb-2">SYSTEM LOGS</div>
         <div className="space-y-1 font-mono text-xs text-green-500/70">
           <p>> [INFO] predictive_model.pkl loaded successfully.</p>
           <p>> [INFO] connection established to AWS Kinesis stream.</p>
           <p>> [WARN] latency spike detected in Azure Event Hub region us-east-1.</p>
           <p>> [INFO] speech_to_text.py initialized. Listening for wake word...</p>
         </div>
      </div>
    </div>
  );
};

export default Dashboard;
