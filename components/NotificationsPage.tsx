import React from 'react';
import { ArrowLeft, Bell, AlertTriangle, Moon, Activity, Check } from 'lucide-react';

interface NotificationsPageProps {
  onBack: () => void;
}

const NotificationsPage: React.FC<NotificationsPageProps> = ({ onBack }) => {
  return (
    <div className="h-full bg-slate-50 flex flex-col p-6">
       <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
            <button onClick={onBack} className="p-2 bg-white border border-slate-200 text-slate-700 rounded-full hover:bg-slate-50 shadow-sm">
            <ArrowLeft size={20} />
            </button>
            <h1 className="text-2xl font-black text-slate-900">Notifications</h1>
        </div>
        <button className="text-xs font-bold text-teal-600 uppercase tracking-wide">Mark all read</button>
      </div>

      <div className="space-y-4 overflow-y-auto pb-20 hide-scrollbar">
         {/* Spike Alert */}
         <div className="bg-white p-5 rounded-3xl border border-slate-100 flex gap-4 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-red-500"></div>
            <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center text-red-500 shrink-0">
                <AlertTriangle size={24} />
            </div>
            <div className="flex-1">
               <div className="flex justify-between items-start w-full mb-1">
                  <h4 className="font-bold text-slate-900 text-sm">Spike Alert</h4>
                  <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">2m ago</span>
               </div>
               <p className="text-slate-500 text-xs font-medium leading-relaxed">Your glucose is rising rapidly (165 mg/dL). Consider a 10m walk to stabilize.</p>
            </div>
         </div>
         
         {/* Medication */}
         <div className="bg-white p-5 rounded-3xl border border-slate-100 flex gap-4 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-teal-500"></div>
            <div className="w-12 h-12 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-600 shrink-0">
                <Bell size={24} />
            </div>
            <div className="flex-1">
               <div className="flex justify-between items-start w-full mb-1">
                  <h4 className="font-bold text-slate-900 text-sm">Medication Reminder</h4>
                  <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">1h ago</span>
               </div>
               <p className="text-slate-500 text-xs font-medium leading-relaxed">Time for your evening Metformin (500mg). Take with food.</p>
               <div className="mt-3 flex gap-2">
                  <button className="px-3 py-2 bg-teal-600 text-white text-xs font-bold rounded-xl flex items-center gap-1">
                    <Check size={14} /> Taken
                  </button>
                  <button className="px-3 py-2 bg-slate-100 text-slate-500 text-xs font-bold rounded-xl hover:bg-slate-200">
                    Snooze
                  </button>
               </div>
            </div>
         </div>

         {/* Workout */}
         <div className="bg-white p-5 rounded-3xl border border-slate-100 flex gap-4 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
             <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-orange-400"></div>
            <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-500 shrink-0">
                <Activity size={24} />
            </div>
            <div className="flex-1">
               <div className="flex justify-between items-start w-full mb-1">
                  <h4 className="font-bold text-slate-900 text-sm">Workout Schedule</h4>
                  <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">3h ago</span>
               </div>
               <p className="text-slate-500 text-xs font-medium leading-relaxed">Scheduled: 30 min Jogging. Great for insulin sensitivity!</p>
            </div>
         </div>

         {/* Bedtime */}
         <div className="bg-white p-5 rounded-3xl border border-slate-100 flex gap-4 shadow-sm relative overflow-hidden opacity-75 group hover:opacity-100 transition-opacity">
            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-indigo-400"></div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-500 shrink-0">
                <Moon size={24} />
            </div>
            <div className="flex-1">
               <div className="flex justify-between items-start w-full mb-1">
                  <h4 className="font-bold text-slate-900 text-sm">Bedtime Routine</h4>
                  <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">Yesterday</span>
               </div>
               <p className="text-slate-500 text-xs font-medium leading-relaxed">Wind down time. Aim for 7-8 hours of sleep for better glucose control.</p>
            </div>
         </div>
      </div>
    </div>
  );
};

export default NotificationsPage;