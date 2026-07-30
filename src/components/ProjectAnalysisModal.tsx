import React, { useState } from 'react';
import { FolderSearch, Code2, Server, Box, Layers, Play, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

interface AnalysisResult {
  projectPath: string;
  detectedFiles: string[];
  language: string;
  runtime: string;
  framework: string;
  buildCommand: string;
  startCommand: string;
  containerType: string;
  deploymentStrategy: string;
  hasDockerfile: boolean;
  hasDockerCompose: boolean;
  hasK8s: boolean;
  hasHelm: boolean;
}

interface ProjectAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete?: (result: AnalysisResult) => void;
}

export const ProjectAnalysisModal: React.FC<ProjectAnalysisModalProps> = ({
  isOpen,
  onClose,
  onImportComplete
}) => {
  const [projectPath, setProjectPath] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/projects/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectPath: projectPath.trim() || undefined })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || data.error || 'Failed to analyze project');
      }

      setResult(data.analysis);
      if (onImportComplete) {
        onImportComplete(data.analysis);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during project analysis.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-2xl w-full p-6 shadow-2xl text-slate-100">
        <div className="flex justify-between items-center pb-4 border-b border-slate-800 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/20 text-blue-400 rounded-lg border border-blue-500/30">
              <FolderSearch className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Import & Auto-Analyze Project</h3>
              <p className="text-xs text-slate-400">Detect framework, language, runtime, build, container, & deployment artifacts.</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">✕</button>
        </div>

        {/* Input */}
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Project Root Path (Leave blank for current workspace):
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. e:\cp-1\Azure-CloudOps or /home/user/my-app"
                value={projectPath}
                onChange={(e) => setProjectPath(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={handleAnalyze}
                disabled={loading}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-lg flex items-center gap-2 transition disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
                Analyze
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-4 bg-red-950/30 border border-red-500/30 rounded-xl mb-6 flex items-start gap-3 text-xs text-red-300">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-red-200">Analysis Error</p>
              <p>{error}</p>
            </div>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Analysis Complete
              </span>
              <span className="text-slate-400 font-mono">{result.projectPath}</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-slate-400 block mb-0.5 font-semibold">Framework</span>
                <span className="font-bold text-white text-sm flex items-center gap-1.5">
                  <Code2 className="w-4 h-4 text-blue-400" /> {result.framework}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block mb-0.5 font-semibold">Language & Runtime</span>
                <span className="font-bold text-white text-sm flex items-center gap-1.5">
                  <Server className="w-4 h-4 text-purple-400" /> {result.language} ({result.runtime})
                </span>
              </div>

              <div>
                <span className="text-slate-400 block mb-0.5 font-semibold">Build Command</span>
                <code className="bg-slate-900 px-2 py-1 rounded text-blue-300 font-mono block truncate">
                  {result.buildCommand}
                </code>
              </div>

              <div>
                <span className="text-slate-400 block mb-0.5 font-semibold">Start Command</span>
                <code className="bg-slate-900 px-2 py-1 rounded text-emerald-300 font-mono block truncate">
                  {result.startCommand}
                </code>
              </div>

              <div>
                <span className="text-slate-400 block mb-0.5 font-semibold">Container Type</span>
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Box className="w-4 h-4 text-amber-400" /> {result.containerType}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block mb-0.5 font-semibold">Deployment Strategy</span>
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-emerald-400" /> {result.deploymentStrategy}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800">
              <span className="text-slate-400 block mb-2 font-semibold">Detected Manifests & Artifacts:</span>
              <div className="flex flex-wrap gap-2">
                {result.detectedFiles.map((file) => (
                  <span
                    key={file}
                    className="px-2.5 py-1 bg-slate-900 border border-slate-700 text-slate-200 text-[11px] font-mono rounded-md"
                  >
                    ✓ {file}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectAnalysisModal;
