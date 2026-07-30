const express = require('express');
const router = express.Router();

// GET /api/infrastructure-difference/matrix - Get infrastructure comparative matrix
router.get('/matrix', async (req, res) => {
  try {
    const diffMatrix = [
      {
        category: 'Object Storage',
        azure: 'Azure Blob Storage (Hot / Cool / Cold / Archive)',
        aws: 'Amazon S3 (Standard / IA / Glacier)',
        gcp: 'Google Cloud Storage (Standard / Nearline / Coldline)',
        pricing: 'GCP is ~8% lower for egress bandwidth; S3 leads in API ecosystem',
        deploymentBehaviour: 'Azure requires Storage Account key or Managed Identity; S3 uses IAM role policy; GCP uses Service Account JSON / Workload Identity',
        recoveryBehaviour: 'Azure Geo-Redundant Storage (GRS) provides automated failover to secondary region; AWS S3 Cross-Region Replication; GCP Dual-Region / Multi-Region'
      },
      {
        category: 'Virtual Machines / Compute',
        azure: 'Azure Virtual Machines (B, D, E, F, M series)',
        aws: 'Amazon EC2 (t3, c6i, m6i, r6i series)',
        gcp: 'Google Compute Engine (e2, n2, c2, a2 series)',
        pricing: 'GCP sustained use discounts automatically apply without commit',
        deploymentBehaviour: 'Azure Resource Manager Bicep / ARM; AWS CloudFormation / CDK; GCP Deployment Manager / Terraform',
        recoveryBehaviour: 'Azure Site Recovery (ASR); AWS Elastic Disaster Recovery (DRS); GCP Persistent Disk Async Replication'
      },
      {
        category: 'Container Services (K8s)',
        azure: 'Azure Kubernetes Service (AKS)',
        aws: 'Amazon Elastic Kubernetes Service (EKS)',
        gcp: 'Google Kubernetes Engine (GKE Autopilot)',
        pricing: 'GKE Autopilot offers per-pod billing; EKS charges $0.10/hr cluster fee',
        deploymentBehaviour: 'Azure Container Apps / Helm; EKSctl / Helm / AWS Copilot; Cloud Run / kubectl / Skaffold',
        recoveryBehaviour: 'Multi-region cluster federation with automated DNS failover'
      },
      {
        category: 'Networking & Load Balancing',
        azure: 'Azure Front Door / Application Gateway',
        aws: 'AWS CloudFront / Application Load Balancer (ALB)',
        gcp: 'Google Cloud Armor / Global External HTTP(S) LB',
        pricing: 'GCP global VPC uses single IP address space globally',
        deploymentBehaviour: 'Azure Virtual Network Peering; AWS VPC Peering / Transit Gateway; GCP VPC Network Peering',
        recoveryBehaviour: 'Global Anycast IP automatically routes around failed cloud regions'
      },
      {
        category: 'Identity Services (IAM)',
        azure: 'Microsoft Entra ID (Azure AD)',
        aws: 'AWS Identity & Access Management (IAM)',
        gcp: 'Google Cloud IAM / Identity Platform',
        pricing: 'Entra ID P1/P2 subscription vs free AWS IAM & GCP IAM',
        deploymentBehaviour: 'Azure RBAC Roles; AWS IAM Policies & Roles; GCP IAM Roles & Bindings',
        recoveryBehaviour: 'Cross-tenant fallback identity federation'
      },
      {
        category: 'Managed Databases',
        azure: 'Azure SQL Database / Cosmos DB',
        aws: 'Amazon Aurora / DynamoDB',
        gcp: 'Google Cloud Spanner / Cloud SQL / Firestore',
        pricing: 'Cosmos DB serverless RU billing vs DynamoDB On-Demand vs Spanner nodes',
        deploymentBehaviour: 'Azure Bicep DB Provisioning; AWS RDS Aurora Provisioning; GCP Cloud SQL Admin API',
        recoveryBehaviour: 'Cosmos DB multi-region multi-write active-active replication'
      },
      {
        category: 'Security & Compliance',
        azure: 'Microsoft Defender for Cloud',
        aws: 'AWS Security Hub & GuardDuty',
        gcp: 'Google Security Command Center (SCC)',
        pricing: 'Included in Enterprise Subscription Tier',
        deploymentBehaviour: 'Azure Policy auto-remediation; AWS Config Rules; GCP Security Health Analytics',
        recoveryBehaviour: 'Automated SOC incident ticket escalation across all clouds'
      }
    ];

    res.json({ success: true, count: diffMatrix.length, data: diffMatrix });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
