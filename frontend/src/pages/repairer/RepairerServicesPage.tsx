import React, { useState, useEffect } from 'react';
import { dataStore } from '../../services/dataStore';
import { RepairCategory, RepairerProfile } from '../../types';
import { RepairerNavTabs } from '../../components/repairer/RepairerNavTabs';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Layers, Plus, X, CheckCircle2 } from 'lucide-react';

export const RepairerServicesPage: React.FC = () => {
  const [categories, setCategories] = useState<RepairCategory[]>([]);
  const [profile, setProfile] = useState<RepairerProfile | null>(null);
  const [selectedCatIds, setSelectedCatIds] = useState<number[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [cats, reps] = await Promise.all([
      dataStore.getCategories(),
      dataStore.getRepairers(),
    ]);
    setCategories(cats);
    const p = reps[0];
    if (p) {
      setProfile(p);
      setSelectedCatIds(p.categories.map(c => c.id));
      setSkills(p.skills || []);
    }
  };

  const toggleCategory = (catId: number) => {
    setSelectedCatIds(prev =>
      prev.includes(catId) ? prev.filter(id => id !== catId) : [...prev, catId]
    );
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    if (!skills.includes(newSkill.trim())) {
      setSkills(prev => [...prev, newSkill.trim()]);
    }
    setNewSkill('');
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(prev => prev.filter(s => s !== skillToRemove));
  };

  const handleSave = () => {
    if (profile) {
      profile.skills = skills;
      profile.categories = categories.filter(c => selectedCatIds.includes(c.id));
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#242721] tracking-tight">Services & Specialist Skills</h1>
          <p className="text-xs text-[#64685E]">
            Choose the categories of appliances and items you accept, and showcase specialized trade competencies
          </p>
        </div>
        <Button variant="primary" onClick={handleSave}>
          Save Skills & Categories
        </Button>
      </div>

      <RepairerNavTabs />

      {savedSuccess && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>Services and specialties updated successfully!</span>
        </div>
      )}

      {/* Category Selection */}
      <Card className="space-y-4">
        <div>
          <h3 className="text-sm font-bold text-[#242721]">Active Repair Categories</h3>
          <p className="text-xs text-[#64685E]">Select all categories your workshop services:</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {categories.map((c) => {
            const isSelected = selectedCatIds.includes(c.id);
            return (
              <div
                key={c.id}
                onClick={() => toggleCategory(c.id)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                  isSelected
                    ? 'bg-[#E2EF9E]/30 border-[#53564E] text-[#242721]'
                    : 'bg-[#F7F8F5] border-[#E2E5DC] text-[#64685E] hover:border-[#C8CCC1]'
                }`}
              >
                <div>
                  <span className="text-xs font-bold block">{c.name}</span>
                  <span className="text-[10px] text-[#8E9287] line-clamp-1">{c.description}</span>
                </div>
                <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${isSelected ? 'bg-[#53564E] border-[#53564E]' : 'border-[#C8CCC1]'}`}>
                  {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-[#E2EF9E]" />}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Skills Badges */}
      <Card className="space-y-4">
        <div>
          <h3 className="text-sm font-bold text-[#242721]">Specialist Skills & Component Certifications</h3>
          <p className="text-xs text-[#64685E]">Add tags such as "SMD Micro-soldering", "Inverter PCB", "Copper Rewinding", etc.</p>
        </div>

        <form onSubmit={handleAddSkill} className="flex gap-2">
          <input
            type="text"
            placeholder="Add new skill..."
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            className="flex-1 text-xs p-2.5 rounded-xl bg-[#F0F1EB] border border-transparent focus:border-[#53564E] focus:bg-white focus:outline-none text-[#242721]"
          />
          <Button type="submit" variant="outline" size="sm" icon={<Plus className="w-3.5 h-3.5" />}>
            Add Skill
          </Button>
        </form>

        <div className="flex flex-wrap gap-2 pt-2">
          {skills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-[#F0F1EB] text-[#53564E] border border-[#E2E5DC]"
            >
              <span>{skill}</span>
              <button
                type="button"
                onClick={() => handleRemoveSkill(skill)}
                className="text-[#8E9287] hover:text-rose-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      </Card>
    </div>
  );
};
