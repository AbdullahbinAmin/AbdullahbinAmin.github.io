// Script for the deployment simulation. All output is made up; nothing is built or deployed.
export interface Stage { id: string; name: string; note: string; log: string[] }
export const STAGES: Stage[] = [
  { id: 'push', name: 'Git push', note: 'A commit lands on main', log: ['To github.com:example/shop.git', '   8f2c1ab..e41d09c  main -> main'] },
  { id: 'checkout', name: 'Checkout', note: 'The runner fetches that commit', log: ['Run actions/checkout', 'HEAD is now at e41d09c Add saved baskets'] },
  { id: 'install', name: 'Install', note: 'Dependencies from the lockfile', log: ['npm ci', 'added 412 packages in 9s'] },
  { id: 'test', name: 'Tests', note: 'Unit and integration tests', log: ['npm test', ' ✓ basket (24 tests)', ' ✓ checkout (31 tests)', ' ✓ accounts (18 tests)', 'Tests: 73 passed, 73 total'] },
  { id: 'scan', name: 'Security scan', note: 'Known vulnerabilities and leaked secrets', log: ['trivy fs --severity HIGH,CRITICAL .', 'Total: 0 (HIGH: 0, CRITICAL: 0)', 'No secrets found'] },
  { id: 'build', name: 'Docker build', note: 'Layers are assembled into an image', log: ['docker build -t shop:e41d09c .', '#5 [deps 2/3] RUN npm ci --omit=dev  CACHED', '#8 [app 3/4] COPY dist ./dist', '#9 exporting layers  done'] },
  { id: 'ecr', name: 'Push to ECR', note: 'The tagged image is stored', log: ['Assumed role through OIDC, no stored keys', 'docker push …/shop:e41d09c', 'e41d09c: digest: sha256:7b1f… size: 1784'] },
  { id: 'deploy', name: 'Deploy to green', note: 'The new version starts beside the old one', log: ['docker compose pull api-green', 'Container api-green  Started', 'api-blue still serves all traffic'] },
  { id: 'health', name: 'Health checks', note: 'The new copy must answer first', log: ['GET http://api-green:3000/health  200 (41 ms)', 'GET http://api-green:3000/health  200 (38 ms)', '3 of 3 checks passed'] },
  { id: 'switch', name: 'Switch traffic', note: 'Nginx points at green', log: ['upstream api { server api-green:3000; }', 'nginx -t: configuration file test is successful', 'nginx -s reload', 'Traffic: green 100%, blue 0%'] },
  { id: 'watch', name: 'Monitoring', note: 'The first minutes are watched', log: ['error rate 0.1%, p95 latency 182 ms', 'Release e41d09c is live. api-blue kept as the way back.'] },
];
export interface Scenario { id: string; label: string; failAt?: string; log?: string[]; result: string; rollback?: string[] }
export const SCENARIOS: Scenario[] = [
  { id: 'ok', label: 'Everything passes', result: 'Released. Visitors moved to the new version without a break, and the old copy is still there as a way back.' },
  { id: 'test', label: 'A unit test fails', failAt: 'test', log: ['npm test', ' ✓ basket (24 tests)', ' ✗ checkout: applies a discount once', '   Expected: 90   Received: 81', 'Tests: 1 failed, 72 passed, 73 total', 'Process completed with exit code 1'], result: 'Stopped at the tests. Nothing was built and the live site was never touched.' },
  { id: 'build', label: 'The Docker build fails', failAt: 'build', log: ['docker build -t shop:e41d09c .', '#8 [app 3/4] COPY dist ./dist', 'ERROR: "/dist": not found', 'Process completed with exit code 1'], result: 'Stopped at the build. No image reached the registry, so there is nothing broken to deploy.' },
  { id: 'health', label: 'A health check fails', failAt: 'health', log: ['GET http://api-green:3000/health  502', 'api-green: Error: connect ECONNREFUSED db:5432', '0 of 3 checks passed'], result: 'Stopped before the switch. Visitors stayed on the old version the whole time.', rollback: ['docker compose stop api-green', 'Traffic unchanged: blue 100%'] },
  { id: 'rollback', label: 'Errors after release', failAt: 'watch', log: ['error rate 6.4%, above the 1% limit', 'ALERT HighErrorRate firing for api-green'], result: 'Rolled back. Nginx points at the old copy again, which had been kept running for exactly this.', rollback: ['upstream api { server api-blue:3000; }', 'nginx -s reload', 'Traffic: blue 100%, green 0%', 'error rate 0.1%. Rollback complete.'] },
];
