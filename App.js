import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, Server, Terminal, Ticket, 
  MessageSquare, Globe, Palette, Bot, 
  Settings, Play, Square, RotateCw, AlertTriangle, 
  Cpu, HardDrive, Activity, Search, Menu, X, ChevronRight, Mic
} from 'lucide-react';

// --- MOCK DATA & CONFIG ---
const INITIAL_BOTS = [
  { id: 'bot1', name: 'ShakibMusic', type: 'Node.js', status: 'online', memory: '142 MB', cpu: '2.1%', uptime: '14d 2h' },
  { id: 'bot2', name: 'ModeratorPro', type: 'Python', status: 'online', memory: '85 MB', cpu: '0.5%', uptime: '45d 1h' },
  { id: 'bot3', name: 'TicketHelper', type: 'Node.js', status: 'offline', memory: '0 MB', cpu: '0.0%', uptime: '0s' },
];

const INITIAL_LOGS = [
  { time: new Date().toLocaleTimeString(), type: 'info', text: '[PM2] Spawning PM2 daemon with pm2_home=/home/shakib/.pm2' },
  { time: new Date().toLocaleTimeString(), type: 'success', text: '[PM2] PM2 Successfully daemonized' },
  { time: new Date().toLocaleTimeString(), type: 'info', text: 'Starting ShakibMusic backend...' },
  { time: new Date().toLocaleTimeString(), type: 'success', text: 'ShakibMusic connected to Discord API.' },
];

