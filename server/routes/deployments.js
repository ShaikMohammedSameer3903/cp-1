const express = require('express');
const router = express.Router();
const deploymentService = require('../services/deploymentService');

// Middleware to enforce authentication on mutation routes
function requireAuth(req, res, next) {
  if (!req.tenantId || !req.userId) {
    return res.status(401).json({ success: false, error: 'Authentication required. Missing tenant or user context.' });
  }
  next();
}

// GET /api/deployments - List all deployments
router.get('/', requireAuth, async (req, res) => {
  try {
    const deployments = await deploymentService.getDeployments(req.tenantId);
    res.json({ success: true, count: deployments.length, data: deployments });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/deployments/:id - Get deployment details, logs, metrics
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const deployment = await deploymentService.getDeploymentById(req.params.id, req.tenantId);
    if (!deployment) return res.status(404).json({ success: false, error: 'Deployment not found' });
    res.json({ success: true, data: deployment });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});


// POST /api/deployments - Deploy application to target cloud
router.post('/', requireAuth, async (req, res) => {
  try {
    const tenantId = req.tenantId;
    const userId = req.userId;
    const userDisplayName = req.userEmail || 'Platform Admin';
    const { applicationId, targetCloud } = req.body;

    if (!applicationId || !targetCloud) {
      return res.status(400).json({ success: false, error: 'applicationId and targetCloud are required.' });
    }

    const deployment = await deploymentService.deployApplication(tenantId, userId, applicationId, targetCloud, userDisplayName);
    
    if (deployment.status === 'Failed') {
      return res.status(500).json({ success: false, error: deployment.error_message || 'Deployment execution failed.', data: deployment });
    }

    res.status(201).json({ success: true, data: deployment });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/deployments/:id/rollback - Rollback deployment
router.post('/:id/rollback', requireAuth, async (req, res) => {
  try {
    const result = await deploymentService.rollbackDeployment(req.params.id, req.tenantId);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/deployments/:id/restart - Restart deployment
router.post('/:id/restart', requireAuth, async (req, res) => {
  try {
    const result = await deploymentService.restartDeployment(req.params.id, req.tenantId);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/deployments/:id/terminate - Terminate deployment
router.post('/:id/terminate', requireAuth, async (req, res) => {
  try {
    const result = await deploymentService.terminateDeployment(req.params.id, req.tenantId);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/deployments/:id/scale - Scale deployment replicas
router.post('/:id/scale', requireAuth, async (req, res) => {
  try {
    const { replicas } = req.body;
    const result = await deploymentService.scaleDeployment(req.params.id, req.tenantId, replicas);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/deployments/:id/pause - Pause deployment
router.post('/:id/pause', requireAuth, async (req, res) => {
  try {
    const result = await deploymentService.pauseDeployment(req.params.id, req.tenantId);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/deployments/:id/resume - Resume deployment
router.post('/:id/resume', requireAuth, async (req, res) => {
  try {
    const result = await deploymentService.resumeDeployment(req.params.id, req.tenantId);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/deployments/manifests/:applicationId - Get generated Dockerfile & K8s manifests
router.get('/manifests/:applicationId', async (req, res) => {
  try {
    const tenantId = req.tenantId || 'demo-org-001';
    const result = await deploymentService.getDeploymentManifests(req.params.applicationId, tenantId);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
