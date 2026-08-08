import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, Play, CheckCircle2, XCircle, Clock,
  Search, Filter, ChevronRight, User,
  Ticket, RotateCcw, Cpu, HardDrive,
  Pause, PlayCircle, Terminal, Maximize2,
  ExternalLink, MoreHorizontal, Settings, Activity, TrendingUp, Cloud
} from 'lucide-react';

import sarahImg from '../../assets/dashboard/sara.png';
import michaelImg from '../../assets/dashboard/michael.jpg';
import jamesImg from '../../assets/dashboard/james.jpg';
import emilyImg from '../../assets/dashboard/emily.jpg';
import profileImg from '../../assets/dashboard/profile.jpg';

const Orchestration = () => {
  const [activeTab, setActiveTab] = useState('All');

  const stats = [
    { label: 'Running', value: '1', icon: PlayCircle, color: 'text-blue-500', bg: 'bg-blue-50', iconBg: 'bg-blue-500', sub: 'Active now', statusColor: 'text-green-500' },
    { label: 'Completed', value: '2', icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50', iconBg: 'bg-green-500', sub: 'This sessio', statusColor: 'text-green-500' },
    { label: 'Failed', value: '1', icon: XCircle, color: 'text-red-500', bg: 'bg-red-50', iconBg: 'bg-red-500', sub: 'Need review', statusColor: 'text-red-500' },
    { label: 'Avg Duration', value: '1.7m', icon: TrendingUp, color: 'text-purple-500', bg: 'bg-purple-50', iconBg: 'bg-gradient-to-br from-purple-500 to-pink-500', sub: 'Finished run', statusColor: 'text-green-500' },
  ];

  const executions = [
    {
      id: 'EX-0001',
      title: 'Auto-Assign Critical Tickets',
      status: 'Running',
      priority: 'CRITICAL',
      triggeredBy: 'Sarah Johnson',
      avatarUrl: sarahImg,
      elapsed: '48m 21s',
      tickets: '5 processed',
      retries: '0x',
      currentStep: 'Assign to User',
      progress: 67,
      progressText: '2/4 steps',
      cpu: 50,
      memory: 70,
      timestamp: '09:50:15 AM'
    },
    {
      id: 'EX-0002',
      title: 'SLA Breach Alert',
      status: 'Completed',
      priority: 'HIGH',
      triggeredBy: 'Michael Chen',
      avatarUrl: michaelImg,
      elapsed: '2m 6s',
      tickets: '3 processed',
      retries: '1x',
      progress: 100,
      progressText: '3/3 steps',
      cpu: 30,
      memory: 50,
      timestamp: '09:35:12 AM'
    },
    {
      id: 'EX-0004',
      title: 'Daily Digest Report',
      status: 'Paused',
      priority: 'LOW',
      triggeredBy: 'James Wilson',
      avatarUrl: jamesImg,
      elapsed: '1h 21m',
      tickets: '18 processed',
      retries: '0x',
      currentStep: 'Generate Report',
      progress: 50,
      progressText: '2/5 steps',
      cpu: 38,
      memory: 58,
      timestamp: '09:17:13 AM'
    },
    {
      id: 'EX-0005',
      title: 'Auto-Assign Critical Tickets',
      status: 'Completed',
      priority: 'CRITICAL',
      triggeredBy: 'Emily Rodrigue',
      avatarUrl: 'https://i.pravatar.cc/100?img=44&v=1',
      elapsed: '2m 6s',
      tickets: '2 processed',
      retries: '0x',
      progress: 100,
      progressText: '4/4 steps',
      cpu: 44,
      memory: 61,
      timestamp: '09:10:13 AM'
    },
  ];

  return (
    <div className="flex flex-col gap-6 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-3">
          <Zap size={32} className="text-blue-500" />
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Orchestration Engine</h1>
        </div>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Monitor real-time workflow executions, step-by-step progress, resource usage and execution history
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white dark:bg-[#0F172A] p-5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm relative overflow-hidden"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex flex-col">
                <span className="text-gray-500 dark:text-gray-400 font-medium text-sm">{stat.label}</span>
                <span className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stat.value}</span>
              </div>
              <div className={`p-3 rounded-xl ${stat.iconBg} text-white shadow-lg`}>
                <stat.icon size={24} />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-2">
              <span className={`text-xs font-semibold ${stat.statusColor}`}>↗ {stat.sub}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Live Execution Feed */}
      <div className="bg-white dark:bg-[#0F172A] rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg text-purple-600">
              <Activity size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                Live Execution Feed
                <span className="border border-blue-200 bg-blue-50 text-blue-500 text-[10px] px-2.5 py-0.5 rounded-full uppercase font-bold tracking-wider flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
                  1 LIVE
                </span>
              </h2>
              <p className="text-xs text-gray-400">5 executions total — 1 paused</p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search workflows..."
                className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <div className="flex bg-gray-50 dark:bg-gray-800/50 p-1 rounded-full border border-gray-100 dark:border-gray-700">
              {['All', 'Running', 'Completed', 'Failed', 'Paused'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${activeTab === tab
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/40'
                    : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                    }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Execution Cards List */}
        <div className="flex flex-col gap-6 min-h-[300px]">
          <AnimatePresence mode="popLayout">
            {executions.filter(exec => activeTab === 'All' || exec.status === activeTab).length > 0 ? (
              executions
                .filter(exec => activeTab === 'All' || exec.status === activeTab)
                .map((exec, i) => (
                  <motion.div
                    key={exec.id}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{
                      type: 'spring',
                      stiffness: 300,
                      damping: 30,
                      delay: i * 0.05
                    }}
                  >
                    <ExecutionCard exec={exec} />
                  </motion.div>
                ))
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center text-center py-20 w-full"
              >
                <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800/50 rounded-full flex items-center justify-center mb-4">
                  <Settings size={40} className="text-gray-300 dark:text-gray-600 animate-spin-slow" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">No {activeTab} execution engine</h3>
                <p className="text-sm text-gray-400 mt-1">There are no workflows currently in the {activeTab.toLowerCase()} state.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* System Event Log */}
      <div className="bg-white dark:bg-[#0F172A] rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <Terminal size={18} className="text-gray-500" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white">System Event Log</h3>
              <p className="text-xs text-gray-400">Real-time engine events & alerts</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-[10px] font-bold text-green-500 uppercase tracking-widest">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              Streaming
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-6">
          <div className="rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800 shadow-sm">
            <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-[#FF5F56]" />
                <div className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
                <div className="w-3 h-3 rounded-full bg-[#27C93F]" />
              </div>
              <span className="text-gray-400 dark:text-gray-500 text-xs ml-2 font-mono">orchestration-engine.log</span>
            </div>
            <div className="p-4 bg-[#0A0F1C] font-mono text-[13px] relative group">
              <div className="space-y-1.5 text-gray-400 max-h-[200px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10">
                <AnimatePresence initial={false}>
                  {[
                    { time: '09:02:14', type: '[INFO ]', msg: 'Execution EX-0001 started - Auto-Assign Critical Tickets', color: 'text-green-400' },
                    { time: '09:00:41', type: '[WARN ]', msg: 'EX-0003 retry #3 initiated after DB pool exhaustion', color: 'text-yellow-400' },
                    { time: '08:58:22', type: '[ERROR]', msg: 'EX-0003 failed at step "Update Database" - timeout', color: 'text-red-400' },
                    { time: '08:56:01', type: '[INFO ]', msg: 'EX-0002 completed in 2m 0s - all 3 steps passed', color: 'text-green-400' },
                    { time: '08:27:11', type: '[WARN ]', msg: 'EX-0004 paused by James Wilson - awaiting manual review', color: 'text-yellow-400' },
                    { time: '08:22:09', type: '[INFO ]', msg: 'EX-0005 completed - ticket #TK-1892 assigned to Sarah Johnson', color: 'text-green-400' }
                  ].map((log, i) => (
                    <motion.p
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="whitespace-pre"
                    >
                      <span className="text-gray-500 mr-2">{log.time}</span><span className={log.color}>{log.type}</span> {log.msg}
                    </motion.p>
                  ))}
                  <p className="flex items-center gap-2 mt-2 text-purple-400">
                    &gt; <span className="w-2 h-4 bg-purple-400 rounded-sm animate-pulse" />
                  </p>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ExecutionCard = ({ exec }) => {
  const [expanded, setExpanded] = useState(false);
  const isRunning = exec.status === 'Running';
  const isCompleted = exec.status === 'Completed';
  const isPaused = exec.status === 'Paused';

  const timelineSteps = [
    { title: 'Trigger Received', status: 'completed', time: '120ms' },
    { title: 'Check Team Availability', status: 'completed', time: '450ms' },
    { title: 'Assign to Developer', status: 'running', time: 'LIVE' },
    { title: 'Send Notification', status: 'pending', time: '' },
  ];

  return (
    <div className="p-6 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-[#0F172A] relative transition-all duration-500 hover:shadow-md overflow-hidden">
      {isRunning && <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-cyan-400" />}
      {isPaused && <div className="absolute top-0 left-0 right-0 h-1 bg-orange-500" />}
      {isCompleted && <div className="absolute top-0 left-0 right-0 h-1 bg-[#00C853]" />}

      <div className="absolute right-6 top-6 flex flex-col items-end gap-1">
        <span className="text-[10px] text-gray-400 font-mono"># {exec.id}</span>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-blue-500 hover:text-blue-600 font-bold text-xs flex items-center gap-1 transition-transform"
        >
          {expanded ? 'Collapse' : 'Expand'} <ChevronRight size={14} className={`transition-transform duration-300 ${expanded ? 'rotate-90' : ''}`} />
        </button>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${isRunning ? 'bg-[#0EA5E9] text-white' :
          isCompleted ? 'bg-[#00C853] text-white' :
            'bg-orange-500 text-white'
          }`}>
          {isRunning && <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />}
          {exec.status}
        </span>
        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${exec.priority === 'CRITICAL' ? 'border border-red-300 bg-red-50 dark:bg-red-900/20 text-red-600' :
          exec.priority === 'HIGH' ? 'border border-orange-300 bg-orange-50 dark:bg-orange-900/20 text-orange-600' :
            'border border-gray-200 bg-gray-50 dark:bg-gray-800 text-gray-500'
          }`}>
          {exec.priority}
        </span>
      </div>

      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">{exec.title}</h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 overflow-hidden">
            {exec.avatarUrl ? (
              <img src={exec.avatarUrl} alt={exec.triggeredBy} className="w-full h-full object-cover" />
            ) : (
              <User size={20} />
            )}
          </div>
          <div>
            <p className="text-[10px] text-gray-400 uppercase font-medium tracking-wider">Triggered by</p>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-200">{exec.triggeredBy}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500">
            <Clock size={20} />
          </div>
          <div>
            <p className="text-[10px] text-gray-400 uppercase font-medium tracking-wider">Elapsed</p>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-200">{exec.elapsed}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500">
            <Ticket size={20} />
          </div>
          <div>
            <p className="text-[10px] text-gray-400 uppercase font-medium tracking-wider">Tickets</p>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-200">{exec.tickets}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500">
            <RotateCcw size={20} />
          </div>
          <div>
            <p className="text-[10px] text-gray-400 uppercase font-medium tracking-wider">Retries</p>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-200">{exec.retries}</p>
          </div>
        </div>
      </div>

      {exec.currentStep && (
        <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-xl p-3 mb-6 flex items-center gap-3">
          <div className="p-1.5 bg-blue-100 dark:bg-blue-900/40 rounded-lg text-blue-600">
            <Cloud size={14} />
          </div>
          <p className="text-sm text-blue-700 dark:text-blue-400">
            Currently executing: <span className="font-bold">{exec.currentStep}</span>
          </p>
        </div>
      )}

      <div className="space-y-6">
        <div>
          <div className="flex justify-between items-center mb-2">
            <p className="text-xs text-gray-500 dark:text-gray-400">Overall progress — {exec.progressText}</p>
            <p className="text-xs font-bold text-gray-900 dark:text-white">{exec.progress}%</p>
          </div>
          <div
            onClick={() => setExpanded(!expanded)}
            className="h-2 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden cursor-pointer group/bar"
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${exec.progress}%` }}
              className={`h-full relative ${isCompleted ? 'bg-[#00C853]' : isPaused ? 'bg-orange-500' : 'bg-gradient-to-r from-blue-400 to-cyan-400'}`}
            >
              <div className="absolute inset-0 bg-white/20 opacity-0 group-hover/bar:opacity-100 transition-opacity" />
            </motion.div>
          </div>
        </div>

        <motion.div
          initial={false}
          animate={{ height: expanded ? 'auto' : 0, opacity: expanded ? 1 : 0 }}
          className="overflow-hidden"
        >
          <div className="py-4 space-y-4">
            <p className="text-[10px] text-gray-400 uppercase font-medium tracking-widest">Step Timeline</p>
            <div className="space-y-0 relative pl-2">
              <div className="absolute left-[17px] top-4 bottom-4 w-[2px] bg-gray-100 dark:bg-gray-800" />
              {timelineSteps.map((step, idx) => (
                <div key={idx} className="flex items-center gap-4 py-2 group/step">
                  <div className={`relative z-10 w-5 h-5 rounded-full flex items-center justify-center ${step.status === 'completed' ? 'bg-green-50 text-green-500 border border-green-200' :
                    step.status === 'running' ? 'bg-blue-50 text-blue-500 border border-blue-200 animate-pulse' :
                      'bg-gray-50 text-gray-400 border border-gray-200'
                    }`}>
                    {step.status === 'completed' ? <CheckCircle2 size={12} /> :
                      step.status === 'running' ? <RotateCcw size={12} className="animate-spin-slow" /> :
                        <Clock size={12} />}
                  </div>
                  <div className="flex-1 flex justify-between items-center">
                    <span className={`text-sm font-semibold transition-colors ${step.status === 'completed' ? 'text-green-600 dark:text-green-400' :
                      step.status === 'running' ? 'text-blue-600 dark:text-blue-400' :
                        'text-gray-400'
                      }`}>
                      {step.title}
                    </span>
                    <div className="flex items-center gap-2">
                      {step.time === 'LIVE' && (
                        <span className="bg-blue-100 text-blue-600 text-[10px] px-2 py-0.5 rounded-full font-bold">LIVE</span>
                      )}
                      <span className="text-[10px] font-mono text-gray-400">{step.time !== 'LIVE' ? step.time : ''}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        <div className="space-y-6 mt-6">
          <div className="space-y-3">
            <p className="text-[10px] text-gray-400 uppercase font-medium tracking-wider">Resource Usage</p>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Cpu size={14} className="text-blue-500" />
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-gray-400">CPU</span>
                    <span className="text-blue-500 font-bold">{exec.cpu}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-400" style={{ width: `${exec.cpu}%` }} />
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <HardDrive size={14} className="text-[#A855F7]" />
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-gray-400">Memory</span>
                    <span className="text-[#A855F7] font-bold">{exec.memory}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#A855F7] to-pink-400" style={{ width: `${exec.memory}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-start gap-3 relative pt-2">
            {isRunning ? (
              <button className="px-6 py-2 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl text-sm font-bold text-orange-500 flex items-center gap-2 hover:bg-orange-100 transition-colors">
                <Pause size={16} fill="currentColor" /> Pause
              </button>
            ) : isPaused ? (
              <button className="px-6 py-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl text-sm font-bold text-blue-500 flex items-center gap-2 hover:bg-blue-100 transition-colors">
                <Play size={16} fill="currentColor" /> Resume
              </button>
            ) : null}
            <button className="px-6 py-2 bg-gray-50/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-bold text-gray-600 dark:text-gray-300 flex items-center gap-2 hover:bg-gray-100 transition-colors">
              <Terminal size={14} /> View Logs
            </button>
            <p className="absolute right-0 text-[10px] text-gray-400 font-mono">{exec.timestamp}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Orchestration;
