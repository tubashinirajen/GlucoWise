import React, { useState, useRef, useEffect } from 'react';
import { UserProfile, Medication } from '../types';
import { ArrowLeft, Save, User, Camera, Plus, Trash2, Bell, X, Check, Heart, ShieldAlert } from 'lucide-react';

interface ProfilePageProps {
  user: UserProfile;
  onSave: (updatedUser: UserProfile) => void;
  onBack: () => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ user, onSave, onBack }) => {
  const [formData, setFormData] = useState<UserProfile>({
    ...user,
    medications: user.medications || []
  });
  
  // Medication State
  const [isAddingMed, setIsAddingMed] = useState(false);
  const [newMed, setNewMed] = useState<Partial<Medication>>({
    name: '',
    dosage: '',
    frequency: 'daily',
    reminderTime: '09:00',
    reminderEnabled: true
  });

  // Cropper State
  const [isCropping, setIsCropping] = useState(false);
  const [tempImage, setTempImage] = useState<string | null>(null);
  const [cropScale, setCropScale] = useState(1);
  const [cropPos, setCropPos] = useState({ x: 0, y: 0 });
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (key: keyof UserProfile, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const reader = new FileReader();
      reader.onload = () => {
        setTempImage(reader.result as string);
        setIsCropping(true);
        setCropScale(1);
        setCropPos({ x: 0, y: 0 });
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const performCrop = () => {
    if (!imageRef.current || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const image = imageRef.current;
    
    // Set canvas size (final output size)
    const size = 300;
    canvas.width = size;
    canvas.height = size;
    
    if (ctx) {
      // Clear
      ctx.clearRect(0, 0, size, size);
      
      // Draw circular mask
      ctx.beginPath();
      ctx.arc(size/2, size/2, size/2, 0, Math.PI * 2);
      ctx.clip();
      
      // Draw image transformed
      const scale = cropScale;
      // Center of image
      const imgCenterX = image.naturalWidth / 2;
      const imgCenterY = image.naturalHeight / 2;
      
      // We map the cropPos (relative visual offset) to the canvas drawing
      // If scale is 1, image fits width or height fully.
      // Logic: drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh)
      // Simpler approach: translate context
      
      ctx.translate(size/2 + cropPos.x, size/2 + cropPos.y);
      ctx.scale(scale, scale);
      ctx.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2); // Center image on origin
      
      const croppedUrl = canvas.toDataURL('image/png');
      handleChange('profilePicture', croppedUrl);
      setIsCropping(false);
      setTempImage(null);
    }
  };

  const handleAddMedication = () => {
    if (newMed.name) {
      const med: Medication = {
        id: Date.now().toString(),
        name: newMed.name!,
        dosage: newMed.dosage || '',
        frequency: newMed.frequency as any,
        reminderTime: newMed.reminderTime,
        reminderEnabled: newMed.reminderEnabled || false
      };
      handleChange('medications', [...formData.medications, med]);
      setIsAddingMed(false);
      setNewMed({ name: '', dosage: '', frequency: 'daily', reminderTime: '09:00', reminderEnabled: true });
    }
  };

  const removeMedication = (id: string) => {
    handleChange('medications', formData.medications.filter(m => m.id !== id));
  };

  const renderCropper = () => (
    <div className="fixed inset-0 z-50 bg-black/80 flex flex-col items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 w-full max-w-sm">
        <h3 className="text-lg font-bold text-center mb-4">Adjust Photo</h3>
        <div className="relative w-64 h-64 mx-auto mb-6 bg-slate-100 rounded-full overflow-hidden border-4 border-teal-500 shadow-xl touch-none">
          {tempImage && (
             <img 
               ref={imageRef}
               src={tempImage} 
               className="absolute max-w-none origin-center cursor-move"
               style={{
                 transform: `translate(-50%, -50%) translate(${cropPos.x}px, ${cropPos.y}px) scale(${cropScale})`,
                 left: '50%',
                 top: '50%'
               }}
               onMouseDown={(e) => {
                 const startX = e.clientX - cropPos.x;
                 const startY = e.clientY - cropPos.y;
                 const onMove = (mv: MouseEvent) => setCropPos({ x: mv.clientX - startX, y: mv.clientY - startY });
                 const onUp = () => {
                    window.removeEventListener('mousemove', onMove);
                    window.removeEventListener('mouseup', onUp);
                 };
                 window.addEventListener('mousemove', onMove);
                 window.addEventListener('mouseup', onUp);
               }}
               draggable={false}
             />
          )}
        </div>
        
        <div className="space-y-4">
           <div className="flex items-center gap-2">
             <span className="text-xs font-bold text-slate-400">Zoom</span>
             <input 
                type="range" 
                min="0.5" 
                max="3" 
                step="0.1" 
                value={cropScale}
                onChange={(e) => setCropScale(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
             />
           </div>
           
           <div className="flex gap-3">
              <button onClick={() => setIsCropping(false)} className="flex-1 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl">Cancel</button>
              <button onClick={performCrop} className="flex-1 py-3 bg-teal-600 text-white font-bold rounded-xl">Apply</button>
           </div>
        </div>
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );

  return (
    <div className="h-full bg-slate-50 flex flex-col relative">
      {isCropping && renderCropper()}
      
      <div className="p-6 pb-2 border-b border-slate-200 bg-white sticky top-0 z-10 flex items-center justify-between">
        <div className="flex items-center gap-4">
            <button onClick={onBack} className="p-2 bg-slate-50 border border-slate-200 text-slate-700 rounded-full hover:bg-slate-100 transition-colors">
                <ArrowLeft size={20} />
            </button>
            <h1 className="text-2xl font-black text-slate-900">Profile</h1>
        </div>
        <button 
            onClick={() => onSave(formData)}
            className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-full font-bold text-sm shadow-lg shadow-teal-600/20 hover:scale-105 transition-transform"
        >
            <Save size={16} /> Save
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto hide-scrollbar p-6 space-y-8 pb-32">
          
          {/* Photo Section */}
          <div className="flex flex-col items-center">
             <div className="relative group">
                <div className="w-32 h-32 rounded-full bg-white flex items-center justify-center border-4 border-white shadow-xl overflow-hidden">
                    {formData.profilePicture ? (
                    <img src={formData.profilePicture} className="w-full h-full object-cover" />
                    ) : (
                    <User size={48} className="text-slate-300" />
                    )}
                </div>
                <button 
                   onClick={() => fileInputRef.current?.click()}
                   className="absolute bottom-1 right-1 p-3 bg-slate-900 text-white rounded-full shadow-lg hover:scale-110 transition-transform"
                >
                   <Camera size={18} />
                </button>
                <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/*" className="hidden" />
             </div>
             <p className="mt-3 text-sm text-slate-400 font-medium">Tap icon to change photo</p>
          </div>

          {/* Details Section */}
          <section className="space-y-4">
             <h3 className="font-black text-slate-900 text-lg flex items-center gap-2">
                <User size={20} className="text-teal-600" /> Personal Details
             </h3>
             <div className="grid grid-cols-1 gap-4">
                <div>
                   <label className="text-xs font-bold text-slate-400 uppercase ml-2 mb-1 block">Full Name</label>
                   <input 
                      value={formData.name} 
                      onChange={(e) => handleChange('name', e.target.value)}
                      className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-teal-100 outline-none"
                   />
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="text-xs font-bold text-slate-400 uppercase ml-2 mb-1 block">Age</label>
                        <input 
                            type="number"
                            value={formData.age} 
                            onChange={(e) => handleChange('age', parseInt(e.target.value))}
                            className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-teal-100 outline-none"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-400 uppercase ml-2 mb-1 block">Weight (kg)</label>
                        <input 
                            value={formData.weight || ''} 
                            onChange={(e) => handleChange('weight', e.target.value)}
                            className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-teal-100 outline-none"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-400 uppercase ml-2 mb-1 block">Height (cm)</label>
                        <input 
                            value={formData.height || ''} 
                            onChange={(e) => handleChange('height', e.target.value)}
                            className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-teal-100 outline-none"
                        />
                    </div>
                </div>
             </div>
          </section>

          {/* Medical History */}
          <section className="space-y-4">
             <h3 className="font-black text-slate-900 text-lg flex items-center gap-2">
                <Heart size={20} className="text-red-500" /> Medical History
             </h3>
             <textarea 
                value={formData.medicalHistory || ''}
                onChange={(e) => handleChange('medicalHistory', e.target.value)}
                placeholder="List conditions, allergies, or previous surgeries..."
                className="w-full p-4 bg-white border border-slate-200 rounded-2xl text-slate-900 font-medium focus:ring-2 focus:ring-teal-100 outline-none min-h-[120px] resize-none"
             />
          </section>

          {/* Medications */}
          <section className="space-y-4">
             <div className="flex justify-between items-center">
                <h3 className="font-black text-slate-900 text-lg flex items-center gap-2">
                   <Bell size={20} className="text-amber-500" /> Medications
                </h3>
                <button onClick={() => setIsAddingMed(true)} className="w-8 h-8 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center hover:bg-teal-100">
                   <Plus size={18} />
                </button>
             </div>

             {isAddingMed && (
                <div className="bg-slate-100 p-4 rounded-2xl border border-slate-200 space-y-3 animate-fade-in-up">
                   <input 
                      placeholder="Medication Name"
                      value={newMed.name}
                      onChange={(e) => setNewMed({...newMed, name: e.target.value})}
                      className="w-full p-3 bg-white rounded-xl border border-slate-200 text-sm font-bold"
                   />
                   <div className="flex gap-2">
                      <input 
                         placeholder="Dosage (e.g. 500mg)"
                         value={newMed.dosage}
                         onChange={(e) => setNewMed({...newMed, dosage: e.target.value})}
                         className="flex-1 p-3 bg-white rounded-xl border border-slate-200 text-sm"
                      />
                      <select 
                         value={newMed.frequency}
                         onChange={(e) => setNewMed({...newMed, frequency: e.target.value as any})}
                         className="flex-1 p-3 bg-white rounded-xl border border-slate-200 text-sm"
                      >
                         <option value="daily">Daily</option>
                         <option value="twice_daily">2x Daily</option>
                         <option value="weekly">Weekly</option>
                         <option value="as_needed">As Needed</option>
                      </select>
                   </div>
                   <div className="flex items-center gap-2">
                       <input 
                          type="time" 
                          value={newMed.reminderTime}
                          onChange={(e) => setNewMed({...newMed, reminderTime: e.target.value})}
                          className="p-3 bg-white rounded-xl border border-slate-200 text-sm font-bold"
                       />
                       <label className="flex items-center gap-2 text-sm text-slate-600 font-medium ml-2 cursor-pointer select-none">
                          <input 
                            type="checkbox" 
                            checked={newMed.reminderEnabled}
                            onChange={(e) => setNewMed({...newMed, reminderEnabled: e.target.checked})}
                            className="w-5 h-5 rounded text-teal-600 focus:ring-teal-500"
                          />
                          Enable Reminder
                       </label>
                   </div>
                   <div className="flex gap-2 pt-2">
                      <button onClick={handleAddMedication} className="flex-1 bg-slate-900 text-white py-2 rounded-xl font-bold text-sm">Add</button>
                      <button onClick={() => setIsAddingMed(false)} className="px-4 bg-white border border-slate-200 text-slate-500 py-2 rounded-xl font-bold text-sm">Cancel</button>
                   </div>
                </div>
             )}

             <div className="space-y-2">
                {formData.medications.length === 0 && !isAddingMed && (
                   <p className="text-slate-400 text-sm text-center py-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200">No medications listed.</p>
                )}
                {formData.medications.map((med) => (
                   <div key={med.id} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between shadow-sm">
                      <div>
                         <div className="font-bold text-slate-900">{med.name} <span className="text-slate-400 text-xs font-normal ml-1">{med.dosage}</span></div>
                         <div className="text-xs text-slate-500 font-medium mt-1 flex items-center gap-2">
                            <span className="capitalize">{med.frequency.replace('_', ' ')}</span>
                            {med.reminderEnabled && (
                               <span className="flex items-center gap-1 text-teal-600 bg-teal-50 px-2 py-0.5 rounded-md">
                                  <Bell size={10} /> {med.reminderTime}
                               </span>
                            )}
                         </div>
                      </div>
                      <button onClick={() => removeMedication(med.id)} className="text-slate-300 hover:text-red-500 transition-colors p-2">
                         <Trash2 size={18} />
                      </button>
                   </div>
                ))}
             </div>
          </section>

          {/* Caregiver Section */}
          <section className="bg-indigo-50 p-6 rounded-3xl border border-indigo-100 space-y-4">
             <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-indigo-100 rounded-xl text-indigo-600">
                   <ShieldAlert size={24} />
                </div>
                <div>
                   <h3 className="font-black text-indigo-900 text-lg">Caregiver Alert</h3>
                   <p className="text-indigo-600/80 text-xs font-medium">Emergency contact settings</p>
                </div>
             </div>
             
             <div className="space-y-3">
                <input 
                   placeholder="Caregiver Name"
                   value={formData.caregiverName || ''}
                   onChange={(e) => handleChange('caregiverName', e.target.value)}
                   className="w-full p-4 bg-white/80 border border-white rounded-2xl text-indigo-900 placeholder:text-indigo-300 font-bold outline-none focus:ring-2 focus:ring-indigo-200"
                />
                <input 
                   placeholder="Caregiver Email"
                   type="email"
                   value={formData.caregiverEmail || ''}
                   onChange={(e) => handleChange('caregiverEmail', e.target.value)}
                   className="w-full p-4 bg-white/80 border border-white rounded-2xl text-indigo-900 placeholder:text-indigo-300 font-bold outline-none focus:ring-2 focus:ring-indigo-200"
                />
             </div>
             
             <div className="flex items-start gap-2 text-xs text-indigo-700 bg-white/50 p-3 rounded-xl">
                <Check size={14} className="mt-0.5 shrink-0" />
                <span className="font-medium leading-relaxed">
                   Caregiver will be automatically alerted via email when your glucose levels spike dangerously high or drop too low.
                </span>
             </div>
          </section>

      </div>
    </div>
  );
};

export default ProfilePage;