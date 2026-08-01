import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layers, Plus, Trash2, Edit3, Cloud, Server, ExternalLink, GitBranch, Tag, User, Terminal, CheckCircle2, Shield, Search, RefreshCw, Rocket, Box, Globe, Zap, ArrowRight } from 'lucide-react';
import AnimatedPage from '../components/layout/AnimatedPage';
import DynamicDeploymentWizard from '../components/DynamicDeploymentWizard';
import { useAppStore } from '../store/appStore';

interface Application {
  id: string;
  name: string;
  description: string;
  version: string;
  container_image: string;
  repository_url: string;
  envVars: Record<string, string>;
  cloudTargets: string[];
  deployment_type: 'Docker' | 'Kubernetes' | 'Virtual Machine' | 'Serverless';
  deployment_strategy: string;
  owner: string;
  tags: string[];
  health_status: string;
  created_at: string;
}

const CLOUD_BADGES = {
  azure: { label: 'Azure', bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe', hover: '#dbeafe' },
  aws: { label: 'AWS', bg: '#fffbeb', text: '#b45309', border: '#fde68a', hover: '#fef3c7' },
  gcp: { label: 'GCP', bg: '#ecfdf5', text: '#047857', border: '#a7f3d0', hover: '#d1fae5' },
};

export default function ApplicationCatalog() {
  const navigate = useNavigate();
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingApp, setEditingApp] = useState<Application | null>(null);
  const [deployingAppId, setDeployingAppId] = useState<string | null>(null);

  const getToken = () => localStorage.getItem('cloudops-local-token') || localStorage.getItem('token') || '';

  const fetchApps = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/applications', {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.success) {
        setApps(data.data || []);
      }
    } catch (err) {
      console.error('Error fetching applications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApps();
  }, []);

  const handleOpenAdd = () => {
    setEditingApp(null);
    setShowModal(true);
  };

  const handleOpenEdit = (app: Application) => {
    setEditingApp(app);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this application?')) return;
    try {
      const res = await fetch(`/api/applications/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      if (res.ok) {
        fetchApps();
      }
    } catch (err) {
      console.error('Failed to delete application:', err);
    }
  };

  const handleQuickDeploy = async (app: Application, cloud: string) => {
    setDeployingAppId(app.id + cloud);
    try {
      useAppStore.getState().addNotification({
        id: `notif-${Date.now()}`,
        title: `Deploying to ${cloud.toUpperCase()}`,
        message: `Initiating ${app.name} deployment on ${cloud.toUpperCase()}...`,
        type: 'system',
        severity: 'info',
        read: false,
        timestamp: new Date().toISOString()
      });
      await fetch('/api/deployments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ applicationId: app.id, targetCloud: cloud })
      });
      navigate('/deployments');
    } catch (err) {
      console.error('Deployment error:', err);
    } finally {
      setDeployingAppId(null);
    }
  };

  const filteredApps = apps.filter(app =>
    app.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (app.container_image || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (app.owner || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Docker': return Box;
      case 'Kubernetes': return Globe;
      case 'Virtual Machine': return Server;
      case 'Serverless': return Zap;
      default: return Box;
    }
  };

  return (
    <AnimatedPage>
      <div style={{ padding: '24px', minHeight: '100vh', background: '#f8fafc' }}>
        {/* Azure Portal Style Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16,
          padding: '24px 28px', borderRadius: 16,
          background: '#ffffff',
          border: '1px solid #e2e8f0', marginBottom: 24,
          boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 10px 15px -3px rgba(0,0,0,0.02)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{
              width: 48, height: 48, borderRadius: 12,
              background: 'linear-gradient(135deg, #0284c7, #2563eb)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(37,99,235,0.2)',
            }}>
              <Layers style={{ width: 24, height: 24, color: '#fff' }} />
            </div>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>
                Application Catalog
              </h1>
              <p style={{ fontSize: 13, color: '#64748b', margin: '4px 0 0' }}>
                Unified multi-cloud application specification registry across Azure, AWS, and GCP
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              onClick={fetchApps}
              style={{
                width: 40, height: 40, borderRadius: 10, border: '1px solid #cbd5e1',
                background: '#ffffff', color: '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#f1f5f9'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#ffffff'; }}
              title="Refresh Catalog"
            >
              <RefreshCw style={{ width: 16, height: 16, animation: loading ? 'spin 1s linear infinite' : 'none' }} />
            </button>
            <button
              onClick={handleOpenAdd}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 10,
                background: '#2563eb', color: '#ffffff', fontWeight: 700, fontSize: 13, border: 'none', cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(37,99,235,0.25)', transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#1d4ed8'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#2563eb'; }}
            >
              <Plus style={{ width: 16, height: 16 }} />
              Add Application
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div style={{ position: 'relative', marginBottom: 24 }}>
          <Search style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', width: 18, height: 18, color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="Search applications by name, container image, or owner..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%', padding: '14px 20px 14px 48px', borderRadius: 12,
              background: '#ffffff', border: '1px solid #cbd5e1',
              color: '#0f172a', fontSize: 14, outline: 'none',
              boxSizing: 'border-box', boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
            }}
          />
        </div>

        {/* Overview Stats */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
          {[
            { label: 'Registered Apps', value: filteredApps.length, color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
            { label: 'Healthy Status', value: filteredApps.filter(a => (a.health_status || 'Healthy') === 'Healthy').length, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
            { label: 'Multi-Cloud Targets', value: 'Azure, AWS, GCP', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
          ].map(stat => (
            <div key={stat.label} style={{
              padding: '12px 20px', borderRadius: 12,
              background: stat.bg, border: `1px solid ${stat.border}`,
              display: 'flex', alignItems: 'center', gap: 12,
            }}>
              <span style={{ fontSize: 12, color: stat.color, fontWeight: 700 }}>{stat.label}:</span>
              <span style={{ fontSize: 16, fontWeight: 800, color: '#0f172a' }}>{stat.value}</span>
            </div>
          ))}
        </div>

        {/* Applications Grid */}
        {loading ? (
          <div style={{ padding: 80, textAlign: 'center', color: '#64748b', fontSize: 14 }}>
            <RefreshCw style={{ width: 32, height: 32, margin: '0 auto 12px', animation: 'spin 1s linear infinite', color: '#2563eb' }} />
            <p>Loading Application Catalog...</p>
          </div>
        ) : filteredApps.length === 0 ? (
          <div style={{
            padding: 80, textAlign: 'center', borderRadius: 16,
            background: '#ffffff', border: '2px dashed #cbd5e1',
          }}>
            <Layers style={{ width: 48, height: 48, color: '#94a3b8', margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', margin: '0 0 8px' }}>No Applications Registered</h3>
            <p style={{ fontSize: 13, color: '#64748b', margin: '0 0 20px' }}>Register your application specifications to deploy across cloud providers.</p>
            <button
              onClick={handleOpenAdd}
              style={{
                padding: '10px 24px', borderRadius: 10,
                background: '#2563eb', color: '#ffffff', fontWeight: 700, fontSize: 13, border: 'none', cursor: 'pointer',
              }}
            >
              Add Application
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: 20 }}>
            {filteredApps.map(app => {
              const TypeIcon = getTypeIcon(app.deployment_type);
              return (
                <div
                  key={app.id}
                  style={{
                    borderRadius: 16, overflow: 'hidden',
                    background: '#ffffff', border: '1px solid #e2e8f0',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 6px -1px rgba(0,0,0,0.02)',
                    transition: 'all 0.25s ease-in-out', cursor: 'default',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = '#93c5fd';
                    e.currentTarget.style.boxShadow = '0 10px 25px -5px rgba(37,99,235,0.1), 0 8px 10px -6px rgba(0,0,0,0.04)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = '#e2e8f0';
                    e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05), 0 4px 6px -1px rgba(0,0,0,0.02)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  {/* Top Bar Accent */}
                  <div style={{ height: 4, background: 'linear-gradient(90deg, #2563eb, #0284c7, #16a34a)' }} />

                  <div style={{ padding: '20px 22px' }}>
                    {/* Header */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16, gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
                        <div style={{
                          width: 44, height: 44, borderRadius: 12,
                          background: '#eff6ff', border: '1px solid #bfdbfe',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                        }}>
                          <TypeIcon style={{ width: 22, height: 22, color: '#2563eb' }} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <h3 style={{
                              fontSize: 16, fontWeight: 800, color: '#0f172a', margin: 0,
                              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                            }}>
                              {app.name}
                            </h3>
                            <span style={{
                              padding: '2px 8px', borderRadius: 6,
                              background: '#f1f5f9', border: '1px solid #cbd5e1',
                              fontSize: 11, fontWeight: 700, color: '#475569', fontFamily: 'monospace', flexShrink: 0,
                            }}>
                              {app.version ? (app.version.startsWith('v') ? app.version : `v${app.version}`) : 'v1.0.0'}
                            </span>
                          </div>
                          {app.description && (
                            <p style={{
                              fontSize: 12, color: '#64748b', margin: '4px 0 0',
                              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                            }}>
                              {app.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700,
                        padding: '4px 10px', borderRadius: 20,
                        background: '#f0fdf4', color: '#15803d', border: '1px solid #bbf7d0',
                        flexShrink: 0,
                      }}>
                        <CheckCircle2 style={{ width: 12, height: 12 }} />
                        {app.health_status || 'Healthy'}
                      </span>
                    </div>

                    {/* Metadata Grid */}
                    <div style={{
                      display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px',
                      background: '#e2e8f0', borderRadius: 12, overflow: 'hidden',
                      marginBottom: 16, border: '1px solid #e2e8f0',
                    }}>
                      {[
                        { icon: Terminal, label: 'Image', value: app.container_image || 'N/A (Non-container)', mono: true },
                        { icon: Server, label: 'Type', value: app.deployment_type || 'Static Web App' },
                        { icon: User, label: 'Owner', value: app.owner || 'Platform DevOps Team' },
                        { icon: GitBranch, label: 'Repo', value: app.repository_url ? 'Connected' : 'Not linked', isLink: !!app.repository_url, url: app.repository_url },
                      ].map((item, idx) => (
                        <div key={idx} style={{
                          padding: '10px 14px', background: '#f8fafc',
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                            <item.icon style={{ width: 12, height: 12, color: '#64748b' }} />
                            <span style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{item.label}</span>
                          </div>
                          {item.isLink ? (
                            <a href={item.url} target="_blank" rel="noreferrer" style={{
                              fontSize: 12, fontWeight: 700, color: '#2563eb', textDecoration: 'none',
                              display: 'flex', alignItems: 'center', gap: 4,
                            }}>
                              GitHub <ExternalLink style={{ width: 10, height: 10 }} />
                            </a>
                          ) : (
                            <span style={{
                              fontSize: 12, fontWeight: 700,
                              color: item.mono ? '#1d4ed8' : '#1e293b',
                              fontFamily: item.mono ? 'monospace' : 'inherit',
                              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block',
                            }}>
                              {item.value}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Quick Deploy Buttons */}
                    <div style={{ marginBottom: 14 }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
                        Deploy Workload
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                        {(['azure', 'aws', 'gcp'] as const).map(cloud => {
                          const badge = CLOUD_BADGES[cloud];
                          const isDeploying = deployingAppId === app.id + cloud;
                          return (
                            <button
                              key={cloud}
                              onClick={() => handleQuickDeploy(app, cloud)}
                              disabled={isDeploying}
                              style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                                padding: '9px 0', borderRadius: 8,
                                background: badge.bg, border: `1px solid ${badge.border}`,
                                color: badge.text, fontSize: 12, fontWeight: 700, cursor: 'pointer',
                                transition: 'all 0.2s',
                              }}
                              onMouseEnter={e => { if (!isDeploying) e.currentTarget.style.background = badge.hover; }}
                              onMouseLeave={e => { e.currentTarget.style.background = badge.bg; }}
                            >
                              {isDeploying ? (
                                <RefreshCw style={{ width: 13, height: 13, animation: 'spin 1s linear infinite' }} />
                              ) : (
                                <Rocket style={{ width: 13, height: 13 }} />
                              )}
                              {badge.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Footer Tags & Actions */}
                    <div style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      paddingTop: 14, borderTop: '1px solid #f1f5f9',
                    }}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {(app.tags || ['production']).slice(0, 3).map((tag: string) => (
                          <span key={tag} style={{
                            padding: '3px 10px', borderRadius: 6,
                            background: '#f1f5f9', color: '#475569',
                            fontSize: 10, fontWeight: 600,
                          }}>
                            #{tag}
                          </span>
                        ))}
                      </div>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button
                          onClick={() => handleOpenEdit(app)}
                          style={{
                            width: 32, height: 32, borderRadius: 8, border: '1px solid #e2e8f0',
                            background: '#ffffff', color: '#64748b', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s',
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = '#eff6ff'; e.currentTarget.style.color = '#2563eb'; e.currentTarget.style.borderColor = '#bfdbfe'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = '#ffffff'; e.currentTarget.style.color = '#64748b'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
                          title="Edit Application"
                        >
                          <Edit3 style={{ width: 14, height: 14 }} />
                        </button>
                        <button
                          onClick={() => handleDelete(app.id)}
                          style={{
                            width: 32, height: 32, borderRadius: 8, border: '1px solid #e2e8f0',
                            background: '#ffffff', color: '#64748b', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s',
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#dc2626'; e.currentTarget.style.borderColor = '#fecaca'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = '#ffffff'; e.currentTarget.style.color = '#64748b'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
                          title="Delete Application"
                        >
                          <Trash2 style={{ width: 14, height: 14 }} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Dynamic Multi-Cloud Enterprise Deployment Wizard */}
        <DynamicDeploymentWizard
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          initialData={editingApp}
          onSave={async (wizardData) => {
            try {
              const url = editingApp ? `/api/applications/${editingApp.id}` : '/api/applications';
              const method = editingApp ? 'PUT' : 'POST';
              const res = await fetch(url, {
                method,
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${getToken()}`
                },
                body: JSON.stringify({
                  name: wizardData.name,
                  description: wizardData.description,
                  version: wizardData.version,
                  containerImage: wizardData.container_image,
                  repositoryUrl: wizardData.repository_url,
                  deploymentType: wizardData.deployment_type,
                  deploymentStrategy: wizardData.deployment_strategy || 'Rolling',
                  owner: wizardData.owner,
                  tags: ['production', 'enterprise'],
                  cloudTargets: [wizardData.targetCloud],
                  envVars: wizardData.envVars,
                  specDetails: wizardData.specDetails
                })
              });
              if (res.ok) {
                setShowModal(false);
                fetchApps();
              }
            } catch (err) {
              console.error('Failed to save application from wizard:', err);
            }
          }}
        />
      </div>
    </AnimatedPage>
  );
}
