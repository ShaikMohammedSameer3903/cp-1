import React, { useState, useEffect } from 'react';
import { Terminal, CheckCircle2, XCircle, Download, RefreshCw, Cpu, Server, ShieldCheck, AlertTriangle } from 'lucide-react';

interface ToolStatus {
  toolName: string;
  status: 'INSTALLED' | 'MISSING' | 'ERROR';
  version: string | null;
  downloadUrl: string;
  installCommand: string;
  verificationCommand: string;
}

interface EnvStatus {
  key: string;
  value: string;
  isPresent: boolean;
  status: string;
  description: string;
  exampleValue: string;
  howToCreate: string;
  docLink: string;
}

export const InstallationWizard: React.FC = () => {
  const [tools, setTools] = useState<ToolStatus[]>([]);
  const [envVars, setEnvVars] = useState<EnvStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTool, setSelectedTool] = useState<ToolStatus | null>(null);
  const [tab, setTab] = useState<'tools' | 'env'>('tools');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [toolsRes, envRes] = await Promise.all([
        fetch('/api/system/tools'),
        fetch('/api/env/status')
      ]);

      if (toolsRes.ok) {
        const data = await toolsRes.json();
        setTools(data.tools || []);
      }
      if (envRes.ok) {
        const data = await envRes.json();
        setEnvVars(data.variables || []);
      }
    } catch (err) {
      console.error('Failed to load system diagnostics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const installedCount = tools.filter(t => t.status === 'INSTALLED').length;
  const validEnvCount = envVars.filter(e => e.isPresent || e.status === 'VALID').length;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl text-slate-100 max-w-6xl mx-auto my-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-600/20 text-blue-400 rounded-lg border border-blue-500/30">
              <Terminal className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Platform System & Environment Diagnostic Wizard</h2>
              <p className="text-sm text-slate-400">Production-grade verification of host CLI tools, cloud SDKs, and environment configurations.</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg border border-slate-700 transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Re-scan System
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 my-6 border-b border-slate-800">
        <button
          onClick={() => setTab('tools')}
          className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition ${
            tab === 'tools'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Cpu className="w-4 h-4" />
          CLI Tools Diagnostic ({installedCount}/{tools.length})
        </button>
        <button
          onClick={() => setTab('env')}
          className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition ${
            tab === 'env'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Server className="w-4 h-4" />
          Environment Variables ({validEnvCount}/{envVars.length})
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="py-16 text-center text-slate-400">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-3 text-blue-500" />
          <p>Scanning host environment and verifying system binaries...</p>
        </div>
      ) : tab === 'tools' ? (
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tools.map((tool) => {
              const isInstalled = tool.status === 'INSTALLED';
              return (
                <div
                  key={tool.toolName}
                  className={`p-4 rounded-xl border transition ${
                    isInstalled
                      ? 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                      : 'bg-amber-950/20 border-amber-500/30'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-bold text-white text-base">{tool.toolName}</span>
                    {isInstalled ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Installed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full">
                        <XCircle className="w-3.5 h-3.5" /> Missing
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-400 mb-3 truncate">
                    {isInstalled ? tool.version : 'Not detected on system PATH.'}
                  </p>

                  <div className="flex gap-2">
                    {!isInstalled && (
                      <button
                        onClick={() => setSelectedTool(tool)}
                        className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition"
                      >
                        <Download className="w-3.5 h-3.5" /> Setup Guide
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div>
          <div className="space-y-3">
            {envVars.map((env) => {
              const isOk = env.isPresent || env.status === 'VALID';
              return (
                <div
                  key={env.key}
                  className={`p-4 rounded-xl border flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                    isOk ? 'bg-slate-900/40 border-slate-800' : 'bg-red-950/20 border-red-500/30'
                  }`}
                >
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-blue-400 text-sm">{env.key}</span>
                      {isOk ? (
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded border border-emerald-500/20">Valid</span>
                      ) : (
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 bg-red-500/10 text-red-400 rounded border border-red-500/20">Missing</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-300">{env.description}</p>
                    <p className="text-[11px] text-slate-400 font-mono">Example: {env.exampleValue}</p>
                  </div>

                  {!isOk && (
                    <div className="text-right">
                      <a
                        href={env.docLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-blue-400 hover:underline"
                      >
                        Setup Documentation →
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tool Installation Setup Modal */}
      {selectedTool && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 max-w-lg w-full shadow-2xl text-slate-100">
            <div className="flex justify-between items-center pb-4 border-b border-slate-800 mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                Install {selectedTool.toolName}
              </h3>
              <button onClick={() => setSelectedTool(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="text-slate-400 font-semibold mb-1 block">Shell Installation Command:</label>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-blue-300 overflow-x-auto select-all">
                  {selectedTool.installCommand}
                </div>
              </div>

              <div>
                <label className="text-slate-400 font-semibold mb-1 block">Verification Command:</label>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-emerald-300 overflow-x-auto select-all">
                  {selectedTool.verificationCommand}
                </div>
              </div>

              <div className="pt-2">
                <a
                  href={selectedTool.downloadUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg transition"
                >
                  <Download className="w-4 h-4" /> Download Official Installer
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstallationWizard;
