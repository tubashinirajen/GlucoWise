import React, { useState, useRef, useEffect } from 'react';
import { Loader2, Zap, Camera, ArrowLeft, TrendingUp, Sparkles, ChevronDown } from 'lucide-react';
import { predictGlucoseSpike, analyzeFoodFromImage } from '../services/geminiService';
import { SpikePrediction, UserProfile } from '../types';
import GlucoseChart from './GlucoseChart';

interface FoodAnalyzerProps {
  userProfile: UserProfile;
  initialMode?: 'text' | 'camera';
}

const FoodAnalyzer: React.FC<FoodAnalyzerProps> = ({ userProfile, initialMode = 'text' }) => {
  const [mode, setMode] = useState<'text' | 'camera'>(initialMode);
  const [food, setFood] = useState('');
  const [portion, setPortion] = useState('');
  const [unit, setUnit] = useState('grams');
  const [mealType, setMealType] = useState('Snack');
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<SpikePrediction | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const handleAnalyzeText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!food || !portion) return;
    setLoading(true);
    setPrediction(null);
    try {
      // Include meal type in the analysis context
      const foodContext = `${food} (${mealType})`;
      const result = await predictGlucoseSpike(foodContext, portion, unit, userProfile.goal);
      setPrediction(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedImage(reader.result as string);
        setPrediction(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyzeImage = async () => {
    if (!selectedImage) return;
    setLoading(true);
    try {
      const result = await analyzeFoodFromImage(selectedImage, userProfile.goal);
      setPrediction(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-full">
      {/* Switcher */}
      <div className="flex bg-white p-1 rounded-2xl mb-6 mx-2 border border-slate-200 shadow-sm">
         <button 
           onClick={() => { setMode('text'); setPrediction(null); }}
           className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${mode === 'text' ? 'bg-violet-50 text-violet-700 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
         >
           Manual Input
         </button>
         <button 
           onClick={() => { setMode('camera'); setPrediction(null); }}
           className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${mode === 'camera' ? 'bg-violet-50 text-violet-700 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
         >
           Photo Scan
         </button>
      </div>

      {mode === 'text' && (
        <form onSubmit={handleAnalyzeText} className="space-y-6 px-2">
           
           {/* Meal Type Selector */}
           <div>
               <label className="text-xs font-bold text-slate-400 uppercase ml-2 mb-2 block">Meal Type</label>
               <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
                   {['Breakfast', 'Lunch', 'Dinner', 'Snack'].map(type => (
                       <button
                           key={type}
                           type="button"
                           onClick={() => setMealType(type)}
                           className={`px-4 py-3 rounded-2xl text-sm font-bold whitespace-nowrap transition-all border-2 ${
                               mealType === type 
                               ? 'bg-violet-600 border-violet-600 text-white shadow-lg shadow-violet-200' 
                               : 'bg-white border-transparent text-slate-500 hover:bg-violet-50'
                           }`}
                       >
                           {type}
                       </button>
                   ))}
               </div>
           </div>

           <div>
              <label className="text-xs font-bold text-slate-400 uppercase ml-2 mb-2 block">Food Item</label>
              <input
                type="text"
                placeholder="e.g. Bagel with Cream Cheese"
                className="w-full p-5 bg-white rounded-2xl border border-slate-200 text-slate-900 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 outline-none font-bold placeholder:text-slate-300 shadow-sm transition-all"
                value={food}
                onChange={(e) => setFood(e.target.value)}
              />
           </div>

           <div className="flex gap-3">
              <div className="flex-1">
                 <label className="text-xs font-bold text-slate-400 uppercase ml-2 mb-2 block">Portion Size</label>
                 <input
                    type="number"
                    placeholder="1"
                    className="w-full p-5 bg-white rounded-2xl border border-slate-200 text-slate-900 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 outline-none font-bold placeholder:text-slate-300 shadow-sm transition-all"
                    value={portion}
                    onChange={(e) => setPortion(e.target.value)}
                  />
              </div>
              <div className="w-[45%]">
                 <label className="text-xs font-bold text-slate-400 uppercase ml-2 mb-2 block">Unit</label>
                 <div className="relative">
                    <select
                        value={unit}
                        onChange={(e) => setUnit(e.target.value)}
                        className="w-full p-5 bg-white border border-slate-200 rounded-2xl font-bold text-slate-600 appearance-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100 outline-none shadow-sm pr-10"
                    >
                        <option value="grams">grams</option>
                        <option value="oz">oz</option>
                        <option value="cups">cups</option>
                        <option value="tbsp">tbsp</option>
                        <option value="tsp">tsp</option>
                        <option value="piece">piece</option>
                        <option value="slice">slice</option>
                        <option value="ml">ml</option>
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                        <ChevronDown size={20} />
                    </div>
                 </div>
              </div>
           </div>
           
           <button
             type="submit"
             disabled={loading || !food}
             className="w-full py-5 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-[24px] font-bold text-lg hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-xl shadow-violet-200 mt-4"
           >
             {loading ? <Loader2 className="animate-spin" /> : <><Zap size={20} fill="currentColor" /> Analyze Impact</>}
           </button>
        </form>
      )}

      {mode === 'camera' && (
         <div className="space-y-6 px-2">
            {!selectedImage ? (
               <div 
                 onClick={() => fileInputRef.current?.click()}
                 className="h-64 border-2 border-dashed border-violet-200 rounded-[32px] flex flex-col items-center justify-center text-slate-400 cursor-pointer hover:bg-violet-50/50 hover:border-violet-300 transition-all bg-white group"
               >
                  <Camera size={48} className="mb-4 text-violet-300 group-hover:text-violet-400 transition-colors" />
                  <span className="font-bold text-slate-500 group-hover:text-violet-600">Tap to Scan Food</span>
                  <input type="file" ref={fileInputRef} accept="image/*" className="hidden" onChange={handleImageSelect} />
               </div>
            ) : (
               <div className="relative rounded-[32px] overflow-hidden shadow-xl h-64 border border-slate-200">
                  <img src={selectedImage} alt="Preview" className="w-full h-full object-cover" />
                  {!prediction && (
                     <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[2px]">
                        <button 
                          onClick={handleAnalyzeImage}
                          className="bg-white text-violet-700 px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:scale-105 transition-transform shadow-xl"
                        >
                           {loading ? <Loader2 className="animate-spin" /> : <><Sparkles size={18} /> Analyze</>}
                        </button>
                     </div>
                  )}
                  <button onClick={() => { setSelectedImage(null); setPrediction(null); }} className="absolute top-4 left-4 p-2 bg-white/80 text-slate-700 rounded-full backdrop-blur-md shadow-sm">
                     <ArrowLeft size={20} />
                  </button>
               </div>
            )}
         </div>
      )}

      {prediction && (
        <div className="mt-8 space-y-5 px-2 pb-10 animate-fade-in-up">
           <div className={`p-6 rounded-[24px] border ${
              prediction.riskLevel === 'High' ? 'bg-red-50 border-red-200 text-red-700' :
              prediction.riskLevel === 'Medium' ? 'bg-orange-50 border-orange-200 text-orange-700' :
              'bg-emerald-50 border-emerald-200 text-emerald-700'
           }`}>
              <div className="flex justify-between items-center mb-2">
                 <span className="font-black text-xl uppercase tracking-wide">{prediction.riskLevel} Risk</span>
                 <span className="font-bold opacity-80">{prediction.spikeProbability}% Prob.</span>
              </div>
              <p className="opacity-90 leading-relaxed text-sm font-medium">{prediction.explanation}</p>
           </div>
           
           {prediction.predictedCurve && (
              <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm">
                 <div className="flex items-center gap-2 mb-4 text-violet-400">
                    <TrendingUp size={16} />
                    <h4 className="font-bold text-sm uppercase tracking-wider">Projected Response</h4>
                 </div>
                 <div className="h-40">
                    <GlucoseChart data={prediction.predictedCurve} />
                 </div>
              </div>
           )}

           <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm">
              <h4 className="font-bold text-violet-600 mb-2 uppercase tracking-wider text-xs">Recommendation</h4>
              <p className="text-slate-600 leading-relaxed">{prediction.alternativeSuggestion}</p>
           </div>
        </div>
      )}
    </div>
  );
};

export default FoodAnalyzer;