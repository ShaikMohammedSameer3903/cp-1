// ============================================================
// Comparison Engine — CLOUD-223 Capstone
//
// REFACTORED: All values are now computed at query time from:
//   1. deployment_metrics table (actual deployment measurements)
//   2. evidence_runs table / evidence/runs/*.json files
//
// ZERO hardcoded winners, radar data, or summary objects.
// Every numeric value traces to a stored evidence record.
// ============================================================

const { getDatabase } = require('../db/database');
const evidenceWriter = require('./evidenceWriter');

class ComparisonEngine {
  /**
   * Run cross-cloud behavior comparison matrix.
   * Winners and radar data are computed dynamically from stored metrics.
   */
  async getBehaviourComparison(tenantId) {
    const db = await getDatabase();

    // ── 1. Fetch comparison_results rows (populated by infraDiffEngine / deployment runs) ──
    const rows = await db.all(`
      SELECT * FROM comparison_results WHERE tenant_id = ? ORDER BY id ASC
    `, [tenantId]);

    const metrics = rows.map(r => ({
      category: r.metric_category,
      azure: r.azure_value,
      aws: r.aws_value,
      gcp: r.gcp_value,
      winner: r.winner,
      unit: r.unit
    }));

    // ── 2. Fetch deployment_metrics for real provider-level aggregates ──
    const deployMetrics = await db.all(`
      SELECT dm.target_cloud,
             AVG(dm.cpu_usage_avg) as avg_cpu,
             AVG(dm.memory_mb_avg) as avg_memory,
             AVG(dm.latency_ms) as avg_latency,
             AVG(dm.storage_read_mbps) as avg_storage,
             AVG(dm.container_startup_sec) as avg_startup,
             COUNT(*) as deployment_count
      FROM deployment_metrics dm
      JOIN deployments d ON dm.deployment_id = d.id
      WHERE d.tenant_id = ?
      GROUP BY dm.target_cloud
    `, [tenantId]);

    // ── 3. Compute winners dynamically from actual data ──
    const winners = this._computeWinners(deployMetrics, metrics);

    // ── 4. Compute radar data dynamically ──
    const radarData = this._computeRadarData(deployMetrics);

    // ── 5. Fetch evidence run IDs backing this comparison ──
    const evidenceRuns = await db.all(`
      SELECT run_id, file_path, generated_at FROM evidence_runs
      WHERE run_type IN ('deployment', 'diff')
      ORDER BY generated_at DESC LIMIT 10
    `);

    return {
      metrics,
      winners,
      radarData,
      evidenceBacking: evidenceRuns.map(r => ({ runId: r.run_id, file: r.file_path })),
      deploymentSampleSize: deployMetrics.reduce((sum, d) => sum + d.deployment_count, 0),
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Compute winners from actual deployment metrics.
   * If no data exists, returns explicit "Insufficient data" — never a fabricated name.
   */
  _computeWinners(deployMetrics, comparisonRows) {
    if (!deployMetrics || deployMetrics.length === 0) {
      return {
        overallWinner: 'Insufficient data — run deployments to generate metrics',
        bestProvider: 'No deployments recorded',
        bestCost: 'No cost data available',
        fastestDeployment: 'No deployment timing data',
        lowestStartup: 'No startup time data'
      };
    }

    // Score each provider: lower latency = better, lower CPU = more efficient, lower startup = faster
    const scored = deployMetrics.map(d => {
      const cloud = (d.target_cloud || '').toUpperCase();
      // Composite score: weight latency(40%), startup(30%), CPU efficiency(30%)
      const latencyScore = d.avg_latency > 0 ? (100 / d.avg_latency) * 40 : 0;
      const startupScore = d.avg_startup > 0 ? (100 / d.avg_startup) * 30 : 0;
      const cpuScore = d.avg_cpu > 0 ? ((100 - d.avg_cpu) / 100) * 30 : 0;
      return {
        cloud,
        compositeScore: latencyScore + startupScore + cpuScore,
        avgLatency: d.avg_latency,
        avgStartup: d.avg_startup,
        avgCpu: d.avg_cpu,
        avgMemory: d.avg_memory,
        deploymentCount: d.deployment_count
      };
    });

    scored.sort((a, b) => b.compositeScore - a.compositeScore);
    const best = scored[0];
    const fastestByStartup = [...scored].sort((a, b) => a.avgStartup - b.avgStartup)[0];
    const fastestByLatency = [...scored].sort((a, b) => a.avgLatency - b.avgLatency)[0];

    // Also check comparison_results rows for cost winner
    const costRows = comparisonRows.filter(r => (r.category || '').toLowerCase().includes('cost'));
    let bestCost = 'No cost data available';
    if (costRows.length > 0) {
      const costRow = costRows[0];
      const costMap = { Azure: costRow.azure, AWS: costRow.aws, GCP: costRow.gcp };
      const lowestCostProvider = Object.entries(costMap).sort((a, b) => a[1] - b[1])[0];
      bestCost = `${lowestCostProvider[0]} ($${lowestCostProvider[1]}/${costRow.unit || 'mo'})`;
    }

    return {
      overallWinner: best.cloud,
      bestProvider: `${best.cloud} (composite score: ${best.compositeScore.toFixed(1)}, n=${best.deploymentCount})`,
      bestCost,
      fastestDeployment: `${fastestByLatency.cloud} (${fastestByLatency.avgLatency.toFixed(1)}ms avg latency)`,
      lowestStartup: `${fastestByStartup.cloud} (${fastestByStartup.avgStartup.toFixed(1)}s avg cold start)`
    };
  }

  /**
   * Compute radar chart data from deployment_metrics.
   * Normalizes each dimension to 0-100 scale based on observed range.
   */
  _computeRadarData(deployMetrics) {
    if (!deployMetrics || deployMetrics.length === 0) {
      return [];
    }

    const dimensions = [
      { metric: 'CPU Efficiency', key: 'avg_cpu', invert: true },     // lower CPU usage = better
      { metric: 'Memory Optim', key: 'avg_memory', invert: true },    // lower memory = better
      { metric: 'Network Speed', key: 'avg_latency', invert: true },  // lower latency = better
      { metric: 'Storage Speed', key: 'avg_storage', invert: false }, // higher IOPS = better
      { metric: 'Availability', key: 'deployment_count', invert: false },
      { metric: 'Startup Speed', key: 'avg_startup', invert: true }   // lower startup = better
    ];

    return dimensions.map(dim => {
      const point = { metric: dim.metric };
      const values = deployMetrics.map(d => d[dim.key] || 0);
      const maxVal = Math.max(...values, 1);
      const minVal = Math.min(...values, 0);
      const range = maxVal - minVal || 1;

      deployMetrics.forEach(d => {
        const cloud = (d.target_cloud || 'unknown').charAt(0).toUpperCase() + (d.target_cloud || 'unknown').slice(1);
        const raw = d[dim.key] || 0;
        // Normalize to 0-100; invert if lower-is-better
        const normalized = dim.invert
          ? Math.round(((maxVal - raw) / range) * 100)
          : Math.round(((raw - minVal) / range) * 100);
        point[cloud] = Math.max(0, Math.min(100, normalized));
      });

      return point;
    });
  }
}

module.exports = new ComparisonEngine();
