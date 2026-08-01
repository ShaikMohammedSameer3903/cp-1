import React, { useState } from 'react';
import {
  Layers, Cloud, Server, Cpu, Database, Shield, Terminal, CheckCircle2,
  AlertCircle, ChevronRight, ChevronLeft, Download, Box, Code2, HardDrive,
  Globe, Key, Lock, Settings, Sparkles
} from 'lucide-react';

export type DeploymentTypeCategory =
  | 'Docker' | 'Docker Compose' | 'Kubernetes' | 'Helm'
  | 'Azure App Service' | 'Azure Container Apps' | 'Azure Functions' | 'Azure Virtual Machine' | 'Azure Static Web Apps'
  | 'AWS ECS' | 'AWS EKS' | 'AWS EC2' | 'AWS Lambda' | 'AWS Elastic Beanstalk' | 'AWS App Runner'
  | 'Google Cloud Run' | 'Google Kubernetes Engine' | 'Google Compute Engine' | 'Google Cloud Functions' | 'Google App Engine'
  | 'Static Website' | 'Bare Metal' | 'On-Prem Kubernetes' | 'Serverless' | 'Microservice';

interface DynamicDeploymentWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (appData: any) => void;
  initialData?: any;
}

export const DynamicDeploymentWizard: React.FC<DynamicDeploymentWizardProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData
}) => {
  const [step, setStep] = useState<number>(1);
  const [deploymentType, setDeploymentType] = useState<DeploymentTypeCategory>(initialData?.deployment_type || 'Docker');

  // Common Fields
  const [name, setName] = useState(initialData?.name || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [version, setVersion] = useState(initialData?.version || '1.0.0');
  const [repositoryUrl, setRepositoryUrl] = useState(initialData?.repository_url || '');
  const [branch, setBranch] = useState(initialData?.branch || 'main');
  const [runtime, setRuntime] = useState(initialData?.runtime || 'Node.js 20.x');
  const [targetCloud, setTargetCloud] = useState<'azure' | 'aws' | 'gcp' | 'hybrid'>(initialData?.targetCloud || 'azure');
  const [region, setRegion] = useState(initialData?.region || 'eastus');
  const [owner, setOwner] = useState(initialData?.owner || 'Platform DevOps Team');
  const [environment, setEnvironment] = useState<'Development' | 'Testing' | 'Staging' | 'Production'>(initialData?.environment || 'Production');
  const [healthCheckUrl, setHealthCheckUrl] = useState(initialData?.healthCheckUrl || '/health');
  const [envVars, setEnvVars] = useState(initialData?.envVars ? Object.entries(initialData.envVars).map(([k, v]) => `${k}=${v}`).join('\n') : 'PORT=8080\nNODE_ENV=production');
  const [secrets, setSecrets] = useState(initialData?.secrets ? Object.entries(initialData.secrets).map(([k, v]) => `${k}=${v}`).join('\n') : 'DB_PASSWORD=secret');

  // Specific Adaptive Fields
  // Container fields
  const [containerImage, setContainerImage] = useState(initialData?.container_image || 'ghcr.io/cloudops/app:v1.0.0');
  const [dockerfile, setDockerfile] = useState(initialData?.specDetails?.dockerfile || 'Dockerfile');
  const [buildContext, setBuildContext] = useState(initialData?.specDetails?.buildContext || '.');
  const [registry, setRegistry] = useState(initialData?.specDetails?.registry || 'docker.io');
  const [ports, setPorts] = useState(initialData?.specDetails?.ports || '8080');

  // Docker Compose
  const [dockerComposeContent, setDockerComposeContent] = useState(initialData?.specDetails?.dockerComposeContent || 'version: "3.8"\nservices:\n  app:\n    image: node:20-alpine');

  // Kubernetes / Helm
  const [namespace, setNamespace] = useState(initialData?.specDetails?.namespace || 'production');
  const [replicas, setReplicas] = useState(initialData?.specDetails?.replicas || 3);
  const [helmChartRepo, setHelmChartRepo] = useState(initialData?.specDetails?.helmChartRepo || 'https://charts.bitnami.com/bitnami');
  const [releaseName, setReleaseName] = useState(initialData?.specDetails?.releaseName || 'app-release');

  // Virtual Machines (Azure VM, AWS EC2, GCP Compute Engine)
  const [vmName, setVmName] = useState(initialData?.specDetails?.vmName || 'vm-cloudops-01');
  const [vmImage, setVmImage] = useState(initialData?.specDetails?.vmImage || 'Ubuntu 22.04 LTS');
  const [vmSize, setVmSize] = useState(initialData?.specDetails?.vmSize || 'Standard_B2s');
  const [authMethod, setAuthMethod] = useState<'ssh' | 'password'>(initialData?.specDetails?.authMethod || 'ssh');
  const [sshPublicKey, setSshPublicKey] = useState(initialData?.specDetails?.sshPublicKey || 'ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQ...');
  const [resourceGroup, setResourceGroup] = useState(initialData?.specDetails?.resourceGroup || 'rg-cloudops-prod');
  const [vnetName, setVnetName] = useState(initialData?.specDetails?.vnetName || 'vnet-cloudops-eastus');
  const [subnetName, setSubnetName] = useState(initialData?.specDetails?.subnetName || 'subnet-app');

  // Azure App Service / Functions / Lambda
  const [appServicePlan, setAppServicePlan] = useState(initialData?.specDetails?.appServicePlan || 'asp-cloudops-p1v2');
  const [pricingTier, setPricingTier] = useState(initialData?.specDetails?.pricingTier || 'P1v2');
  const [functionHandler, setFunctionHandler] = useState(initialData?.specDetails?.functionHandler || 'index.handler');
  const [timeoutSec, setTimeoutSec] = useState(initialData?.specDetails?.timeoutSec || 30);
  const [memoryMb, setMemoryMb] = useState(initialData?.specDetails?.memoryMb || 512);

  // Static Website
  const [staticFramework, setStaticFramework] = useState(initialData?.specDetails?.staticFramework || 'React');
  const [buildCommand, setBuildCommand] = useState(initialData?.specDetails?.buildCommand || 'npm run build');
  const [outputDirectory, setOutputDirectory] = useState(initialData?.specDetails?.outputDirectory || 'dist');
  const [customDomain, setCustomDomain] = useState(initialData?.specDetails?.customDomain || 'app.cloudops.internal');

  // Analysis & Validation state
  const [validationError, setValidationError] = useState<string | null>(null);
  const [analyzingRepo, setAnalyzingRepo] = useState(false);
  const [analysisReport, setAnalysisReport] = useState<any>(null);

  const handleAnalyzeRepo = async () => {
    if (!repositoryUrl.trim()) return;
    setAnalyzingRepo(true);
    setValidationError(null);
    try {
      const token = localStorage.getItem('cloudops-local-token') || localStorage.getItem('token') || '';
      const res = await fetch('/api/applications/analyze-repo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ repositoryUrl })
      });
      const data = await res.json();
      if (data.success && data.data) {
        const rep = data.data;
        setAnalysisReport(rep);
        
        // 1. Basics
        const repoName = repositoryUrl.split('/').pop()?.replace('.git', '') || 'PORTFOLIO';
        setName(repoName.toUpperCase());
        setVersion('1.0.0');
        setBranch(rep.branch || 'main');
        setTargetCloud('azure');
        if (rep.language) setRuntime(rep.language);

        // 2. Infrastructure Spec
        if (rep.deploymentTypeRecommendation) {
          setDeploymentType(rep.deploymentTypeRecommendation as DeploymentTypeCategory);
        } else {
          setDeploymentType('Azure Static Web Apps');
        }
        if (rep.buildCommand) setBuildCommand(rep.buildCommand);
        if (rep.outputDirectory) setOutputDirectory(rep.outputDirectory);
        setContainerImage(`ghcr.io/shaikmohammedsameer3903/${repoName.toLowerCase()}:v1.0.0`);
        setVmSize('Standard_B2s');

        // 3. Env & Secrets
        setEnvVars(`PORT=8080\nNODE_ENV=production\nAPPLICATION_NAME=${repoName.toUpperCase()}`);
        setSecrets('DB_PASSWORD=vault_sec_99182\nAPI_SECRET=sec_live_99812');

        // 4. Health & Scaling
        setHealthCheckUrl('/');
        setTimeoutSec(30);
        setMemoryMb(512);
        setReplicas(2);
      }
    } catch (err: any) {
      console.error('Failed to analyze repository:', err);
    } finally {
      setAnalyzingRepo(false);
    }
  };

  if (!isOpen) return null;

  // Determine if this deployment type uses containers
  const isContainerBased = [
    'Docker', 'Docker Compose', 'Kubernetes', 'Helm',
    'Azure Container Apps', 'AWS ECS', 'AWS EKS', 'AWS App Runner',
    'Google Cloud Run', 'Google Kubernetes Engine', 'Microservice'
  ].includes(deploymentType);

  // Determine if VM based
  const isVmBased = ['Azure Virtual Machine', 'AWS EC2', 'Google Compute Engine', 'Bare Metal'].includes(deploymentType);

  // Determine if Function / Serverless based
  const isFunctionBased = ['Azure Functions', 'AWS Lambda', 'Google Cloud Functions', 'Serverless'].includes(deploymentType);

  // Determine if Static Website based
  const isStaticWeb = ['Azure Static Web Apps', 'Static Website'].includes(deploymentType);

  // Determine if Azure App Service based
  const isAppService = ['Azure App Service', 'AWS Elastic Beanstalk', 'Google App Engine'].includes(deploymentType);

  const validateCurrentStep = () => {
    setValidationError(null);

    if (step === 1) {
      if (!name.trim()) {
        setValidationError('Application Name is required.');
        return false;
      }
      if (!version.trim()) {
        setValidationError('Version is required.');
        return false;
      }
    }

    if (step === 2) {
      if (isContainerBased && !containerImage.trim()) {
        setValidationError('Container Image is required for containerized deployment types.');
        return false;
      }
      if (isVmBased) {
        if (!vmName.trim()) {
          setValidationError('VM Name is required.');
          return false;
        }
        if (!vmImage.trim()) {
          setValidationError('OS / Machine Image selection is required.');
          return false;
        }
      }
      if (isFunctionBased && !functionHandler.trim()) {
        setValidationError('Function Handler is required for Serverless Functions.');
        return false;
      }
      if (isStaticWeb) {
        if (!buildCommand.trim()) {
          setValidationError('Build Command is required for Static Website builds.');
          return false;
        }
        if (!outputDirectory.trim()) {
          setValidationError('Output Directory (e.g. dist, build) is required.');
          return false;
        }
      }
      if (['Kubernetes', 'Helm', 'AWS EKS', 'Google Kubernetes Engine', 'On-Prem Kubernetes'].includes(deploymentType) && !namespace.trim()) {
        setValidationError('Kubernetes Namespace is required.');
        return false;
      }
    }

    return true;
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      setStep(prev => Math.min(prev + 1, 5));
    }
  };

  const handleBack = () => {
    setStep(prev => Math.max(prev - 1, 1));
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateCurrentStep()) return;

    // Build Environment Objects
    const parsedEnv: Record<string, string> = {};
    envVars.split('\n').forEach(line => {
      const parts = line.split('=');
      if (parts.length >= 2) parsedEnv[parts[0].trim()] = parts.slice(1).join('=').trim();
    });

    const parsedSecrets: Record<string, string> = {};
    secrets.split('\n').forEach(line => {
      const parts = line.split('=');
      if (parts.length >= 2) parsedSecrets[parts[0].trim()] = parts.slice(1).join('=').trim();
    });

    const specDetails = {
      dockerfile, buildContext, registry, ports, dockerComposeContent,
      namespace, replicas, helmChartRepo, releaseName,
      vmName, vmImage, vmSize, authMethod, sshPublicKey, resourceGroup, vnetName, subnetName,
      appServicePlan, pricingTier, functionHandler, timeoutSec, memoryMb,
      staticFramework, buildCommand, outputDirectory, customDomain
    };

    onSave({
      name,
      description,
      version,
      repository_url: repositoryUrl,
      branch,
      runtime,
      targetCloud,
      region,
      owner,
      environment,
      healthCheckUrl,
      container_image: isContainerBased ? containerImage : 'N/A (Non-container workload)',
      deployment_type: deploymentType,
      deployment_strategy: 'Rolling',
      envVars: parsedEnv,
      secrets: parsedSecrets,
      specDetails
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Azure Portal / AWS Console Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-white">Create Enterprise Application Spec</h2>
              <p className="text-xs text-slate-400">Dynamic Multi-Cloud Provisioning Wizard (Azure / AWS / GCP)</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-lg font-bold">✕</button>
        </div>

        {/* Wizard Steps Navigation Header */}
        <div className="bg-slate-100 px-6 py-3 border-b border-slate-200 flex justify-between items-center text-xs font-semibold text-slate-600">
          <span className={step === 1 ? 'text-blue-600 font-bold border-b-2 border-blue-600 pb-1' : ''}>1. Basics</span>
          <span>→</span>
          <span className={step === 2 ? 'text-blue-600 font-bold border-b-2 border-blue-600 pb-1' : ''}>2. Infrastructure Spec</span>
          <span>→</span>
          <span className={step === 3 ? 'text-blue-600 font-bold border-b-2 border-blue-600 pb-1' : ''}>3. Env & Secrets</span>
          <span>→</span>
          <span className={step === 4 ? 'text-blue-600 font-bold border-b-2 border-blue-600 pb-1' : ''}>4. Health & Scaling</span>
          <span>→</span>
          <span className={step === 5 ? 'text-blue-600 font-bold border-b-2 border-blue-600 pb-1' : ''}>5. Review & Create</span>
        </div>

        {/* Form Body */}
        <div className="p-6 overflow-y-auto flex-1 text-sm space-y-6">
          {validationError && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* STEP 1: BASICS */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="font-bold text-slate-900 text-base border-b pb-2">Project & Deployment Type Selection</h3>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Deployment Type *</label>
                <select
                  value={deploymentType}
                  onChange={(e) => setDeploymentType(e.target.value as DeploymentTypeCategory)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:border-blue-500"
                >
                  <optgroup label="Container Platforms">
                    <option value="Docker">Docker Container</option>
                    <option value="Docker Compose">Docker Compose</option>
                    <option value="Kubernetes">Kubernetes</option>
                    <option value="Helm">Helm Chart</option>
                    <option value="Microservice">Microservice</option>
                  </optgroup>
                  <optgroup label="Microsoft Azure">
                    <option value="Azure App Service">Azure App Service</option>
                    <option value="Azure Container Apps">Azure Container Apps</option>
                    <option value="Azure Functions">Azure Functions</option>
                    <option value="Azure Virtual Machine">Azure Virtual Machine (VM)</option>
                    <option value="Azure Static Web Apps">Azure Static Web Apps</option>
                  </optgroup>
                  <optgroup label="Amazon Web Services (AWS)">
                    <option value="AWS ECS">AWS ECS Fargate</option>
                    <option value="AWS EKS">AWS EKS Cluster</option>
                    <option value="AWS EC2">AWS EC2 Instance</option>
                    <option value="AWS Lambda">AWS Lambda</option>
                    <option value="AWS Elastic Beanstalk">AWS Elastic Beanstalk</option>
                    <option value="AWS App Runner">AWS App Runner</option>
                  </optgroup>
                  <optgroup label="Google Cloud Platform (GCP)">
                    <option value="Google Cloud Run">Google Cloud Run</option>
                    <option value="Google Kubernetes Engine">Google Kubernetes Engine (GKE)</option>
                    <option value="Google Compute Engine">Google Compute Engine (GCE)</option>
                    <option value="Google Cloud Functions">Google Cloud Functions</option>
                    <option value="Google App Engine">Google App Engine</option>
                  </optgroup>
                  <optgroup label="Static & On-Premise">
                    <option value="Static Website">Static Website (React/Vite/HTML)</option>
                    <option value="Bare Metal">Bare Metal Server</option>
                    <option value="On-Prem Kubernetes">On-Premise Kubernetes</option>
                    <option value="Serverless">Generic Serverless</option>
                  </optgroup>
                </select>
                <p className="text-[11px] text-slate-500 mt-1">Form fields dynamically adapt to {deploymentType}.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">GitHub Repository URL</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={repositoryUrl}
                    onChange={(e) => setRepositoryUrl(e.target.value)}
                    placeholder="https://github.com/ShaikMohammedSameer3903/PORTFOLIO.git"
                    className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleAnalyzeRepo}
                    disabled={analyzingRepo || !repositoryUrl.trim()}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shrink-0 transition"
                  >
                    {analyzingRepo ? <Sparkles className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    {analyzingRepo ? 'Analyzing...' : 'Auto-Detect Stack'}
                  </button>
                </div>
                {analysisReport && (
                  <div className="mt-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 space-y-1">
                    <div className="font-bold flex items-center gap-1.5 text-emerald-900">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Tech Stack Auto-Detected
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
                      <div><strong>Framework:</strong> {analysisReport.framework}</div>
                      <div><strong>Language:</strong> {analysisReport.language}</div>
                      <div><strong>Build Command:</strong> {analysisReport.buildCommand}</div>
                      <div><strong>Output Dir:</strong> {analysisReport.outputDirectory}</div>
                      <div><strong>Recommendation:</strong> {analysisReport.deploymentTypeRecommendation}</div>
                      <div><strong>Docker Required:</strong> {analysisReport.requiresDocker ? 'Yes' : 'No (Static Site)'}</div>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Application Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Enterprise Payment API"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Version *</label>
                  <input
                    type="text"
                    required
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Application purpose, business function, or team ownership details..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Target Cloud</label>
                  <select
                    value={targetCloud}
                    onChange={(e) => setTargetCloud(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-semibold"
                  >
                    <option value="azure">Azure</option>
                    <option value="aws">AWS</option>
                    <option value="gcp">GCP</option>
                    <option value="hybrid">Multi-Cloud Hybrid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Region</label>
                  <input
                    type="text"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Environment Tier</label>
                  <select
                    value={environment}
                    onChange={(e) => setEnvironment(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  >
                    <option value="Development">Development</option>
                    <option value="Testing">Testing</option>
                    <option value="Staging">Staging</option>
                    <option value="Production">Production</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: DYNAMIC INFRASTRUCTURE SPECIFICATION */}
          {step === 2 && (
            <div className="space-y-4">
              <h3 className="font-bold text-slate-900 text-base border-b pb-2">
                Adaptive Infrastructure Configuration ({deploymentType})
              </h3>

              {/* CONTAINER BASED FIELDS */}
              {isContainerBased && (
                <div className="space-y-4 bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                  <span className="text-xs font-bold text-blue-800 uppercase block">Container Registry Spec</span>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Container Image *</label>
                    <input
                      type="text"
                      required
                      value={containerImage}
                      onChange={(e) => setContainerImage(e.target.value)}
                      placeholder="ghcr.io/org/repo:tag or docker.io/..."
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono text-xs text-blue-700"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Image Registry</label>
                      <input
                        type="text"
                        value={registry}
                        onChange={(e) => setRegistry(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Exposed Ports</label>
                      <input
                        type="text"
                        value={ports}
                        onChange={(e) => setPorts(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* VIRTUAL MACHINE BASED FIELDS */}
              {isVmBased && (
                <div className="space-y-4 bg-amber-50/50 p-4 rounded-xl border border-amber-200/60">
                  <span className="text-xs font-bold text-amber-900 uppercase block">Virtual Machine Hardware Spec (No Container Image Needed)</span>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">VM Instance Name *</label>
                      <input
                        type="text"
                        required
                        value={vmName}
                        onChange={(e) => setVmName(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">OS / Machine Image *</label>
                      <select
                        value={vmImage}
                        onChange={(e) => setVmImage(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
                      >
                        <option value="Ubuntu 22.04 LTS">Ubuntu 22.04 LTS</option>
                        <option value="Windows Server 2022 Datacenter">Windows Server 2022 Datacenter</option>
                        <option value="RedHat Enterprise Linux 9">RedHat Enterprise Linux 9</option>
                        <option value="Debian 12 Bookworm">Debian 12 Bookworm</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">VM Hardware Size / SKU</label>
                      <select
                        value={vmSize}
                        onChange={(e) => setVmSize(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                      >
                        <option value="Standard_B2s">Standard_B2s (2 vCPU, 4 GiB RAM)</option>
                        <option value="Standard_D2s_v5">Standard_D2s_v5 (2 vCPU, 8 GiB RAM)</option>
                        <option value="Standard_E2s_v5">Standard_E2s_v5 (2 vCPU, 16 GiB RAM)</option>
                        <option value="t3.medium">AWS t3.medium (2 vCPU, 4 GiB RAM)</option>
                        <option value="e2-standard-2">GCP e2-standard-2 (2 vCPU, 8 GiB RAM)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Virtual Network / Subnet</label>
                      <input
                        type="text"
                        value={vnetName}
                        onChange={(e) => setVnetName(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* FUNCTION / SERVERLESS FIELDS */}
              {isFunctionBased && (
                <div className="space-y-4 bg-purple-50/50 p-4 rounded-xl border border-purple-100">
                  <span className="text-xs font-bold text-purple-900 uppercase block">Serverless Function Configuration</span>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Function Handler *</label>
                      <input
                        type="text"
                        required
                        value={functionHandler}
                        onChange={(e) => setFunctionHandler(e.target.value)}
                        placeholder="index.handler or main.lambda_handler"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono text-xs text-purple-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Memory Allocation (MB)</label>
                      <input
                        type="number"
                        value={memoryMb}
                        onChange={(e) => setMemoryMb(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STATIC WEBSITE FIELDS */}
              {isStaticWeb && (
                <div className="space-y-4 bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">
                  <span className="text-xs font-bold text-emerald-900 uppercase block">Static Website Build Spec</span>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Build Command *</label>
                      <input
                        type="text"
                        required
                        value={buildCommand}
                        onChange={(e) => setBuildCommand(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Output Directory *</label>
                      <input
                        type="text"
                        required
                        value={outputDirectory}
                        onChange={(e) => setOutputDirectory(e.target.value)}
                        placeholder="dist, build, or out"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* KUBERNETES / HELM FIELDS */}
              {['Kubernetes', 'Helm', 'AWS EKS', 'Google Kubernetes Engine', 'On-Prem Kubernetes'].includes(deploymentType) && (
                <div className="space-y-4 bg-slate-100 p-4 rounded-xl border border-slate-200">
                  <span className="text-xs font-bold text-slate-800 uppercase block">Kubernetes Cluster Metadata</span>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Namespace *</label>
                      <input
                        type="text"
                        required
                        value={namespace}
                        onChange={(e) => setNamespace(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Replicas</label>
                      <input
                        type="number"
                        value={replicas}
                        onChange={(e) => setReplicas(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: ENVIRONMENT VARIABLES & SECRETS */}
          {step === 3 && (
            <div className="space-y-4">
              <h3 className="font-bold text-slate-900 text-base border-b pb-2">Environment Variables & Key Vault Secrets</h3>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Environment Variables (KEY=VALUE per line)</label>
                <textarea
                  rows={4}
                  value={envVars}
                  onChange={(e) => setEnvVars(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-blue-300 font-mono text-xs rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Encrypted Secrets Metadata (KEY=VALUE per line)</label>
                <textarea
                  rows={3}
                  value={secrets}
                  onChange={(e) => setSecrets(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-emerald-300 font-mono text-xs rounded-lg"
                />
              </div>
            </div>
          )}

          {/* STEP 4: HEALTH CHECK & AUTOSCALING */}
          {step === 4 && (
            <div className="space-y-4">
              <h3 className="font-bold text-slate-900 text-base border-b pb-2">Liveness Probe & Telemetry Configuration</h3>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Health Check Probe Endpoint</label>
                <input
                  type="text"
                  value={healthCheckUrl}
                  onChange={(e) => setHealthCheckUrl(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Owner / Engineering Team</label>
                <input
                  type="text"
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>
            </div>
          )}

          {/* STEP 5: REVIEW & SUBMIT */}
          {step === 5 && (
            <div className="space-y-4">
              <h3 className="font-bold text-slate-900 text-base border-b pb-2">Review Deployment Specification</h3>
              <div className="bg-slate-950 p-4 rounded-xl text-xs space-y-2 font-mono text-slate-300 border border-slate-800">
                <p><span className="text-slate-500">Name:</span> <span className="text-white font-bold">{name}</span></p>
                <p><span className="text-slate-500">Version:</span> <span className="text-blue-400">{version}</span></p>
                <p><span className="text-slate-500">Deployment Type:</span> <span className="text-purple-400 font-bold">{deploymentType}</span></p>
                <p><span className="text-slate-500">Target Cloud:</span> <span className="text-emerald-400 uppercase">{targetCloud} ({region})</span></p>
                {isContainerBased && <p><span className="text-slate-500">Container Image:</span> <span className="text-amber-400">{containerImage}</span></p>}
                {isVmBased && <p><span className="text-slate-500">VM Name & Image:</span> <span className="text-amber-400">{vmName} ({vmImage})</span></p>}
                {isFunctionBased && <p><span className="text-slate-500">Function Handler:</span> <span className="text-amber-400">{functionHandler}</span></p>}
                {isStaticWeb && <p><span className="text-slate-500">Build Command:</span> <span className="text-amber-400">{buildCommand} ({outputDirectory})</span></p>}
              </div>
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex justify-between items-center">
          <button
            onClick={handleBack}
            disabled={step === 1}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 disabled:opacity-40 text-slate-800 text-xs font-semibold rounded-lg flex items-center gap-1 transition"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>

          {step < 5 ? (
            <button
              onClick={handleNext}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1 transition shadow-sm"
            >
              Next Step <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleFinalSubmit}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg flex items-center gap-2 transition shadow-md"
            >
              <CheckCircle2 className="w-4 h-4" /> Create Application Specification
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DynamicDeploymentWizard;
