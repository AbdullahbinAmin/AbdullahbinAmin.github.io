// Diagrams share one grid: 3 columns, rows 92 units apart, in a 420-wide box.
// warn marks the part that failed or was replaced.
export type Tone = 'plain' | 'data' | 'watch' | 'warn';
export interface Node { id: string; col: 0 | 1 | 2; row: number; label: string; sub: string; tone?: Tone }
export interface Edge { id: string; from: string; to: string; label?: string }
export interface Diagram { alt: string; nodes: Node[]; edges: Edge[] }

export const diagrams: Record<string, Diagram> = {
  hero: {
    alt: 'A typical setup. Visitors reach Nginx, which passes requests to the app, which uses a database. A code push runs GitHub Actions, which stores an image in a registry and releases it to the app. Monitoring watches Nginx and the app and emails alerts. The database is backed up to S3.',
    nodes: [
      { id: 'push', col: 0, row: 0, label: 'Your team', sub: 'pushes code' },
      { id: 'visitors', col: 1, row: 0, label: 'Visitors', sub: 'over HTTPS' },
      { id: 'alert', col: 2, row: 0, label: 'Alert', sub: 'by email', tone: 'watch' },
      { id: 'ci', col: 0, row: 1, label: 'GitHub Actions', sub: 'test and build' },
      { id: 'nginx', col: 1, row: 1, label: 'Nginx', sub: 'SSL, routing' },
      { id: 'monitor', col: 2, row: 1, label: 'Prometheus', sub: 'and Grafana', tone: 'watch' },
      { id: 'registry', col: 0, row: 2, label: 'Image registry', sub: 'every release' },
      { id: 'app', col: 1, row: 2, label: 'Your app', sub: 'in Docker' },
      { id: 'db', col: 1, row: 3, label: 'Database', sub: 'private network', tone: 'data' },
      { id: 's3', col: 2, row: 3, label: 'S3 backups', sub: 'restore tested', tone: 'data' },
    ],
    edges: [
      { id: 'push-ci', from: 'push', to: 'ci' },
      { id: 'ci-registry', from: 'ci', to: 'registry' },
      { id: 'registry-app', from: 'registry', to: 'app' },
      { id: 'visitors-nginx', from: 'visitors', to: 'nginx' },
      { id: 'nginx-app', from: 'nginx', to: 'app' },
      { id: 'app-db', from: 'app', to: 'db' },
      { id: 'db-s3', from: 'db', to: 's3' },
      { id: 'monitor-nginx', from: 'monitor', to: 'nginx' },
      { id: 'monitor-app', from: 'monitor', to: 'app' },
      { id: 'monitor-alert', from: 'monitor', to: 'alert' },
    ],
  },
  'aws-production': {
    alt: 'Visitors reach a frontend server running Nginx, then a backend server, then a database server in a private network. Administrators connect through a bastion host. A separate monitoring server watches all of them and sends alerts. Database dumps go to S3.',
    nodes: [
      { id: 'visitors', col: 1, row: 0, label: 'Visitors', sub: 'over HTTPS' },
      { id: 'fe', col: 1, row: 1, label: 'Frontend', sub: 'EC2, Nginx' },
      { id: 'be', col: 1, row: 2, label: 'Backend', sub: 'EC2, Docker' },
      { id: 'db', col: 1, row: 3, label: 'Database', sub: 'EC2, private', tone: 'data' },
      { id: 'bastion', col: 0, row: 2, label: 'Bastion host', sub: 'the only way in' },
      { id: 'ecr', col: 0, row: 1, label: 'CI/CD and ECR', sub: 'tagged images' },
      { id: 'mon', col: 2, row: 2, label: 'Monitoring', sub: 'its own EC2', tone: 'watch' },
      { id: 'alert', col: 2, row: 1, label: 'Alerts', sub: 'by email', tone: 'watch' },
      { id: 's3', col: 2, row: 3, label: 'S3', sub: 'daily dumps', tone: 'data' },
    ],
    edges: [
      { id: 'a', from: 'visitors', to: 'fe' }, { id: 'b', from: 'fe', to: 'be' }, { id: 'c', from: 'be', to: 'db' },
      { id: 'd', from: 'ecr', to: 'fe' }, { id: 'e', from: 'bastion', to: 'be' }, { id: 'f', from: 'mon', to: 'be' },
      { id: 'g', from: 'mon', to: 'alert' }, { id: 'h', from: 'db', to: 's3' },
    ],
  },
  'ecommerce-uae': {
    alt: 'Shoppers reach Cloudflare, then Nginx and the frontend server, then the backend server, then the database server. A separate monitoring server runs Prometheus and Grafana. Releases arrive through CI/CD and the database is backed up.',
    nodes: [
      { id: 'shoppers', col: 0, row: 0, label: 'Shoppers', sub: 'over HTTPS' },
      { id: 'cf', col: 1, row: 0, label: 'Cloudflare', sub: 'in front' },
      { id: 'fe', col: 1, row: 1, label: 'Frontend', sub: 'Nginx, Docker' },
      { id: 'be', col: 1, row: 2, label: 'Backend', sub: 'Docker' },
      { id: 'db', col: 1, row: 3, label: 'Database', sub: 'Docker', tone: 'data' },
      { id: 'ci', col: 0, row: 2, label: 'CI/CD', sub: 'new releases' },
      { id: 'mon', col: 2, row: 2, label: 'Monitoring', sub: 'its own server', tone: 'watch' },
      { id: 'bk', col: 2, row: 3, label: 'Backups', sub: 'of the data', tone: 'data' },
    ],
    edges: [
      { id: 'a', from: 'shoppers', to: 'cf' }, { id: 'b', from: 'cf', to: 'fe' }, { id: 'c', from: 'fe', to: 'be' },
      { id: 'd', from: 'be', to: 'db' }, { id: 'e', from: 'ci', to: 'be' }, { id: 'f', from: 'mon', to: 'be' }, { id: 'g', from: 'db', to: 'bk' },
    ],
  },
  'mail-dashboard': {
    alt: 'Postfix writes a mail log. A parser reads the log and stores each delivery attempt in SQLite. An Express API queries SQLite and serves a React dashboard through Nginx with a login. The API can also update the Postfix blocklist.',
    nodes: [
      { id: 'postfix', col: 0, row: 0, label: 'Postfix', sub: 'mail server' },
      { id: 'log', col: 1, row: 0, label: 'mail.log', sub: 'raw lines' },
      { id: 'parser', col: 2, row: 0, label: 'Parser', sub: 'Node.js' },
      { id: 'db', col: 2, row: 1, label: 'SQLite', sub: 'row per attempt', tone: 'data' },
      { id: 'api', col: 1, row: 1, label: 'Express API', sub: 'localhost only' },
      { id: 'block', col: 0, row: 1, label: 'Blocklist', sub: 'Postfix map' },
      { id: 'nginx', col: 1, row: 2, label: 'Nginx', sub: 'HTTPS, login' },
      { id: 'ui', col: 2, row: 2, label: 'Dashboard', sub: 'React', tone: 'watch' },
    ],
    edges: [
      { id: 'a', from: 'postfix', to: 'log' }, { id: 'b', from: 'log', to: 'parser' }, { id: 'c', from: 'parser', to: 'db' },
      { id: 'd', from: 'db', to: 'api' }, { id: 'e', from: 'api', to: 'block' }, { id: 'f', from: 'block', to: 'postfix' },
      { id: 'g', from: 'api', to: 'nginx' }, { id: 'h', from: 'nginx', to: 'ui' },
    ],
  },
  'openedx-eks': {
    alt: 'Learners reach a load balancer, then Caddy, then the Open edX LMS and Studio pods on EKS worker nodes in private subnets. The pods use RDS MySQL outside the cluster and gp3 volumes created through the EBS CSI driver. A horizontal pod autoscaler scales the LMS between one and three replicas.',
    nodes: [
      { id: 'users', col: 0, row: 0, label: 'Learners', sub: 'and staff' },
      { id: 'lb', col: 1, row: 0, label: 'Load balancer', sub: 'public subnet' },
      { id: 'caddy', col: 1, row: 1, label: 'Caddy', sub: 'routes by host' },
      { id: 'lms', col: 1, row: 2, label: 'LMS, Studio', sub: 'EKS pods' },
      { id: 'hpa', col: 0, row: 2, label: 'Autoscaler', sub: '1 to 3 replicas', tone: 'watch' },
      { id: 'ebs', col: 2, row: 2, label: 'gp3 volumes', sub: 'EBS CSI, IRSA', tone: 'data' },
      { id: 'rds', col: 1, row: 3, label: 'RDS MySQL 8', sub: 'outside EKS', tone: 'data' },
    ],
    edges: [
      { id: 'a', from: 'users', to: 'lb' }, { id: 'b', from: 'lb', to: 'caddy' }, { id: 'c', from: 'caddy', to: 'lms' },
      { id: 'd', from: 'hpa', to: 'lms' }, { id: 'e', from: 'lms', to: 'ebs' }, { id: 'f', from: 'lms', to: 'rds' },
    ],
  },
  'aws-cost-cleanup': {
    alt: 'Servers in a private subnet used to reach S3 through a NAT gateway, which charges for every gigabyte. A free S3 gateway endpoint now carries that traffic, and the NAT gateway is left for internet traffic only. Separately, an idle IP address was released, staging was resized, an unused staging server was removed after a snapshot, and log retention was set to 14 days.',
    nodes: [
      { id: 'app', col: 0, row: 0, label: 'App servers', sub: 'private subnet' },
      { id: 'nat', col: 1, row: 0, label: 'NAT gateway', sub: 'paid per GB', tone: 'warn' },
      { id: 'net', col: 2, row: 0, label: 'Internet', sub: 'updates, APIs' },
      { id: 'vpce', col: 0, row: 1, label: 'S3 endpoint', sub: 'gateway, free', tone: 'watch' },
      { id: 's3', col: 1, row: 1, label: 'S3', sub: 'backups, files', tone: 'data' },
      { id: 'ip', col: 0, row: 2, label: 'Idle IP', sub: 'released' },
      { id: 'stg', col: 1, row: 2, label: 'Staging', sub: 'resized down' },
      { id: 'old', col: 2, row: 2, label: 'Old server', sub: 'snapshot, removed' },
      { id: 'logs', col: 1, row: 3, label: 'Logs', sub: 'kept 14 days' },
    ],
    edges: [
      { id: 'a', from: 'app', to: 'nat' }, { id: 'b', from: 'nat', to: 'net' },
      { id: 'c', from: 'app', to: 'vpce' }, { id: 'd', from: 'vpce', to: 's3' },
    ],
  },
  'erp-platform': {
    alt: 'Staff reach Nginx on the ERP address. Nginx sends requests to nine module containers, which use a PostgreSQL database on a private server. Developers push code and the pipeline builds images and releases them to the modules. A TURN server handles live connections. Monitoring watches the modules and sends alerts.',
    nodes: [
      { id: 'dev', col: 0, row: 0, label: 'Developers', sub: 'push code' },
      { id: 'staff', col: 1, row: 0, label: 'Every employee', sub: 'over HTTPS' },
      { id: 'pipe', col: 0, row: 1, label: 'Pipeline', sub: 'build images' },
      { id: 'nginx', col: 1, row: 1, label: 'Nginx', sub: 'own subdomain' },
      { id: 'turn', col: 2, row: 0, label: 'TURN server', sub: 'live connections' },
      { id: 'mods', col: 1, row: 2, label: '9 modules', sub: 'one container each' },
      { id: 'mon', col: 2, row: 2, label: 'Monitoring', sub: 'email alerts', tone: 'watch' },
      { id: 'db', col: 1, row: 3, label: 'PostgreSQL', sub: 'private only', tone: 'data' },
    ],
    edges: [
      { id: 'a', from: 'dev', to: 'pipe' }, { id: 'b', from: 'pipe', to: 'mods' }, { id: 'c', from: 'staff', to: 'nginx' },
      { id: 'd', from: 'nginx', to: 'mods' }, { id: 'e', from: 'mods', to: 'db' }, { id: 'f', from: 'mon', to: 'mods' },
      { id: 'g', from: 'staff', to: 'turn' },
    ],
  },
  'private-database': {
    alt: 'Visitors reach Nginx, which can send traffic to a blue or a green copy of the API. The blue copy had the new private database address. The green copy still had the old address of a database that had been switched off, and Nginx was sending traffic to green, which caused the outage.',
    nodes: [
      { id: 'users', col: 1, row: 0, label: 'Visitors', sub: 'and staff' },
      { id: 'nginx', col: 1, row: 1, label: 'Nginx', sub: 'blue or green' },
      { id: 'blue', col: 0, row: 2, label: 'Blue API', sub: 'new address' },
      { id: 'green', col: 2, row: 2, label: 'Green API', sub: 'old address', tone: 'warn' },
      { id: 'db', col: 0, row: 3, label: 'Database', sub: 'private only', tone: 'data' },
      { id: 'old', col: 2, row: 3, label: 'Old database', sub: 'switched off', tone: 'warn' },
    ],
    edges: [
      { id: 'a', from: 'users', to: 'nginx' }, { id: 'b', from: 'nginx', to: 'blue' }, { id: 'c', from: 'nginx', to: 'green' },
      { id: 'd', from: 'blue', to: 'db' }, { id: 'e', from: 'green', to: 'old' },
    ],
  },
  'self-hosted-ci': {
    alt: 'A developer pushes to the main branch. GitHub Actions hands the job to a self-hosted runner on the target server, which rebuilds the containers and then restarts the gateway Nginx so it finds the new containers. A first attempt to run builds on the small bastion host ran out of memory.',
    nodes: [
      { id: 'dev', col: 0, row: 0, label: 'Developer', sub: 'pushes to main' },
      { id: 'gha', col: 1, row: 0, label: 'GitHub Actions', sub: 'starts the job' },
      { id: 'bastion', col: 0, row: 1, label: 'Bastion', sub: 'ran out of RAM', tone: 'warn' },
      { id: 'runner', col: 1, row: 1, label: 'Runner', sub: 'on the server' },
      { id: 'build', col: 1, row: 2, label: 'Containers', sub: 'rebuilt' },
      { id: 'gw', col: 2, row: 2, label: 'Gateway Nginx', sub: 'restarted' },
      { id: 'users', col: 2, row: 3, label: 'Visitors', sub: 'new release' },
    ],
    edges: [
      { id: 'a', from: 'dev', to: 'gha' }, { id: 'b', from: 'gha', to: 'bastion' }, { id: 'c', from: 'gha', to: 'runner' },
      { id: 'd', from: 'runner', to: 'build' }, { id: 'e', from: 'build', to: 'gw' }, { id: 'f', from: 'gw', to: 'users' },
    ],
  },
  'shared-server': {
    alt: 'Visitors and attackers both reach the firewall, which now blocks scanners and floods. Behind it the web server runs about 70 websites: WordPress sites and Node.js apps that each run under their own user instead of root. Monitoring watches the server.',
    nodes: [
      { id: 'bad', col: 0, row: 0, label: 'Scanners', sub: 'and floods', tone: 'warn' },
      { id: 'users', col: 1, row: 0, label: 'Visitors', sub: 'about 70 sites' },
      { id: 'fw', col: 1, row: 1, label: 'Firewall', sub: 'and fail2ban' },
      { id: 'mon', col: 2, row: 1, label: 'Monitoring', sub: 'node-exporter', tone: 'watch' },
      { id: 'web', col: 1, row: 2, label: 'Web server', sub: 'OpenLiteSpeed' },
      { id: 'wp', col: 0, row: 3, label: 'WordPress', sub: 'locked down' },
      { id: 'node', col: 2, row: 3, label: 'Node.js apps', sub: 'not as root', tone: 'data' },
    ],
    edges: [
      { id: 'a', from: 'bad', to: 'fw' }, { id: 'b', from: 'users', to: 'fw' }, { id: 'c', from: 'fw', to: 'web' },
      { id: 'd', from: 'web', to: 'wp' }, { id: 'e', from: 'web', to: 'node' }, { id: 'f', from: 'mon', to: 'web' },
    ],
  },
  'email-delivery': {
    alt: 'Staff send mail through Postfix, which now uses IPv4 only. Receiving servers such as Gmail and Outlook check the SPF, DKIM and DMARC records in DNS. A forwarder that broke DMARC was replaced with Cloudflare Email Routing, which delivers to the team inbox.',
    nodes: [
      { id: 'staff', col: 0, row: 0, label: 'Staff', sub: 'send mail' },
      { id: 'postfix', col: 1, row: 0, label: 'Postfix', sub: 'IPv4 only' },
      { id: 'rcpt', col: 2, row: 0, label: 'Gmail, Outlook', sub: 'receiving' },
      { id: 'dns', col: 2, row: 1, label: 'DNS records', sub: 'SPF, DKIM, DMARC', tone: 'data' },
      { id: 'fwd', col: 0, row: 2, label: 'Old forwarder', sub: 'broke DMARC', tone: 'warn' },
      { id: 'cf', col: 1, row: 2, label: 'Cloudflare', sub: 'Email Routing' },
      { id: 'inbox', col: 2, row: 2, label: 'Team inbox', sub: 'Gmail', tone: 'watch' },
    ],
    edges: [
      { id: 'a', from: 'staff', to: 'postfix' }, { id: 'b', from: 'postfix', to: 'rcpt' }, { id: 'c', from: 'rcpt', to: 'dns' },
      { id: 'd', from: 'fwd', to: 'cf' }, { id: 'e', from: 'cf', to: 'inbox' },
    ],
  },
};
