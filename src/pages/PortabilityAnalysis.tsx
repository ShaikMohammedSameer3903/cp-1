import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, ShieldCheck, Cpu, Activity, Clock, Layers, RefreshCw, CheckCircle, AlertCircle, BarChart2 } from 'lucide-react';
import AnimatedPage from '../components/layout/AnimatedPage';

interface PortabilityMetric {
  metric: string;
  azure: string;
  aws: string;
  gcp: string;
  diff: string;
  severity: string;
}

export default function PortabilityAnalysis() {
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [data, setData] = useState<{
    scores: {
      portabilityScore: number;
      providerCompatibilityScore: number;
      performanceScore: number;
      deploymentConsistencyScore: number;
    };
    metricsComparison: PortabilityMetric[];
  } | null>(null);

  const fetchAnalysis = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/portability/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify({ applicationId: 'app-ecommerce-api' })
      });
      const result = await res.json();
      if (result.success) {
        setData(result.data);
      }
    } catch (err) {
      console.error('Error conducting portability analysis:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalysis();
  }, []);

  const handleRunEvaluation = async () => {
    setEvaluating(true);
    await fetchAnalysis();
    setEvaluating(false);
  };

  return (
    <AnimatedPage>
      <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-100">
              <ArrowRightLeft className="w-7 h-7 text-indigo-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Portability Analysis</h1>
              <p className="text-slate-500 text-sm">
                Evaluates infrastructure parity & cross-cloud leakage points across Azure, AWS, and GCP.
              </p>
            </div>
          </div>
          <button
            onClick={handleRunEvaluation}
            disabled={evaluating}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-sm transition disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${evaluating ? 'animate-spin' : ''}`} />
            Run Portability Evaluation
          </button>
        </div>

        {/* 4 Score KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Portability Score', score: data?.scores?.portabilityScore || 92.5, desc: 'Cross-cloud workload portability index' },
            { label: 'Provider Compatibility', score: data?.scores?.providerCompatibilityScore || 95.0, desc: 'API & Driver abstraction alignment' },
            { label: 'Performance Score', score: data?.scores?.performanceScore || 91.8, desc: 'Latency & throughput variance parity' },
            { label: 'Deployment Consistency', score: data?.scores?.deploymentConsistencyScore || 94.0, desc: 'Zero configuration drift rating' }
          ].map((card, idx) => (
            <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase">{card.label}</span>
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
              </div>
              <p className="text-3xl font-extrabold text-slate-900 mt-2 mb-1">{card.score}%</p>
              <p className="text-xs text-slate-500">{card.desc}</p>
              <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 h-full rounded-full" style={{ width: `${card.score}%` }} />
              </div>
            </div>
          ))}
        </div>

        {/* Detailed Comparative Grid Matrix */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-blue-600" />
            Infrastructure Abstraction Comparison Matrix
          </h3>

          {loading ? (
            <div className="p-8 text-center text-slate-500">Analyzing cloud infrastructure differences...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase bg-slate-50">
                    <th className="py-3 px-4">Metric / Parameter</th>
                    <th className="py-3 px-4 text-blue-700">Azure</th>
                    <th className="py-3 px-4 text-amber-700">AWS</th>
                    <th className="py-3 px-4 text-emerald-700">GCP</th>
                    <th className="py-3 px-4">Behavioral Difference</th>
                    <th className="py-3 px-4 text-right">Drift Risk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data?.metricsComparison?.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4 font-semibold text-slate-800">{row.metric}</td>
                      <td className="py-3 px-4 font-mono text-xs text-blue-700 font-semibold">{row.azure}</td>
                      <td className="py-3 px-4 font-mono text-xs text-amber-700 font-semibold">{row.aws}</td>
                      <td className="py-3 px-4 font-mono text-xs text-emerald-700 font-semibold">{row.gcp}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{row.diff}</td>
                      <td className="py-3 px-4 text-right">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          row.severity === 'None' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {row.severity}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AnimatedPage>
  );
}
