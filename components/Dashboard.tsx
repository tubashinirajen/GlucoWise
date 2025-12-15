import React, { useState } from 'react';
import { UserProfile, MOCK_GLUCOSE_DATA, MOCK_WEEKLY_DATA, PRESET_MEALS, Meal, MOCK_EXERCISE_SESSIONS, MOCK_HRV_DATA } from '../types';
import GlucoseChart from './GlucoseChart';
import FoodAnalyzer from './FoodAnalyzer';
import AddMeal from './AddMeal';
import ProfilePage from './ProfilePage';
import NotificationsPage from './NotificationsPage';
import { Activity, Utensils, Zap, User, Bell, Plus, Flame, Moon, Footprints, ChevronRight, TrendingUp, TrendingDown, Heart, Timer, Brain, ChevronDown, CheckCircle, AlertCircle, Minus, Sparkles, Pill, Check } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, XAxis, Tooltip } from 'recharts';

interface DashboardProps {
  user: UserProfile;
  onUpdateUser: (updatedUser: UserProfile) => void;
}

type TabView = 'home' | 'glucose' | 'meals' | 'predict';

const Dashboard: React.FC<DashboardProps> = ({ user, onUpdateUser }) => {
  const [activeTab, setActiveTab] = useState<TabView>('home');
  const [meals, setMeals] = useState<Meal[]>(PRESET_MEALS);
  const [isAddingMeal, setIsAddingMeal] = useState(false);
  const [isViewingProfile, setIsViewingProfile] = useState(false);
  const [isViewingNotifications, setIsViewingNotifications] = useState(false);
  const [analysisTimeRange, setAnalysisTimeRange] = useState<'today' | 'week'>('today');

  const handleAddMeal = (newMeal: Meal) => {
    setMeals([...meals, newMeal]);
    setIsAddingMeal(false);
  };

  if (isViewingNotifications) return <NotificationsPage onBack={() => setIsViewingNotifications(false)} />;
  if (isViewingProfile) return <ProfilePage user={user} onSave={(u) => { onUpdateUser(u); setIsViewingProfile(false); }} onBack={() => setIsViewingProfile(false)} />;
  if (isAddingMeal) return <AddMeal onSave={handleAddMeal} onCancel={() => setIsAddingMeal(false)} />;

  const renderHome = () => {
    // Calculate current glucose status
    const currentGlucose = MOCK_GLUCOSE_DATA[MOCK_GLUCOSE_DATA.length - 1].value;
    const previousGlucose = MOCK_GLUCOSE_DATA[MOCK_GLUCOSE_DATA.length - 2].value;
    const isRising = currentGlucose > previousGlucose;
    const isFalling = currentGlucose < previousGlucose;
    
    // Dynamic styling for the banner based on glucose levels
    let statusLabel = 'Stable';
    let containerClass = 'bg-gradient-to-br from-emerald-400 to-teal-600 shadow-emerald-200';
    let textMutedClass = 'text-emerald-50';
    let StatusIcon = CheckCircle;

    if (currentGlucose > 140) {
        statusLabel = 'High';
        containerClass = 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-amber-200';
        textMutedClass = 'text-amber-50';
        StatusIcon = AlertCircle;
    } else if (currentGlucose < 70) {
        statusLabel = 'Low';
        containerClass = 'bg-gradient-to-br from-red-400 to-rose-500 shadow-red-200';
        textMutedClass = 'text-red-50';
        StatusIcon = AlertCircle;
    }

    return (
    <div className="space-y-6 pb-28">
       <div className="flex justify-between items-end px-2">
          <div>
             <div className="text-slate-500 font-medium text-sm uppercase tracking-wide">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</div>
             <h1 className="text-3xl font-black text-slate-900">Hello, {user.name ? user.name.split(' ')[0] : 'Friend'}</h1>
          </div>
          <div className="flex items-center gap-3">
             <button onClick={() => setIsViewingNotifications(true)} className="w-10 h-10 rounded-full bg-white flex items-center justify-center border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative">
                <Bell size={20} className="text-slate-400" />
                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
             </button>
             <button onClick={() => setIsViewingProfile(true)} className="w-10 h-10 rounded-full bg-white flex items-center justify-center border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                {user.profilePicture ? <img src={user.profilePicture} className="w-full h-full rounded-full object-cover" /> : <User size={20} className="text-slate-400" />}
             </button>
          </div>
       </div>

       {/* Current Glucose Banner */}
       <div className={`rounded-[2.5rem] p-6 shadow-xl ${containerClass} text-white flex items-center justify-between relative overflow-hidden`}>
           {/* Decorative Background Elements */}
           <div className="absolute top-[-50%] right-[-20%] w-64 h-64 bg-white opacity-10 rounded-full blur-3xl pointer-events-none"></div>
           <div className="absolute bottom-[-50%] left-[-20%] w-64 h-64 bg-black opacity-5 rounded-full blur-3xl pointer-events-none"></div>

           <div className="relative z-10">
               <div className={`text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-2 ${textMutedClass} opacity-90`}>
                   Current Reading
               </div>
               <div className="flex items-baseline gap-2">
                   <span className="text-6xl font-black tracking-tighter">{currentGlucose}</span>
                   <span className={`text-lg font-bold ${textMutedClass}`}>mg/dL</span>
               </div>
           </div>
           
           <div className="flex flex-col items-end relative z-10">
               <div className="px-5 py-2.5 rounded-2xl bg-white/20 backdrop-blur-md border border-white/20 flex items-center gap-2 font-bold text-sm mb-2 shadow-sm">
                   <StatusIcon size={18} />
                   {statusLabel}
               </div>
               <div className={`flex items-center gap-1 text-xs font-bold ${textMutedClass}`}>
                   {isRising ? <TrendingUp size={14} /> : isFalling ? <TrendingDown size={14} /> : <Minus size={14} />}
                   {isRising ? 'Rising' : isFalling ? 'Falling' : 'Steady'}
               </div>
           </div>
       </div>

       {/* Main Chart Card: Glucose + Heart Rate */}
       <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
             <div className="flex items-center gap-3">
                <div className="p-2 bg-teal-50 rounded-xl">
                   <Zap size={20} className="text-teal-600" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 leading-none">Glucose & HR</h3>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Correlation</span>
                </div>
             </div>
             <div className="flex gap-3 text-xs font-bold">
                 <div className="flex items-center gap-1 text-teal-600"><div className="w-2 h-2 rounded-full bg-teal-600"></div> Glucose</div>
                 <div className="flex items-center gap-1 text-amber-500"><div className="w-2 h-2 rounded-full bg-amber-500"></div> HR</div>
             </div>
          </div>
          <div className="h-48 w-full">
             <GlucoseChart data={MOCK_GLUCOSE_DATA} showHeartRate={true} />
          </div>
       </div>

       {/* Medication Reminder */}
       <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-4">
             <div className="flex items-center gap-3">
                <div className="p-2 bg-violet-50 rounded-xl">
                   <Pill size={20} className="text-violet-600" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 leading-none">Medications</h3>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Daily Schedule</span>
                </div>
             </div>
             <button onClick={() => setIsViewingProfile(true)} className="text-xs font-bold text-violet-600 bg-violet-50 px-3 py-1.5 rounded-lg hover:bg-violet-100 transition-colors">
                Manage
             </button>
          </div>
          
          <div className="space-y-3">
             {user.medications && user.medications.length > 0 ? (
                user.medications.map(med => (
                   <div key={med.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100 group hover:border-violet-200 hover:shadow-sm transition-all">
                      <div className="flex items-center gap-3">
                         <div className={`w-10 h-10 rounded-full flex items-center justify-center ${med.reminderEnabled ? 'bg-white border border-slate-200 text-violet-600 shadow-sm' : 'bg-slate-200 text-slate-400'}`}>
                            <Bell size={18} className={med.reminderEnabled ? "fill-violet-600 text-violet-600" : ""} />
                         </div>
                         <div>
                            <div className="font-bold text-slate-900">{med.name}</div>
                            <div className="text-xs font-medium text-slate-500">{med.dosage} • {med.reminderTime || 'No time set'}</div>
                         </div>
                      </div>
                      <button className="w-8 h-8 rounded-full border-2 border-slate-200 flex items-center justify-center text-slate-300 hover:border-emerald-500 hover:bg-emerald-500 hover:text-white transition-all bg-white">
                         <Check size={16} strokeWidth={3} />
                      </button>
                   </div>
                ))
             ) : (
                <div className="text-center py-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                   <div className="w-10 h-10 bg-white text-slate-300 rounded-full flex items-center justify-center mx-auto mb-2 shadow-sm">
                      <Pill size={20} />
                   </div>
                   <p className="text-xs font-medium text-slate-500 mb-2">No medications tracked</p>
                   <button onClick={() => setIsViewingProfile(true)} className="text-xs font-bold text-violet-600 hover:underline">Add Schedule</button>
                </div>
             )}
          </div>
       </div>

       {/* Wearable Insights Section */}
       {user.connectedDevice && (
          <>
            {/* Exercise Impact */}
            <div className="space-y-4">
                <div className="flex items-center justify-between px-2">
                   <h3 className="font-black text-xl text-slate-900">Exercise Impact</h3>
                   <span className="p-1 px-2 bg-orange-100 text-orange-600 text-[10px] font-bold rounded-lg uppercase">{user.connectedDevice} Sync</span>
                </div>
                <div className="flex gap-4 overflow-x-auto pb-2 hide-scrollbar snap-x">
                   {MOCK_EXERCISE_SESSIONS.map(session => (
                      <div key={session.id} className="min-w-[280px] bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm snap-center">
                          <div className="flex justify-between items-start mb-4">
                             <div className="p-3 bg-orange-50 text-orange-500 rounded-2xl">
                                <Flame size={20} />
                             </div>
                             <div className="text-right">
                                <div className="text-xs font-bold text-slate-400">{session.time}</div>
                                <div className="text-orange-500 font-bold text-lg">-{Math.abs(session.glucoseImpact)} <span className="text-xs">mg/dL</span></div>
                             </div>
                          </div>
                          <h4 className="font-bold text-slate-900 text-lg mb-1">{session.type}</h4>
                          <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
                             <span className="flex items-center gap-1"><Timer size={14} /> {session.duration}</span>
                             <span className="flex items-center gap-1"><Heart size={14} /> {session.avgHeartRate} bpm</span>
                             <span className="flex items-center gap-1"><Zap size={14} /> {session.calories} cal</span>
                          </div>
                      </div>
                   ))}
                </div>
            </div>

            {/* Stress / HRV */}
            <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-[2rem] p-6 text-white shadow-lg shadow-indigo-200">
               <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="font-bold text-lg">Stress Monitor</h3>
                    <p className="text-indigo-100 text-xs font-medium opacity-80">Based on HRV Analysis</p>
                  </div>
                  <div className="p-2 bg-white/10 rounded-xl backdrop-blur-sm">
                     <Brain size={20} className="text-white" />
                  </div>
               </div>
               
               <div className="flex items-end gap-2 mb-6">
                  <span className="text-5xl font-black">65</span>
                  <span className="text-lg font-medium mb-1 opacity-80">ms</span>
                  <div className="ml-auto px-3 py-1 bg-emerald-400/20 rounded-lg border border-emerald-400/30 text-emerald-100 text-xs font-bold uppercase tracking-wide">
                     Low Stress
                  </div>
               </div>

               <div className="h-24 w-full bg-white/5 rounded-xl p-2 backdrop-blur-sm">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={MOCK_HRV_DATA}>
                       <Tooltip 
                          contentStyle={{ background: '#312e81', border: 'none', borderRadius: '8px', fontSize: '12px', color: '#fff' }}
                          cursor={{ stroke: 'rgba(255,255,255,0.2)' }}
                       />
                       <Line 
                          type="monotone" 
                          dataKey="value" 
                          stroke="#a5b4fc" 
                          strokeWidth={2} 
                          dot={{ r: 3, fill: '#a5b4fc', strokeWidth: 0 }}
                          activeDot={{ r: 5, fill: '#fff' }}
                       />
                    </LineChart>
                  </ResponsiveContainer>
               </div>
               
               {/* Insight about Stress */}
               <div className="mt-4 pt-4 border-t border-white/10 flex items-start gap-3">
                   <div className="mt-1"><Sparkles size={14} className="text-indigo-200" /></div>
                   <p className="text-xs text-indigo-100 font-medium leading-relaxed opacity-90">
                       Maintaining low stress levels minimizes cortisol release, preventing unexpected glucose spikes and improving insulin sensitivity.
                   </p>
               </div>
            </div>
          </>
       )}

       {/* Sleep Impact Analysis */}
       <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-[2rem] p-6 text-white shadow-lg shadow-slate-300">
          <div className="flex justify-between items-start mb-6">
             <div className="flex items-center gap-3">
                <div className="p-2 bg-white/10 rounded-xl backdrop-blur-sm">
                   <Moon size={20} className="text-indigo-300" />
                </div>
                <div>
                  <h3 className="font-bold text-lg leading-none">Sleep Impact</h3>
                  <span className="text-[10px] font-bold text-indigo-300 uppercase">Analysis</span>
                </div>
             </div>
             <div className="px-3 py-1 bg-indigo-500/20 rounded-lg border border-indigo-500/30 text-indigo-200 text-xs font-bold">
                Excellent
             </div>
          </div>

          <div className="flex items-end justify-between mb-6">
             <div>
                <div className="text-4xl font-black mb-1">92<span className="text-xl text-indigo-300">%</span></div>
                <div className="text-xs font-medium text-slate-400">Sleep Quality</div>
             </div>
             <div className="text-right">
                <div className="text-2xl font-bold text-emerald-400">-12%</div>
                <div className="text-xs font-medium text-slate-400">Glucose Baseline</div>
             </div>
          </div>

          <div className="bg-white/5 rounded-xl p-4 border border-white/5 backdrop-blur-sm">
              <div className="flex items-start gap-3">
                  <div className="mt-1">
                      <Sparkles size={16} className="text-amber-300" />
                  </div>
                  <div>
                      <p className="text-sm font-medium leading-relaxed text-slate-200">
                          Deep sleep phases (3h 15m) significantly stabilized your fasting glucose. You woke up within optimal range (95 mg/dL).
                      </p>
                  </div>
              </div>
          </div>
       </div>
    </div>
  )};

  const renderMeals = () => (
    <div className="space-y-6 pb-28">
       <div className="flex justify-between items-center px-2">
          <h1 className="text-3xl font-black text-slate-900">Meals</h1>
          <button 
             onClick={() => setIsAddingMeal(true)}
             className="w-12 h-12 rounded-full bg-teal-600 text-white flex items-center justify-center hover:scale-105 transition-transform shadow-lg shadow-teal-600/20"
          >
             <Plus size={24} />
          </button>
       </div>

       <div className="space-y-4">
          {meals.map((meal) => (
             <div key={meal.id} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between group hover:border-teal-100 hover:shadow-md transition-all">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400">
                      <Utensils size={20} />
                   </div>
                   <div>
                      <h4 className="font-bold text-slate-900 text-lg">{meal.name}</h4>
                      <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
                         <span className="uppercase tracking-wider text-xs text-slate-400">{meal.type}</span>
                         <span className="text-slate-300">•</span>
                         <span>{meal.calories} kcal</span>
                      </div>
                   </div>
                </div>
                <ChevronRight className="text-slate-300" />
             </div>
          ))}
       </div>
       
       <button 
          onClick={() => setIsAddingMeal(true)}
          className="w-full py-4 rounded-3xl border-2 border-dashed border-slate-300 text-slate-400 font-bold hover:text-teal-600 hover:border-teal-300 hover:bg-teal-50 transition-colors"
       >
          Add Meal manually
       </button>
    </div>
  );

  return (
    <div className="h-full bg-slate-50 flex flex-col relative">
      {/* Scrollable Area */}
      <div className="flex-1 overflow-y-auto px-6 pt-8 hide-scrollbar">
         {activeTab === 'home' && renderHome()}
         {activeTab === 'meals' && renderMeals()}
         {activeTab === 'glucose' && (
            <div className="space-y-6 pb-28">
               <div className="flex justify-between items-center px-2">
                  <h1 className="text-3xl font-black text-slate-900">Analysis</h1>
                  <div className="relative">
                      <select 
                          value={analysisTimeRange}
                          onChange={(e) => setAnalysisTimeRange(e.target.value as 'today' | 'week')}
                          className="appearance-none bg-white border border-slate-200 text-slate-700 font-bold py-2 pl-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-sm text-sm"
                      >
                          <option value="today">Today</option>
                          <option value="week">Last 7 Days</option>
                      </select>
                      <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  </div>
               </div>
               
               <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-sm">
                  <h3 className="font-bold text-slate-400 mb-4 uppercase tracking-wider text-xs">
                    {analysisTimeRange === 'today' ? 'Glucose Trend' : 'Weekly Average'}
                  </h3>
                  <div className="h-64">
                     <GlucoseChart data={analysisTimeRange === 'today' ? MOCK_GLUCOSE_DATA : MOCK_WEEKLY_DATA} />
                  </div>
               </div>

               {/* Insights Section */}
               <div className="space-y-4">
                  <h3 className="font-bold text-slate-900 text-lg px-2">Key Insights</h3>
                  
                  {analysisTimeRange === 'today' ? (
                      // Today Insights
                      <div className="grid grid-cols-2 gap-4">
                           <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm">
                              <div className="text-slate-400 text-xs font-bold uppercase mb-1">Avg Glucose</div>
                              <div className="text-2xl font-black text-slate-900">112 <span className="text-sm font-medium text-slate-500">mg/dL</span></div>
                           </div>
                           <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm">
                              <div className="text-slate-400 text-xs font-bold uppercase mb-1">Time in Range</div>
                              <div className="text-2xl font-black text-teal-600">85%</div>
                           </div>
                           <div className="col-span-2 bg-red-50 p-5 rounded-[2rem] border border-red-100 flex items-center gap-4">
                               <div className="p-3 bg-white rounded-full text-red-500 shadow-sm">
                                  <TrendingUp size={20} />
                               </div>
                               <div>
                                   <div className="font-bold text-red-900">Spike Detected</div>
                                   <div className="text-red-700/80 text-xs font-medium">145 mg/dL at 09:00 AM (Breakfast)</div>
                               </div>
                           </div>
                      </div>
                  ) : (
                      // Weekly Insights
                       <div className="grid grid-cols-2 gap-4">
                           <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm">
                              <div className="text-slate-400 text-xs font-bold uppercase mb-1">Weekly Avg</div>
                              <div className="text-2xl font-black text-slate-900">115 <span className="text-sm font-medium text-slate-500">mg/dL</span></div>
                           </div>
                           <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm">
                              <div className="text-slate-400 text-xs font-bold uppercase mb-1">Stability Score</div>
                              <div className="text-2xl font-black text-indigo-600">92<span className="text-slate-300 text-lg">/100</span></div>
                           </div>
                           <div className="col-span-2 bg-emerald-50 p-5 rounded-[2rem] border border-emerald-100 flex items-center gap-4">
                               <div className="p-3 bg-white rounded-full text-emerald-500 shadow-sm">
                                  <Activity size={20} />
                               </div>
                               <div>
                                   <div className="font-bold text-emerald-900">Best Day: Saturday</div>
                                   <div className="text-emerald-700/80 text-xs font-medium">Lowest average glucose (98 mg/dL) with 100% time in range.</div>
                               </div>
                           </div>
                      </div>
                  )}
               </div>
            </div>
         )}
         {activeTab === 'predict' && (
            <div className="pb-28">
               <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600 px-2 mb-6 animate-fade-in">AI Meal Predictor</h1>
               <FoodAnalyzer userProfile={user} />
            </div>
         )}
      </div>

      {/* Glassmorphism Navigation */}
      <div className="absolute bottom-0 left-0 right-0 p-6 z-50 pointer-events-none">
         <div className="glass-nav rounded-2xl p-2 flex items-center justify-between shadow-xl shadow-slate-200/50 border border-white/50 pointer-events-auto">
            {[
               { id: 'home', icon: Activity, label: 'Home' },
               { id: 'glucose', icon: TrendingUp, label: 'Glucose' },
               { id: 'meals', icon: Utensils, label: 'Meals' },
               { id: 'predict', icon: Zap, label: 'Predict' },
            ].map((item) => {
               const isActive = activeTab === item.id;
               const activeClass = item.id === 'predict' 
                  ? 'bg-violet-50 text-violet-600' 
                  : 'bg-teal-50 text-teal-700';

               return (
                  <button
                     key={item.id}
                     onClick={() => setActiveTab(item.id as TabView)}
                     className={`flex-1 flex flex-col items-center justify-center h-16 rounded-xl transition-all duration-300 ${
                        isActive ? activeClass : 'text-slate-400 hover:text-slate-600'
                     }`}
                  >
                     <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} className="mb-1" />
                     <span className="text-[10px] font-bold leading-none">{item.label}</span>
                  </button>
               )
            })}
         </div>
      </div>
    </div>
  );
};

export default Dashboard;