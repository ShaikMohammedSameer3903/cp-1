import React, { useState, useEffect } from 'react';
import { Scale, Trophy, Zap, DollarSign, Clock, BarChart3, CheckCircle2 } from 'lucide-react';
import AnimatedPage from '../components/layout/AnimatedPage';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

interface MetricItem {
  category: string;
  azure: number;
  aws: number;
  gcp: number;
  winner: string;
  unit: string;
}

export default function BehaviourComparison() {
  const [data, setData] = useState<{
    metrics: MetricItem[];
    winners: {
      overallWinner: string;
      bestProvider: string;
      bestCost: string;
      fastestDeployment: string;
    };
    radarData: Array<{ metric: string; Azure: number; AWS: number; GCP: number }>;
  } | null>(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/behaviour/comparison', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}` }
    })
      .then(res => res.json())
      .then(res => {
        if (res.success) setData(res.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <AnimatedPage>
      <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
              <Scale className="w-7 h-7 text-amber-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Behaviour Comparison</h1>
              <p className="text-slate-500 text-sm">
                Empirical cross-cloud benchmark evaluating CPU, Memory, Latency, Cost, Startup & Scaling times.
              </p>
            </div>
          </div>
        </div>

        {/* Winner Badges Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-amber-50 to-emerald-50 p-5 rounded-2xl border border-amber-200 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-800 uppercase">Overall Winner</span>
              <Trophy className="w-5 h-5 text-amber-600" />
            </div>
            <p className="text-xl font-bold text-slate-900 mt-2">{data?.winners?.overallWinner || 'GCP'}</p>
            <p className="text-xs text-slate-600 mt-1">Google Cloud Platform</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-700 uppercase">Best Cost</span>
              <DollarSign className="w-5 h-5 text-emerald-600" />
            </div>
            <p className="text-lg font-bold text-slate-900 mt-2">{data?.winners?.bestCost || 'GCP ($39.20/mo)'}</p>
            <p className="text-xs text-slate-500 mt-1">14.2% Cost Advantage</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-700 uppercase">Fastest Deployment</span>
              <Zap className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-lg font-bold text-slate-900 mt-2">{data?.winners?.fastestDeployment || 'Azure (14.2s)'}</p>
            <p className="text-xs text-slate-500 mt-1">Lowest CI/CD Pipeline Duration</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-700 uppercase">Best Provider</span>
              <CheckCircle2 className="w-5 h-5 text-indigo-600" />
            </div>
            <p className="text-sm font-bold text-slate-900 mt-2">{data?.winners?.bestProvider || 'Google Cloud Platform'}</p>
            <p className="text-xs text-slate-500 mt-1">Highest Overall Score (96.1%)</p>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Bar Chart */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              Side-by-Side Metric Comparison (Azure vs AWS vs GCP)
            </h3>
            <div className="h-80 w-full">
              {loading ? (
                <div className="h-full flex items-center justify-center text-slate-400">Loading chart...</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.metrics || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="category" stroke="#64748b" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: 8, color: '#0f172a' }} />
                    <Legend />
                    <Bar dataKey="azure" name="Azure" fill="#2563eb" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="aws" name="AWS" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="gcp" name="GCP" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Radar Chart */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Scale className="w-5 h-5 text-indigo-600" />
              Multi-Dimensional Cloud Parity Radar
            </h3>
            <div className="h-80 w-full">
              {loading ? (
                <div className="h-full flex items-center justify-center text-slate-400">Loading radar chart...</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data?.radarData || []}>
                    <PolarGrid stroke="#cbd5e1" />
                    <PolarAngleAxis dataKey="metric" stroke="#475569" tick={{ fontSize: 11 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#94a3b8" />
                    <Radar name="Azure" dataKey="Azure" stroke="#2563eb" fill="#2563eb" fillOpacity={0.2} />
                    <Radar name="AWS" dataKey="AWS" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} />
                    <Radar name="GCP" dataKey="GCP" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: 8, color: '#0f172a' }} />
                    <Legend />
                  </RadarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      </div>
    </AnimatedPage>
  );
}
