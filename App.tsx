import React, { useState } from 'react';
import { ViewState, UserProfile } from './types';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import SignUp from './components/SignUp';
import { Activity, Zap, ArrowRight, Heart } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('start');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const handleOnboardingComplete = (profile: UserProfile) => {
    const fullProfile = {
      ...profile,
      medications: profile.medications || []
    };
    setUserProfile(fullProfile);
    setView('dashboard');
  };

  const handleSignUp = () => {
    setView('onboarding');
  };

  const handleUserUpdate = (updatedUser: UserProfile) => {
    setUserProfile(updatedUser);
  };

  if (view === 'start') {
    return (
      <div className="h-full w-full bg-slate-900 flex flex-col relative overflow-hidden">
        {/* Background Image & Gradient Overlays */}
        <div className="absolute inset-0 z-0">
            <img 
                src="https://github.com/tubashinirajen/glucowise-assets/blob/main/women-running.png?raw=true" 
                alt="Woman in blue shirt running on track" 
                className="w-full h-full object-cover"
            />
            {/* Soft Gradient Overlay to match theme */}
            <div className="absolute inset-0 bg-gradient-to-b from-slate-900/40 via-teal-900/60 to-slate-900/90 mix-blend-multiply" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-slate-900/30" />
        </div>

        <div className="flex-1 flex flex-col items-center justify-center p-8 z-10 relative">
          <div className="w-24 h-24 mb-8 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl flex items-center justify-center shadow-2xl">
             <Activity size={48} className="text-white" />
          </div>
          
          <h1 className="text-5xl font-black text-center mb-6 tracking-tight text-white drop-shadow-sm">
            Gluco<span className="text-teal-400">Wise</span>
          </h1>
          
          <p className="text-slate-100 text-center text-lg mb-12 max-w-xs font-medium leading-relaxed drop-shadow-sm opacity-90">
            Close your rings. Watch your spikes. Master your metabolism.
          </p>

          <div className="w-full max-w-sm space-y-4">
            <button
              onClick={() => setView('signup')}
              className="w-full bg-teal-500 text-white font-bold py-4 rounded-2xl text-lg shadow-lg shadow-teal-900/20 hover:bg-teal-400 hover:scale-[1.02] transition-all flex items-center justify-center gap-2 border border-teal-400/20"
            >
              Get Started <ArrowRight size={20} />
            </button>
            
            <button
              className="w-full bg-white/10 backdrop-blur-md text-white font-bold py-4 rounded-2xl text-lg border border-white/20 hover:bg-white/20 transition-colors shadow-sm"
            >
              I have an account
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'signup') {
    return <SignUp onSignUp={handleSignUp} />;
  }

  if (view === 'onboarding') {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  if (view === 'dashboard' && userProfile) {
    return <Dashboard user={userProfile} onUpdateUser={handleUserUpdate} />;
  }

  return <div className="h-screen flex items-center justify-center text-slate-400">Loading...</div>;
};

export default App;