export default function ShakibStudioApp() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // App State
  const [bots, setBots] = useState(INITIAL_BOTS);
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [sysStats, setSysStats] = useState({ cpu: 12, ram: 42, net: 15 });

  // Refs
  const consoleEndRef = useRef(null);
  const consoleInputRef = useRef(null);

  // Auto-scroll console
  useEffect(() => {
    if (activeTab === 'console' && consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, activeTab]);

  // Simulate Live VPS Stats
  useEffect(() => {
    const interval = setInterval(() => {
      setSysStats({
        cpu: Math.floor(Math.random() * 20) + 5, // 5% to 25%
        ram: Math.floor(Math.random() * 10) + 40, // 40% to 50%
        net: Math.floor(Math.random() * 50) + 10,
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // --- ACTIONS ---
  const addLog = (text, type = 'info') => {
    setLogs(prev => [...prev, { time: new Date().toLocaleTimeString(), type, text }]);
  };

  const handleBotAction = (botId, action) => {
    const bot = bots.find(b => b.id === botId);
    if (!bot) return;

    if (action === 'start') {
      addLog(`[PM2] Starting process ${bot.name}...`, 'info');
      setTimeout(() => {
        setBots(bots.map(b => b.id === botId ? { ...b, status: 'online', uptime: '0s', memory: '110 MB' } : b));
        addLog(`${bot.name} is now ONLINE and connected to Gateway.`, 'success');
      }, 1000);
    } else if (action === 'stop') {
      addLog(`[PM2] Stopping process ${bot.name}...`, 'warning');
      setBots(bots.map(b => b.id === botId ? { ...b, status: 'offline', memory: '0 MB', cpu: '0.0%' } : b));
      addLog(`${bot.name} has been stopped safely.`, 'error');
    } else if (action === 'restart') {
      addLog(`[PM2] Restarting process ${bot.name}...`, 'info');
      setBots(bots.map(b => b.id === botId ? { ...b, status: 'restarting' } : b));
      setTimeout(() => {
        setBots(bots.map(b => b.id === botId ? { ...b, status: 'online', uptime: '0s' } : b));
        addLog(`${bot.name} restarted successfully.`, 'success');
      }, 2000);
    }
  };

  const handleConsoleCommand = (e) => {
    if (e.key === 'Enter' && e.target.value.trim() !== '') {
      const cmd = e.target.value.trim();
      addLog(`> ${cmd}`, 'command');
      e.target.value = '';

      const args = cmd.toLowerCase().split(' ');
      
      if (args[0] === 'clear') {
        setLogs([]);
      } else if (['start', 'stop', 'restart'].includes(args[0]) && args[1]) {
        const targetBot = bots.find(b => b.id.toLowerCase() === args[1] || b.name.toLowerCase() === args[1]);
        if (targetBot) {
          handleBotAction(targetBot.id, args[0]);
        } else {
          addLog(`Error: Process or bot '${args[1]}' not found.`, 'error');
        }
      } else if (args[0] === 'pm2' && args[1] === 'status') {
        addLog(`PM2 Daemon Status: OK | Managed Processes: ${bots.length}`, 'info');
      } else if (args[0] === 'help') {
        addLog(`Available commands: start <bot>, stop <bot>, restart <bot>, clear, pm2 status`, 'info');
      } else {
        addLog(`bash: ${args[0]}: command not found. Type 'help' for internal commands.`, 'error');
      }
    }
  };

  // --- COMPONENTS ---
  const SidebarItem = ({ id, icon: Icon, label }) => (
    <button
      onClick={() => { setActiveTab(id); setIsMobileMenuOpen(false); }}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
        activeTab === id 
          ? 'bg-cyan-600/20 text-cyan-400 border border-cyan-500/30' 
          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 font-sans overflow-hidden">
      
      {/* MOBILE OVERLAY */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`fixed lg:static inset-y-0 left-0 w-64 bg-slate-900 border-r border-slate-800 z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
              <Bot size={20} className="text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight text-white">Shakib Studio</span>
          </div>
          <button className="lg:hidden text-slate-400" onClick={() => setIsMobileMenuOpen(false)}>
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 custom-scrollbar">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-4 mt-2">Core</div>
          <SidebarItem id="dashboard" icon={LayoutDashboard} label="Dashboard" />
          <SidebarItem id="bots" icon={Server} label="Bot Manager" />
          <SidebarItem id="console" icon={Terminal} label="Live Console" />
          
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-4 mt-6">Features</div>
          <SidebarItem id="ai" icon={Bot} label="AI Assistant" />
          <SidebarItem id="tickets" icon={Ticket} label="Ticket System" />
          <SidebarItem id="announcements" icon={MessageSquare} label="Announcements" />
          <SidebarItem id="domains" icon={Globe} label="Domain Manager" />
          
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-4 mt-6">System</div>
          <SidebarItem id="themes" icon={Palette} label="Theme Installer" />
          <SidebarItem id="settings" icon={Settings} label="Settings" />
        </div>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center p-3 bg-slate-950 rounded-lg border border-slate-800">
            <div className="flex-1">
              <div className="text-xs text-slate-400">VPS Node 01</div>
              <div className="text-sm font-semibold text-green-400 flex items-center">
                <div className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></div>
                Connected
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-[#0B1121]">
        
        {/* HEADER */}
        <header className="h-16 bg-slate-900/50 backdrop-blur-md border-b border-slate-800 flex items-center justify-between px-4 lg:px-8 z-30">
          <div className="flex items-center">
            <button 
              className="mr-4 lg:hidden text-slate-400 hover:text-white"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu size={24} />
            </button>
            <h1 className="text-lg font-semibold text-white capitalize flex items-center">
              {activeTab.replace('-', ' ')}
              {activeTab === 'console' && <span className="ml-3 px-2 py-0.5 rounded text-xs bg-red-500/20 text-red-400 border border-red-500/30">Live</span>}
            </h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center bg-slate-900 rounded-full px-3 py-1.5 border border-slate-700">
              <Search size={16} className="text-slate-400 mr-2" />
              <input 
                type="text" 
                placeholder="Search resources..." 
                className="bg-transparent border-none outline-none text-sm text-white placeholder-slate-500 w-48"
              />
            </div>
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-0.5 cursor-pointer">
              <div className="w-full h-full bg-slate-900 rounded-full border border-slate-800"></div>
            </div>
          </div>
        </header>

        {/* CONTENT AREA */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8">
          
          {/* DASHBOARD VIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6 max-w-7xl mx-auto">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-slate-400 font-medium">CPU Usage</h3>
                    <Cpu size={20} className="text-cyan-400" />
                  </div>
                  <div className="text-3xl font-bold text-white mb-2">{sysStats.cpu}%</div>
                  <div className="w-full bg-slate-800 rounded-full h-2">
                    <div className="bg-cyan-500 h-2 rounded-full transition-all duration-500" style={{width: `${sysStats.cpu}%`}}></div>
                  </div>
                </div>
                
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-slate-400 font-medium">Memory Usage</h3>
                    <HardDrive size={20} className="text-purple-400" />
                  </div>
                  <div className="text-3xl font-bold text-white mb-2">{sysStats.ram}% <span className="text-sm font-normal text-slate-500">of 16GB</span></div>
                  <div className="w-full bg-slate-800 rounded-full h-2">
                    <div className="bg-purple-500 h-2 rounded-full transition-all duration-500" style={{width: `${sysStats.ram}%`}}></div>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-slate-400 font-medium">System Uptime</h3>
                    <Activity size={20} className="text-green-400" />
                  </div>
                  <div className="text-3xl font-bold text-white mb-2">99.9%</div>
                  <div className="text-sm text-slate-500">142 days without interruption</div>
                </div>
              </div>

              {/* Quick Actions & Recent */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Active Deployments</h3>
                  <div className="space-y-4">
                    {bots.map(bot => (
                      <div key={bot.id} className="flex items-center justify-between p-4 bg-slate-950 rounded-lg border border-slate-800/50">
                        <div className="flex items-center space-x-4">
                          <div className={`w-3 h-3 rounded-full ${bot.status === 'online' ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]' : bot.status === 'restarting' ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                          <div>
                            <div className="font-semibold text-white">{bot.name}</div>
                            <div className="text-xs text-slate-500">{bot.type} • {bot.id}</div>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button onClick={() => setActiveTab('console')} className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-sm transition-colors">
                            Logs
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-indigo-900/50 to-purple-900/50 border border-indigo-500/30 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-2 flex items-center">
                    <Bot className="mr-2 text-indigo-400" size={20}/>
                    AI Assistant
                  </h3>
                  <p className="text-sm text-indigo-200/70 mb-6">Need help writing a command or configuring a new bot? Ask the Shakib AI.</p>
                  <button onClick={() => setActiveTab('ai')} className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium transition-colors shadow-lg shadow-indigo-500/20">
                    Open Assistant
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* BOT MANAGER VIEW */}
          {activeTab === 'bots' && (
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Process Manager (PM2)</h2>
                <button className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-medium transition-colors flex items-center">
                  <span className="mr-2">+</span> Deploy New Bot
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {bots.map(bot => (
                  <div key={bot.id} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg flex flex-col">
                    <div className="p-6 flex-1">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-white mb-1">{bot.name}</h3>
                          <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-xs font-mono">{bot.type}</span>
                        </div>
                        <div className={`px-2 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${
                          bot.status === 'online' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 
                          bot.status === 'restarting' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' : 
                          'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}>
                          {bot.status}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                          <div className="text-slate-500 mb-1 text-xs uppercase">Memory</div>
                          <div className="font-mono text-slate-200">{bot.memory}</div>
                        </div>
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                          <div className="text-slate-500 mb-1 text-xs uppercase">Uptime</div>
                          <div className="font-mono text-slate-200">{bot.uptime}</div>
                        </div>
                      </div>
                    </div>

                    {/* Minecraft Style Control Panel */}
                    <div className="bg-slate-950 p-4 border-t border-slate-800 flex justify-between gap-2">
                      <button 
                        onClick={() => handleBotAction(bot.id, 'start')}
                        disabled={bot.status === 'online' || bot.status === 'restarting'}
                        className={`flex-1 flex items-center justify-center py-2 rounded-lg font-medium text-sm transition-all ${
                          bot.status !== 'online' && bot.status !== 'restarting' 
                          ? 'bg-green-600/20 text-green-400 hover:bg-green-600/30 border border-green-500/30' 
                          : 'bg-slate-800 text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        <Play size={16} className="mr-1.5" /> Start
                      </button>
                      <button 
                        onClick={() => handleBotAction(bot.id, 'restart')}
                        disabled={bot.status === 'offline'}
                        className={`flex-1 flex items-center justify-center py-2 rounded-lg font-medium text-sm transition-all ${
                          bot.status !== 'offline'
                          ? 'bg-yellow-600/20 text-yellow-400 hover:bg-yellow-600/30 border border-yellow-500/30' 
                          : 'bg-slate-800 text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        <RotateCw size={16} className="mr-1.5" /> Restart
                      </button>
                      <button 
                        onClick={() => handleBotAction(bot.id, 'stop')}
                        disabled={bot.status === 'offline'}
                        className={`flex-1 flex items-center justify-center py-2 rounded-lg font-medium text-sm transition-all ${
                          bot.status !== 'offline'
                          ? 'bg-red-600/20 text-red-400 hover:bg-red-600/30 border border-red-500/30' 
                          : 'bg-slate-800 text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        <Square size={16} className="mr-1.5" /> Stop
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* LIVE CONSOLE VIEW */}
          {activeTab === 'console' && (
            <div className="h-full flex flex-col max-w-6xl mx-auto rounded-xl overflow-hidden border border-slate-700 shadow-2xl bg-[#0a0a0a]">
              {/* Console Header */}
              <div className="bg-slate-800 px-4 py-2 flex items-center justify-between border-b border-slate-700">
                <div className="flex items-center space-x-2">
                  <Terminal size={16} className="text-slate-400" />
                  <span className="font-mono text-sm text-slate-300">root@shakib-vps:~#</span>
                </div>
                <div className="flex space-x-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
              </div>

              {/* Console Output */}
              <div className="flex-1 p-4 overflow-y-auto font-mono text-sm leading-relaxed custom-scrollbar">
                <div className="text-cyan-500 mb-4">
                  Welcome to Shakib Studio Terminal<br/>
                  * 24/7 PM2 Uptime System Active<br/>
                  * Type 'help' for a list of commands.<br/>
                  -----------------------------------
                </div>
                
                {logs.map((log, index) => (
                  <div key={index} className="flex mb-1 hover:bg-white/5 px-1 rounded">
                    <span className="text-slate-500 mr-3 select-none flex-shrink-0">[{log.time}]</span>
                    <span className={`break-all ${
                      log.type === 'error' ? 'text-red-400' :
                      log.type === 'success' ? 'text-green-400' :
                      log.type === 'warning' ? 'text-yellow-400' :
                      log.type === 'command' ? 'text-cyan-300 font-bold' :
                      'text-slate-300'
                    }`}>
                      {log.text}
                    </span>
                  </div>
                ))}
                <div ref={consoleEndRef} />
              </div>

              {/* Console Input */}
              <div className="bg-slate-900 p-2 border-t border-slate-800 flex items-center">
                <span className="text-green-500 font-mono mr-2 ml-2">➜</span>
                <span className="text-cyan-400 font-mono mr-2">~</span>
                <input 
                  ref={consoleInputRef}
                  type="text" 
                  className="flex-1 bg-transparent border-none outline-none text-slate-200 font-mono text-sm placeholder-slate-600"
                  placeholder="Type a command (e.g., 'restart bot1')..."
                  onKeyDown={handleConsoleCommand}
                  autoComplete="off"
                  spellCheck="false"
                />
              </div>
            </div>
          )}

          {/* AI ASSISTANT VIEW */}
          {activeTab === 'ai' && (
            <div className="max-w-4xl mx-auto h-[80vh] flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
              <div className="p-4 bg-indigo-900/40 border-b border-indigo-500/20 flex items-center">
                <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center mr-3">
                  <Bot className="text-indigo-400" size={24} />
                </div>
                <div>
                  <h3 className="text-white font-bold">Shakib AI</h3>
                  <p className="text-xs text-indigo-300">Command Generator & Assistant</p>
                </div>
              </div>
              
              <div className="flex-1 p-6 overflow-y-auto space-y-4">
                <div className="flex items-start">
                  <div className="w-8 h-8 rounded-full bg-indigo-600 flex flex-shrink-0 items-center justify-center mr-3">
                    <Bot size={16} className="text-white" />
                  </div>
                  <div className="bg-slate-800 rounded-2xl rounded-tl-none p-4 text-sm text-slate-200 max-w-[80%] border border-slate-700">
                    Hello! I'm your Shakib Studio AI. I can help you write bot commands, configure your PM2 instances, or write deployment scripts. What do you need help with today?
                  </div>
                </div>
                
                <div className="flex items-start justify-end">
                  <div className="bg-cyan-600 rounded-2xl rounded-tr-none p-4 text-sm text-white max-w-[80%] shadow-lg">
                    Can you generate a ping slash command in discord.js?
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="w-8 h-8 rounded-full bg-indigo-600 flex flex-shrink-0 items-center justify-center mr-3">
                    <Bot size={16} className="text-white" />
                  </div>
                  <div className="bg-slate-800 rounded-2xl rounded-tl-none p-4 text-sm text-slate-200 max-w-[80%] border border-slate-700 w-full">
                    <p className="mb-3">Sure! Here is a standard ping slash command for Discord.js v14:</p>
                    <div className="bg-[#0d1117] p-3 rounded-lg border border-slate-700 font-mono text-xs overflow-x-auto text-slate-300">
                      <pre>{`const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Replies with Pong!'),
    async execute(interaction) {
        await interaction.reply(\`Pong! \${interaction.client.ws.ping}ms\`);
    },
};`}</pre>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 border-t border-slate-800 bg-slate-950">
                <div className="flex items-center bg-slate-900 border border-slate-700 rounded-full px-4 py-2 focus-within:border-indigo-500 transition-colors">
                  <input 
                    type="text" 
                    placeholder="Ask AI to generate a command or script..." 
                    className="flex-1 bg-transparent border-none outline-none text-sm text-white placeholder-slate-500"
                  />
                  <button className="p-2 text-slate-400 hover:text-white transition-colors">
                    <Mic size={18} />
                  </button>
                  <button className="p-2 ml-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full transition-colors">
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PLACEHOLDER FOR OTHER TABS */}
          {['tickets', 'announcements', 'domains', 'themes', 'settings'].includes(activeTab) && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-24 h-24 mb-6 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center">
                <AlertTriangle size={40} className="text-slate-500" />
              </div>
              <h2 className="text-2xl font-bold text-white capitalize mb-2">{activeTab.replace('-', ' ')} Module</h2>
              <p className="text-slate-400 max-w-md">This module is currently being provisioned on the backend VPS. It will be available in the next platform update.</p>
            </div>
          )}

        </div>
      </main>

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #334155;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #475569;
        }
      `}} />
    </div>
  );
}

