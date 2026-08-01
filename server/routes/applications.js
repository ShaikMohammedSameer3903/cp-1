const express = require('express');
const router = express.Router();
const applicationService = require('../services/applicationService');

// GET /api/applications - List all applications in Application Catalog
router.get('/', async (req, res) => {
  try {
    const tenantId = req.tenantId || 'demo-org-001';
    const userId = req.userId || 'local-admin-001';
    // Platform catalog applications are shared across tenant
    const isAdmin = true;

    const apps = await applicationService.getApplications(tenantId, userId, isAdmin);
    res.json({ success: true, count: apps.length, data: apps });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/applications/:id - Get single application details
router.get('/:id', async (req, res) => {
  try {
    const tenantId = req.tenantId || 'demo-org-001';
    const app = await applicationService.getApplicationById(req.params.id, tenantId);
    if (!app) return res.status(404).json({ success: false, error: 'Application not found' });
    res.json({ success: true, data: app });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/applications - Create new application
router.post('/', async (req, res) => {
  try {
    const tenantId = req.tenantId || 'demo-org-001';
    const userId = req.userId || 'local-admin-001';
    const app = await applicationService.createApplication(tenantId, userId, req.body);
    res.status(201).json({ success: true, data: app });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// PUT /api/applications/:id - Edit application
router.put('/:id', async (req, res) => {
  try {
    const tenantId = req.tenantId || 'demo-org-001';
    const app = await applicationService.updateApplication(req.params.id, tenantId, req.body);
    res.json({ success: true, data: app });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// DELETE /api/applications/:id - Delete application
router.delete('/:id', async (req, res) => {
  try {
    const tenantId = req.tenantId || 'demo-org-001';
    const result = await applicationService.deleteApplication(req.params.id, tenantId);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/applications/analyze-repo - Clone repository and analyze tech stack
router.post('/analyze-repo', async (req, res) => {
  try {
    const { repositoryUrl } = req.body;
    if (!repositoryUrl) {
      return res.status(400).json({ success: false, error: 'repositoryUrl is required' });
    }
    const projectAnalyzer = require('../services/projectAnalyzer');
    const analysis = await projectAnalyzer.analyzeGitRepository(repositoryUrl);
    res.json({ success: true, data: analysis });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;

