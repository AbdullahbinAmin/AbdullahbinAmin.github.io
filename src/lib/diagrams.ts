// Diagrams share one grid: 3 columns, rows 92 units apart, in a 420-wide box.
export type Tone = 'plain' | 'data' | 'watch';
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
};
