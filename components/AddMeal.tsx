import React, { useState } from 'react';
import { Meal } from '../types';
import { ArrowLeft, Save, ChevronDown } from 'lucide-react';

interface AddMealProps {
  onSave: (meal: Meal) => void;
  onCancel: () => void;
}

const AddMeal: React.FC<AddMealProps> = ({ onSave, onCancel }) => {
  const [name, setName] = useState('');
  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('snack');
  const [portion, setPortion] = useState('');
  const [unit, setUnit] = useState('grams');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    onSave({
       id: Date.now().toString(),
       name,
       type: mealType,
       calories: 200, // Mock default for manually added meals
       carbs: 20,     // Mock default
       time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
       ingredients: portion ? [{
           name,
           quantity: portion,
           unit
       }] : []
    });
  };

  return (
    <div className="h-full bg-slate-50 flex flex-col p-6">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onCancel} className="p-2 bg-white border border-slate-200 text-slate-700 rounded-full hover:bg-slate-50 shadow-sm">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-black text-slate-900">Add Meal</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
         {/* Meal Type Selector */}
         <div>
             <label className="text-xs font-bold text-slate-400 uppercase ml-2 mb-2 block">Meal Type</label>
             <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
                 {['Breakfast', 'Lunch', 'Dinner', 'Snack'].map(type => (
                     <button
                         key={type}
                         type="button"
                         onClick={() => setMealType(type.toLowerCase() as any)}
                         className={`px-4 py-3 rounded-2xl text-sm font-bold whitespace-nowrap transition-all border-2 ${
                             mealType === type.toLowerCase() 
                             ? 'bg-teal-600 border-teal-600 text-white shadow-lg shadow-teal-200' 
                             : 'bg-white border-transparent text-slate-500 hover:bg-teal-50'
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
               value={name}
               onChange={(e) => setName(e.target.value)}
               className="w-full p-5 bg-white border border-slate-200 rounded-2xl text-slate-900 font-bold text-lg outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 shadow-sm"
               placeholder="e.g. Avocado Toast"
            />
         </div>
         
         <div className="flex gap-3">
            <div className="flex-1">
               <label className="text-xs font-bold text-slate-400 uppercase ml-2 mb-2 block">Portion Size</label>
               <input
                  type="number"
                  placeholder="1"
                  className="w-full p-5 bg-white rounded-2xl border border-slate-200 text-slate-900 font-bold text-lg outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 shadow-sm"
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
                      className="w-full p-5 bg-white border border-slate-200 rounded-2xl font-bold text-slate-600 appearance-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none shadow-sm pr-10 h-[68px]"
                  >
                      {['grams', 'oz', 'cups', 'tbsp', 'tsp', 'piece', 'slice', 'ml'].map(u => (
                          <option key={u} value={u}>{u}</option>
                      ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                      <ChevronDown size={20} />
                  </div>
               </div>
            </div>
         </div>

         <button 
            type="submit"
            className="w-full py-4 bg-teal-600 text-white rounded-2xl font-bold text-lg hover:bg-teal-700 transition-all shadow-lg shadow-teal-600/20 flex items-center justify-center gap-2 mt-8"
         >
            <Save size={20} /> Save Meal
         </button>
      </form>
    </div>
  );
};

export default AddMeal;