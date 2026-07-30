const express = require('express');
const router = express.Router();
const portabilityEngine = require('../services/portabilityEngine');

// GET /api/portability/summary - Get summary portability report
router.get('/summary', async (req, res) => {
  try {
    const tenantId = req.tenantId || 'demo-org-001';
    const summary = await portabilityEngine.getPortabilitySummary(tenantId);
    res.json({ success: true, data: summary });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/portability/analyze - Trigger portability evaluation for app
router.post('/analyze', async (req, res) => {
  try {
    const tenantId = req.tenantId || 'demo-org-001';
    const applicationId = req.body.applicationId || 'app-ecommerce-api';
    const report = await portabilityEngine.analyzePortability(applicationId, tenantId);
    res.json({ success: true, data: report });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
