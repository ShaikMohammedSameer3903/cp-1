import React, { useState, useEffect } from 'react';
import { Sparkles, CheckCircle2, DollarSign, Zap, Globe, Shield, ArrowRight, Cpu, Cloud, Database } from 'lucide-react';
import AnimatedPage from '../components/layout/AnimatedPage';

export default function SmartCloudRecommendation() {
  const [params, setParams] = useState({
    applicationType: 'Web Service',
    budgetMonthly: 500,
    performancePriority: 'High Performance',
    availabilityTarget: 99.99,
    region: 'us-east',
    trafficPattern: 'Variable Spike'
  });

  const [recommendation, setRecommendation] = useState<{
    recommendedCloud: string;
    providerName: string;
    recommendedService: string;
    confidenceScore: number;
    estimatedMonthlyCost: number;
    estimatedSavingsPct: number;
    performanceGainPct: number;
    reasons: string[];
    breakdown: { azureScore: number; awsScore: number; gcpScore: number };
  } | null>(null);

  const [loading, setLoading] = useState(false);

  const handleEvaluate = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/recommendations/evaluate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify(params)
      });
      const data = await res.json();
      if (data.success) {
        setRecommendation(data.data);
      }
    } catch (err) {
      console.error('Error evaluating cloud recommendation:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleEvaluate();
  }, []);

  return (
    <AnimatedPage>
      <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
              <Sparkles className="w-7 h-7 text-amber-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Cloud Recommendations</h1>
              <p className="text-slate-500 text-sm">
                AI & empirical decision engine recommending the optimal cloud target (Azure, AWS, or GCP).
              </p>
            </div>
          </div>
        </div>

        {/* Input Form & Output Result Split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Workload Parameter Input Controls */}
          <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900">Workload Parameters</h2>

            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Application Type</label>
                <select
                  value={params.applicationType}
                  onChange={e => setParams({ ...params, applicationType: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                >
                  <option value="Web Service">Microservice / Web API</option>
                  <option value="AI Engine">AI / ML Inference Pipeline</option>
                  <option value="Data Batch">Data Processing / ETL</option>
                  <option value="E-Commerce">E-Commerce Transactional System</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Monthly Budget Limit ($)</label>
                <input
                  type="number"
                  value={params.budgetMonthly}
                  onChange={e => setParams({ ...params, budgetMonthly: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Traffic Pattern</label>
                <select
                  value={params.trafficPattern}
                  onChange={e => setParams({ ...params, trafficPattern: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                >
                  <option value="Variable Spike">Variable Spike / Autoscaling</option>
                  <option value="Steady State">Steady State Constant</option>
                  <option value="Serverless">Serverless On-Demand</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Performance Priority</label>
                <select
                  value={params.performancePriority}
                  onChange={e => setParams({ ...params, performancePriority: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                >
                  <option value="High Performance">Ultra Low Latency</option>
                  <option value="Balanced">Balanced Cost & Performance</option>
                  <option value="Cost Optimized">Maximum Cost Savings</option>
                </select>
              </div>

              <button
                onClick={handleEvaluate}
                disabled={loading}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm transition mt-2"
              >
                {loading ? 'Evaluating Cloud Providers...' : 'Generate Recommendation'}
              </button>
            </div>
          </div>

          {/* Recommendation Output Display */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            {recommendation ? (
              <>
                <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-50 via-blue-50 to-indigo-50 border border-emerald-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full border border-emerald-200 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> Recommended Winner: {recommendation.recommendedCloud}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">Confidence: {recommendation.confidenceScore}%</span>
                  </div>

                  <h2 className="text-2xl font-extrabold text-slate-900">{recommendation.providerName}</h2>
                  <p className="text-sm text-blue-700 font-semibold">{recommendation.recommendedService}</p>

                  <div className="grid grid-cols-3 gap-3 pt-2 text-xs">
                    <div className="p-3 bg-white rounded-xl border border-slate-200">
                      <span className="text-slate-500 block">Est. Cost</span>
                      <span className="text-base font-bold text-emerald-600">${recommendation.estimatedMonthlyCost}/mo</span>
                    </div>
                    <div className="p-3 bg-white rounded-xl border border-slate-200">
                      <span className="text-slate-500 block">Cost Savings</span>
                      <span className="text-base font-bold text-amber-600">+{recommendation.estimatedSavingsPct}%</span>
                    </div>
                    <div className="p-3 bg-white rounded-xl border border-slate-200">
                      <span className="text-slate-500 block">Speed Gain</span>
                      <span className="text-base font-bold text-indigo-600">+{recommendation.performanceGainPct}%</span>
                    </div>
                  </div>
                </div>

                {/* Architectural Explanation */}
                <div className="space-y-3">
                  <h3 className="text-base font-bold text-slate-900">Why this provider is better:</h3>
                  <div className="space-y-2">
                    {recommendation.reasons.map((reason, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-800">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{reason}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="p-12 text-center text-slate-500">Evaluating optimal cloud provider...</div>
            )}
          </div>
        </div>
      </div>
    </AnimatedPage>
  );
}
