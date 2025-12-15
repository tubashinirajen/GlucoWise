import React, { useState } from 'react';
import { UserProfile } from '../types';
import { ChevronRight, Target, User, Watch, Check, Loader2, Activity, Wifi, Battery, Bell } from 'lucide-react';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

const PREDEFINED_GOALS = [
  { id: 'stable_energy', label: 'Stable Energy', desc: 'Avoid the afternoon crash' },
  { id: 'weight_loss', label: 'Weight Loss', desc: 'Optimize fat burning' },
  { id: 'athletic', label: 'Athletic Performance', desc: 'Fuel for endurance' },
  { id: 'health', label: 'Longevity', desc: 'Keep glucose in range' }
];

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<UserProfile>>({
    name: '',
    age: 30,
    goal: 'stable_energy',
    sleepTimeStart: '22:00',
    sleepTimeEnd: '07:00',
    notificationsEnabled: true,
    connectedDevice: null,
    sensorConnected: false,
    sensorBattery: 100
  });
  
  // Track which button is visually selected
  const [selectedGoalId, setSelectedGoalId] = useState<string>('stable_energy');
  
  const [sensorStatus, setSensorStatus] = useState<'idle' | 'searching' | 'connected'>('idle');

  // Wearable Sync State
  const [wearableStatus, setWearableStatus] = useState<'idle' | 'syncing' | 'connected'>('idle');
  const [tempSelectedDevice, setTempSelectedDevice] = useState<string>('');

  const updateForm = (key: keyof UserProfile, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleGoalSelect = (id: string) => {
    setSelectedGoalId(id);
    updateForm('goal', id);
  };

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);
  const finish = () => onComplete({ ...formData, isOnboarded: true } as UserProfile);

  const handleConnectSensor = () => {
    setSensorStatus('searching');
    setTimeout(() => {
      setSensorStatus('connected');
      updateForm('sensorConnected', true);
    }, 2500);
  };

  const handleWearableConnect = (device: string) => {
    setTempSelectedDevice(device);
    setWearableStatus('syncing');
    
    // Simulate Sync Delay
    setTimeout(() => {
        setWearableStatus('connected');
        updateForm('connectedDevice', device.toLowerCase());
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col p-6">
       {/* Progress Bar */}
       <div className="w-full h-1 bg-slate-200 rounded-full mb-8">
          <div 
             className="h-full bg-teal-600 rounded-full transition-all duration-500 ease-out" 
             style={{ width: `${(step / 5) * 100}%` }}
          />
       </div>

       <div className="flex-1 flex flex-col max-w-md mx-auto w-full justify-center">
          
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-3xl font-black text-slate-900">About You</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-slate-500 text-xs font-bold uppercase tracking-wider block mb-2">First Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => updateForm('name', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-slate-900 font-bold outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all shadow-sm"
                    placeholder="Jane"
                  />
                </div>
                <div>
                   <label className="text-slate-500 text-xs font-bold uppercase tracking-wider block mb-2">Age</label>
                   <input
                    type="number"
                    value={formData.age}
                    onChange={(e) => updateForm('age', parseInt(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-slate-900 font-bold outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all shadow-sm"
                    placeholder="30"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-3xl font-black text-slate-900">Your Goal</h2>
              <div className="space-y-3">
                {PREDEFINED_GOALS.map((option) => (
                  <div key={option.id}>
                    <button
                      onClick={() => handleGoalSelect(option.id)}
                      className={`w-full p-5 rounded-2xl border-2 text-left transition-all shadow-sm ${
                        selectedGoalId === option.id 
                        ? 'border-teal-500 bg-teal-50 shadow-teal-100' 
                        : 'border-white bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className={`font-bold text-lg ${selectedGoalId === option.id ? 'text-teal-700' : 'text-slate-900'}`}>{option.label}</div>
                      <div className="text-sm text-slate-500">{option.desc}</div>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-8 animate-fade-in flex flex-col items-center text-center">
              <h2 className="text-3xl font-black text-slate-900">Pair Device</h2>
              
              <div className="relative">
                <div className={`w-48 h-48 rounded-full flex items-center justify-center border-4 transition-all duration-500 bg-white ${
                  sensorStatus === 'connected' ? 'border-teal-500 shadow-xl shadow-teal-100' : 'border-slate-100 shadow-lg'
                }`}>
                   {sensorStatus === 'searching' && <Loader2 size={48} className="text-teal-600 animate-spin" />}
                   {sensorStatus === 'connected' && <Check size={64} className="text-teal-600" />}
                   {sensorStatus === 'idle' && <Wifi size={48} className="text-slate-300" />}
                </div>
              </div>

              <div className="space-y-2">
                 <h3 className="font-bold text-xl text-slate-900">{sensorStatus === 'connected' ? 'Connected' : 'Searching...'}</h3>
                 <p className="text-slate-500">Hold your device near the sensor</p>
              </div>

              {sensorStatus === 'idle' && (
                <button onClick={handleConnectSensor} className="px-8 py-3 bg-slate-900 text-white rounded-full font-bold hover:bg-slate-800 shadow-lg shadow-slate-200">Start Pairing</button>
              )}
            </div>
          )}

          {step === 4 && (
             <div className="space-y-6 animate-fade-in">
                <h2 className="text-3xl font-black text-slate-900">Sync Wearable</h2>
                
                {wearableStatus === 'idle' ? (
                    <div className="space-y-3">
                    {['Apple Health', 'Fitbit', 'Garmin'].map((dev) => (
                        <button 
                            key={dev}
                            onClick={() => handleWearableConnect(dev)}
                            className="w-full p-4 rounded-2xl bg-white border border-slate-100 flex items-center justify-between font-bold text-lg shadow-sm transition-all hover:border-teal-300 hover:shadow-md text-slate-700 group"
                        >
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-slate-50 rounded-xl text-slate-400 group-hover:bg-teal-50 group-hover:text-teal-600 transition-colors">
                                   <Watch size={20} />
                                </div>
                                {dev}
                            </div>
                            <ChevronRight className="text-slate-300 group-hover:text-teal-400 transition-colors" />
                        </button>
                    ))}
                    </div>
                ) : wearableStatus === 'syncing' ? (
                    <div className="bg-white border border-slate-100 rounded-3xl p-8 flex flex-col items-center justify-center shadow-sm py-16 animate-fade-in">
                        <div className="relative mb-8">
                            <div className="absolute inset-0 bg-teal-100 rounded-full animate-ping opacity-30"></div>
                            <div className="relative w-20 h-20 bg-teal-50 rounded-full flex items-center justify-center text-teal-600">
                                <Loader2 size={32} className="animate-spin" />
                            </div>
                        </div>
                        <h3 className="font-bold text-xl text-slate-900 mb-2">Syncing {tempSelectedDevice}...</h3>
                        <p className="text-slate-500 text-center text-sm">Retrieving activity & health metrics</p>
                    </div>
                ) : (
                    <div className="bg-white border border-teal-100 rounded-3xl p-8 flex flex-col items-center justify-center shadow-md shadow-teal-50 py-12 animate-fade-in-up">
                        <div className="w-20 h-20 bg-teal-500 rounded-full flex items-center justify-center text-white mb-6 shadow-lg shadow-teal-200 animate-bounce-short">
                             <Check size={40} strokeWidth={3} />
                        </div>
                        <h3 className="font-bold text-2xl text-slate-900 mb-2">Sync Complete</h3>
                        <p className="text-slate-500 text-center font-medium mb-6">Successfully connected to {tempSelectedDevice}</p>
                        
                        <button 
                            onClick={() => { setWearableStatus('idle'); updateForm('connectedDevice', null); }}
                            className="text-xs font-bold text-slate-400 hover:text-red-500 transition-colors"
                        >
                            Disconnect & Change
                        </button>
                    </div>
                )}
             </div>
          )}

          {step === 5 && (
             <div className="space-y-6 animate-fade-in">
                <h2 className="text-3xl font-black text-slate-900">Notifications</h2>
                <div className="bg-white border border-slate-100 p-6 rounded-3xl flex items-center justify-between shadow-sm">
                   <div className="flex items-center gap-4">
                      <div className="p-3 bg-red-50 text-red-500 rounded-xl">
                         <Bell size={24} />
                      </div>
                      <div>
                         <div className="font-bold text-lg text-slate-900">Allow Alerts</div>
                         <div className="text-slate-500 text-sm">Spikes & Reminders</div>
                      </div>
                   </div>
                   <button
                     onClick={() => updateForm('notificationsEnabled', !formData.notificationsEnabled)}
                     className={`w-14 h-8 rounded-full p-1 transition-colors ${formData.notificationsEnabled ? 'bg-teal-600' : 'bg-slate-200'}`}
                   >
                     <div className={`w-6 h-6 rounded-full bg-white shadow-md transition-transform ${formData.notificationsEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
                   </button>
                </div>
             </div>
          )}

          {/* Nav Buttons */}
          <div className="mt-12 flex gap-4">
             {step > 1 && (
                <button onClick={prevStep} className="flex-1 py-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-colors">Back</button>
             )}
             <button 
               onClick={step === 5 ? finish : nextStep}
               disabled={
                   (step === 2 && !formData.goal) || 
                   (step === 3 && sensorStatus !== 'connected') ||
                   (step === 4 && wearableStatus === 'syncing') // Prevent clicking continue while syncing
                   // Note: We allow continuing in step 4 even if not connected (optional), but disabling during sync is good UX
               }
               className="flex-1 py-4 bg-teal-600 text-white rounded-2xl font-bold hover:bg-teal-700 shadow-lg shadow-teal-600/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
             >
               {step === 5 ? 'Finish' : 'Continue'} <ChevronRight size={20} />
             </button>
          </div>
       </div>
    </div>
  );
};

export default Onboarding;