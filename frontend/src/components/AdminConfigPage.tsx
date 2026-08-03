import React, { useState, useEffect } from 'react';
import { useSemester } from '../context/SemesterContext';
import { Card } from '../../@/components/ui/card';
import { Button } from '../../@/components/ui/button';
import { Settings, Save, RotateCcw, CheckCircle2 } from 'lucide-react';

interface WeightConfig {
  gpa: number;
  seniority: number;
  experience: number;
  keywords: number;
  professor_preference: number;
  enable_schedule_conflict_check?: boolean;
}

const DEFAULT_WEIGHTS: WeightConfig = {
  gpa: 0,
  seniority: 0.2,
  experience: 0.8,
  keywords: 0.3,
  professor_preference: 0.5,
  enable_schedule_conflict_check: false
};

const AdminConfigPage: React.FC = () => {
  const { season, year } = useSemester();
  const semesterString = `${season.charAt(0).toUpperCase() + season.slice(1)} ${year}`;

  const [weights, setWeights] = useState<WeightConfig>(DEFAULT_WEIGHTS);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchConfig();
  }, [semesterString]);

  const fetchConfig = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`http://localhost:5002/api/admin/config?semester=${encodeURIComponent(semesterString)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.weights) {
          setWeights({
            gpa: data.weights.gpa ?? DEFAULT_WEIGHTS.gpa,
            seniority: data.weights.seniority ?? DEFAULT_WEIGHTS.seniority,
            experience: data.weights.experience ?? DEFAULT_WEIGHTS.experience,
            keywords: data.weights.keywords ?? DEFAULT_WEIGHTS.keywords,
            professor_preference: data.weights.professor_preference ?? DEFAULT_WEIGHTS.professor_preference,
            enable_schedule_conflict_check: data.weights.enable_schedule_conflict_check ?? DEFAULT_WEIGHTS.enable_schedule_conflict_check
          });
        }
      }
    } catch (err) {
      console.error('Error loading algorithm config:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleWeightChange = (key: keyof WeightConfig, value: number) => {
    setWeights(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('http://localhost:5002/api/admin/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          semester: semesterString,
          weights
        })
      });
      if (res.ok) {
        setMessage('Configuration saved successfully!');
        setTimeout(() => setMessage(null), 3000);
      } else {
        setMessage('Failed to save configuration');
      }
    } catch (err) {
      console.error('Error saving algorithm config:', err);
      setMessage('Error saving configuration');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setWeights(DEFAULT_WEIGHTS);
  };

  const numericWeights = [weights.gpa, weights.seniority, weights.experience, weights.keywords, weights.professor_preference];
  const totalWeight = numericWeights.reduce((acc, val) => acc + val, 0);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Settings className="w-7 h-7 text-indigo-600" />
            Algorithm Configuration
          </h1>
          <p className="text-gray-500 mt-1">
            Adjust matching heuristics and feature weights for <span className="font-semibold text-indigo-600">{semesterString}</span>
          </p>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={handleReset} className="flex items-center gap-1.5">
            <RotateCcw className="w-4 h-4" /> Reset Defaults
          </Button>
          <Button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white">
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Configuration'}
          </Button>
        </div>
      </div>

      {message && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-md flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          <span>{message}</span>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading settings...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-5 space-y-5 shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Matching Feature Weights</h2>

            {/* GPA Weight */}
            <div className="space-y-1">
              <div className="flex justify-between text-sm font-medium text-gray-700">
                <span>GPA Score Weight</span>
                <span className="text-indigo-600">{weights.gpa.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="2"
                step="0.05"
                value={weights.gpa}
                onChange={e => handleWeightChange('gpa', parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <p className="text-xs text-gray-500">Weight assigned to candidate cumulative GPA score.</p>
            </div>

            {/* Seniority Weight */}
            <div className="space-y-1">
              <div className="flex justify-between text-sm font-medium text-gray-700">
                <span>Seniority / Standing Weight</span>
                <span className="text-indigo-600">{weights.seniority.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="2"
                step="0.05"
                value={weights.seniority}
                onChange={e => handleWeightChange('seniority', parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <p className="text-xs text-gray-500">Weight for school year standing (Junior, Senior, Masters, Doctorate).</p>
            </div>

            {/* Experience Weight */}
            <div className="space-y-1">
              <div className="flex justify-between text-sm font-medium text-gray-700">
                <span>Prior Experience Weight</span>
                <span className="text-indigo-600">{weights.experience.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="2"
                step="0.05"
                value={weights.experience}
                onChange={e => handleWeightChange('experience', parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <p className="text-xs text-gray-500">Weight for candidates with prior TA/grader experience.</p>
            </div>

            {/* Keyword Matching Weight */}
            <div className="space-y-1">
              <div className="flex justify-between text-sm font-medium text-gray-700">
                <span>Resume Keywords Weight</span>
                <span className="text-indigo-600">{weights.keywords.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="2"
                step="0.05"
                value={weights.keywords}
                onChange={e => handleWeightChange('keywords', parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <p className="text-xs text-gray-500">Weight for resume skills matching section requirements.</p>
            </div>

            {/* Professor Preference Weight */}
            <div className="space-y-1">
              <div className="flex justify-between text-sm font-medium text-gray-700">
                <span>Professor Preference Weight</span>
                <span className="text-indigo-600">{weights.professor_preference.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="2"
                step="0.05"
                value={weights.professor_preference}
                onChange={e => handleWeightChange('professor_preference', parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <p className="text-xs text-gray-500">Weight for instructor explicit student recommendations (1st, 2nd, 3rd rank).</p>
            </div>

            {/* Schedule Conflict Toggle */}
            <div className="pt-3 border-t border-gray-200 flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-gray-800">Schedule Conflict Disqualification</span>
                <p className="text-xs text-gray-500">Disqualify candidates whose class schedule conflicts with section meeting times.</p>
              </div>
              <input
                type="checkbox"
                checked={weights.enable_schedule_conflict_check ?? false}
                onChange={e => setWeights(prev => ({ ...prev, enable_schedule_conflict_check: e.target.checked }))}
                className="w-5 h-5 text-indigo-600 rounded cursor-pointer accent-indigo-600"
              />
            </div>
          </Card>

          <Card className="p-5 space-y-4 shadow-sm border border-gray-200 flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Matching Summary & Proportions</h2>
              
              <div className="mt-4 space-y-3">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Total Weights Combined:</span>
                  <span className="font-semibold text-gray-900">{totalWeight.toFixed(2)}</span>
                </div>

                <div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden flex">
                  {totalWeight > 0 ? (
                    <>
                      <div style={{ width: `${(weights.gpa / totalWeight) * 100}%` }} className="bg-blue-500" title="GPA" />
                      <div style={{ width: `${(weights.seniority / totalWeight) * 100}%` }} className="bg-purple-500" title="Seniority" />
                      <div style={{ width: `${(weights.experience / totalWeight) * 100}%` }} className="bg-emerald-500" title="Experience" />
                      <div style={{ width: `${(weights.keywords / totalWeight) * 100}%` }} className="bg-amber-500" title="Keywords" />
                      <div style={{ width: `${(weights.professor_preference / totalWeight) * 100}%` }} className="bg-indigo-500" title="Prof Pref" />
                    </>
                  ) : (
                    <div className="w-full bg-gray-300" />
                  )}
                </div>

                <ul className="text-xs space-y-2 text-gray-600 pt-2">
                  <li className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-blue-500" />
                    <span>GPA: {totalWeight > 0 ? Math.round((weights.gpa / totalWeight) * 100) : 0}%</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-purple-500" />
                    <span>Seniority: {totalWeight > 0 ? Math.round((weights.seniority / totalWeight) * 100) : 0}%</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-emerald-500" />
                    <span>Experience: {totalWeight > 0 ? Math.round((weights.experience / totalWeight) * 100) : 0}%</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-amber-500" />
                    <span>Keywords: {totalWeight > 0 ? Math.round((weights.keywords / totalWeight) * 100) : 0}%</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-indigo-500" />
                    <span>Professor Preferences: {totalWeight > 0 ? Math.round((weights.professor_preference / totalWeight) * 100) : 0}%</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-md text-xs text-gray-600 space-y-1 border border-gray-200">
              <span className="font-semibold text-gray-800">Matching Engine Note:</span>
              <p>
                Section assignments run globally via Hungarian Maximum Weight Bipartite Matching.
                {weights.enable_schedule_conflict_check ? (
                  <span className="text-emerald-700 font-medium"> Schedule conflict check is ENABLED.</span>
                ) : (
                  <span className="text-amber-700 font-medium"> Schedule conflict check is DISABLED (default).</span>
                )}
              </p>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AdminConfigPage;
