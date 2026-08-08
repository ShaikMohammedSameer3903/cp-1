const ProviderFactory = require('../../server/providers/ProviderFactory');
const evidenceWriter = require('../../server/services/evidenceWriter');

async function runNT3() {
  console.log('--------------------------------------------------');
  console.log('Running NT-3: False-Positive Deployment Success Prevention');
  console.log('--------------------------------------------------');

  let caughtError = false;
  let errorMessage = '';

  try {
    ProviderFactory.getDeploymentProvider('invalid-cloud-provider');
  } catch (err) {
    caughtError = true;
    errorMessage = err.message;
  }

  const passed = caughtError && (errorMessage.includes('Unsupported deployment target provider') || errorMessage.includes('Unsupported'));

  const evidence = await evidenceWriter.write({
    runType: 'negative-test',
    partition: 'acceptance',
    provider: null,
    generatedBy: 'test-suite/negative-tests/NT-3-false-success.cjs',
    subDir: 'nt-3',
    data: {
      testId: 'NT-3',
      testName: 'False-Positive Deployment Success Prevention',
      passed,
      caughtError,
      errorMessage
    }
  });

  console.log(`✓ NT-3 Result: ${passed ? 'PASS' : 'FAIL'}`);
  console.log(`  Evidence Run ID: ${evidence.runId}`);
  console.log(`  Evidence Path: ${evidence.filePath}`);

  if (!passed) process.exit(1);
}

if (require.main === module) {
  runNT3().catch(err => {
    console.error('NT-3 Exception:', err);
    process.exit(1);
  });
}

module.exports = { runNT3 };
