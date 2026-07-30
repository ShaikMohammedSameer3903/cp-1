import React, { useState, useEffect } from 'react';
import { BarChart3, Layers, Cloud, Cpu, Database, Shield, DollarSign, Download, Filter } from 'lucide-react';
import AnimatedPage from '../components/layout/AnimatedPage';

interface DiffItem {
  category: string;
  azure: string;
  aws: string;
  gcp: string;
  pricing: string;
  deploymentBehaviour: string;
  recoveryBehaviour: string;
}

export default function InfrastructureDifferenceReport() {
  const [matrix, setMatrix] = useState<DiffItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('All');

  useEffect(() => {
    fetch('/api/infrastructure-difference/matrix', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) setMatrix(data.data || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filteredMatrix = activeCategory === 'All'
    ? matrix
    : matrix.filter(item => item.category.toLowerCase().includes(activeCategory.toLowerCase()));

  return (
    <AnimatedPage>
      <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
              <BarChart3 className="w-7 h-7 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Infrastructure Difference Report</h1>
              <p className="text-slate-500 text-sm">
                Architectural service mapping & behavioral differences across Azure, AWS, and GCP.
              </p>
            </div>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-2 bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
          {['All', 'Object Storage', 'Virtual Machines', 'Container Services', 'Networking', 'Identity', 'Databases', 'Security'].map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeCategory === cat
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Report Cards Grid */}
        {loading ? (
          <div className="p-12 text-center text-slate-500">Loading Infrastructure Difference Report...</div>
        ) : (
          <div className="space-y-6">
            {filteredMatrix.map((item, idx) => (
              <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Layers className="w-5 h-5 text-blue-600" />
                    {item.category}
                  </h3>
                  <span className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-mono rounded-full border border-slate-200">
                    Category #{idx + 1}
                  </span>
                </div>

                {/* 3 Clouds Service Mapping */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-blue-50/50 border border-blue-200 rounded-xl space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase text-blue-700">
                      <Cloud className="w-4 h-4" /> Azure Storage / Service
                    </div>
                    <p className="text-sm font-semibold text-slate-900">{item.azure}</p>
                  </div>

                  <div className="p-4 bg-amber-50/50 border border-amber-200 rounded-xl space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase text-amber-700">
                      <Cpu className="w-4 h-4" /> AWS Storage / Service
                    </div>
                    <p className="text-sm font-semibold text-slate-900">{item.aws}</p>
                  </div>

                  <div className="p-4 bg-emerald-50/50 border border-emerald-200 rounded-xl space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase text-emerald-700">
                      <Database className="w-4 h-4" /> GCP Storage / Service
                    </div>
                    <p className="text-sm font-semibold text-slate-900">{item.gcp}</p>
                  </div>
                </div>

                {/* Analysis Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="font-semibold text-blue-700 block mb-1">Pricing & Cost Difference</span>
                    <p className="text-slate-700">{item.pricing}</p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="font-semibold text-indigo-700 block mb-1">Deployment Behaviour</span>
                    <p className="text-slate-700">{item.deploymentBehaviour}</p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="font-semibold text-emerald-700 block mb-1">Recovery & Failover Behaviour</span>
                    <p className="text-slate-700">{item.recoveryBehaviour}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AnimatedPage>
  );
}
