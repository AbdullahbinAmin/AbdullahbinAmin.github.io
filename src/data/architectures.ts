// Interactive architecture diagrams for the main projects. Coordinates are SVG units on a
// 1040-wide canvas; a node's x and y are its centre. Every box and arrow is something that
// exists in the project. Add nothing for looks.
export type Flow = 'request' | 'deploy' | 'admin' | 'metrics' | 'backup';
export const FLOWS: Record<Flow, string> = {
  request: 'Request path', deploy: 'Deployment path', admin: 'Admin access', metrics: 'Metrics and alerts', backup: 'Files and backups',
};
export interface ArchNode { id: string; x: number; y: number; label: string; sub: string; icon: string; tone?: 'aws' | 'data' | 'watch' | 'off'; info: string }
export interface ArchZone { label: string; x: number; y: number; w: number; h: number; kind: 'vpc' | 'public' | 'private' | 'host' }
export interface ArchEdge { from: string; to: string; flow: Flow; via?: [number, number][]; start?: [number, number]; end?: [number, number] }
export interface ArchView { id: string; label: string; flows: Flow[]; nodes?: string[]; text: string }
export interface Architecture { alt: string; height: number; zones: ArchZone[]; nodes: ArchNode[]; edges: ArchEdge[]; views: ArchView[] }

const ALL: Flow[] = ['request', 'deploy', 'admin', 'metrics', 'backup'];

export const architectures: Record<string, Architecture> = {
  'contractor-directory': {
    alt: 'Contractor directory platform on AWS', height: 600,
    zones: [
      { label: 'AWS VPC', x: 210, y: 34, w: 590, h: 372, kind: 'vpc' },
      { label: 'Public subnet', x: 228, y: 70, w: 200, h: 320, kind: 'public' },
      { label: 'Private subnets', x: 458, y: 70, w: 326, h: 320, kind: 'private' },
    ],
    nodes: [
      { id: 'visitors', x: 90, y: 200, label: 'Visitors', sub: 'HTTPS', icon: 'lu:users', info: 'People searching the directory. Their traffic enters through the frontend server and nowhere else.' },
      { id: 'engineer', x: 90, y: 330, label: 'Engineer', sub: 'SSH with a key', icon: 'lu:user-cog', info: 'Administration only. This path never carries visitor traffic.' },
      { id: 'github', x: 90, y: 520, label: 'GitHub Actions', sub: 'build and publish', icon: 'si:githubactions', info: 'Builds the Docker images and publishes them. It holds no long-lived AWS keys.' },
      { id: 'frontend', x: 328, y: 200, label: 'Frontend', sub: 'EC2, Docker', icon: 'lu:monitor', tone: 'aws', info: 'The only application server with a public address. It serves the site and passes requests to the backend over the private network.' },
      { id: 'bastion', x: 328, y: 330, label: 'Bastion host', sub: 'EC2', icon: 'lu:lock-keyhole', tone: 'aws', info: 'The one entry point for SSH. Servers in the private subnets accept SSH only from here.' },
      { id: 'backend', x: 546, y: 200, label: 'Backend', sub: 'EC2, Docker', icon: 'lu:server', tone: 'aws', info: 'Application logic. No public address: the security group only accepts traffic from the frontend and SSH from the bastion.' },
      { id: 'db', x: 706, y: 130, label: 'PostgreSQL', sub: 'EC2, private', icon: 'si:postgresql', tone: 'data', info: 'Runs on its own server in a private subnet. Indexes were added for the slow queries.' },
      { id: 'redis', x: 706, y: 270, label: 'Redis', sub: 'cache, sessions', icon: 'si:redis', tone: 'data', info: 'Caches database queries and holds sessions, so repeated searches do not reach PostgreSQL.' },
      { id: 's3', x: 930, y: 130, label: 'Amazon S3', sub: 'files, backups', icon: 'lu:archive', tone: 'aws', info: 'Holds images and documents, and the daily database dumps. A lifecycle rule deletes dumps after seven days.' },
      { id: 'iam', x: 328, y: 520, label: 'IAM role', sub: 'through OIDC', icon: 'lu:key-round', tone: 'aws', info: 'GitHub proves who it is with a short-lived OIDC token and gets temporary AWS credentials in return.' },
      { id: 'ecr', x: 546, y: 520, label: 'Amazon ECR', sub: 'image registry', icon: 'lu:package', tone: 'aws', info: 'Stores the container images. It does not run them. Lifecycle policies expire old images.' },
    ],
    edges: [
      { from: 'visitors', to: 'frontend', flow: 'request' },
      { from: 'frontend', to: 'backend', flow: 'request' },
      { from: 'backend', to: 'db', flow: 'request', via: [[626, 200], [626, 130]] },
      { from: 'backend', to: 'redis', flow: 'request', via: [[626, 200], [626, 270]] },
      { from: 'engineer', to: 'bastion', flow: 'admin' },
      { from: 'bastion', to: 'backend', flow: 'admin', via: [[516, 330]], end: [516, 228] },
      { from: 'github', to: 'iam', flow: 'deploy' },
      { from: 'iam', to: 'ecr', flow: 'deploy' },
      { from: 'ecr', to: 'backend', flow: 'deploy', start: [574, 492], end: [574, 228] },
      { from: 'ecr', to: 'frontend', flow: 'deploy', start: [574, 492], via: [[574, 440], [443, 440], [443, 262], [360, 262]], end: [360, 228] },
      { from: 'db', to: 's3', flow: 'backup' },
      { from: 'backend', to: 's3', flow: 'backup', start: [592, 172], via: [[592, 92], [930, 92]], end: [930, 102] },
    ],
    views: [
      { id: 'all', label: 'Infrastructure', flows: ALL, text: 'The whole platform. The frontend and the bastion sit in public subnets. The backend, the database and the cache have no public address.' },
      { id: 'network', label: 'Network', flows: ['request'], text: 'One way in for visitors. Each tier accepts traffic only from the tier in front of it, enforced by security groups.' },
      { id: 'deploy', label: 'Deployment', flows: ['deploy'], text: 'GitHub Actions gets temporary credentials through OIDC, pushes tagged images to ECR, and the servers pull them.' },
      { id: 'security', label: 'Security', flows: ['admin'], nodes: ['iam', 'db', 'redis'], text: 'SSH goes through the bastion only. The pipeline has no stored AWS keys, and the data tier is private.' },
      { id: 'data', label: 'Data', flows: ['backup'], nodes: ['redis'], text: 'A nightly Bash job dumps PostgreSQL to S3. A lifecycle rule keeps seven days. App images and documents live in S3 as well.' },
    ],
  },

  'ecommerce-uae': {
    alt: 'E-commerce platform on AWS', height: 580,
    zones: [{ label: 'AWS EC2, Docker Compose', x: 378, y: 34, w: 446, h: 360, kind: 'host' }],
    nodes: [
      { id: 'shoppers', x: 84, y: 200, label: 'Shoppers', sub: 'HTTPS', icon: 'lu:shopping-cart', info: 'Customers browsing and ordering.' },
      { id: 'cf', x: 262, y: 200, label: 'Cloudflare', sub: 'DNS and proxy', icon: 'si:cloudflare', info: 'Handles DNS and stands in front of the store, so shoppers connect to Cloudflare over HTTPS.' },
      { id: 'nginx', x: 466, y: 200, label: 'Nginx', sub: 'reverse proxy', icon: 'si:nginx', info: 'Ends HTTPS, routes each request, and decides whether the blue or the green copy gets the traffic.' },
      { id: 'store', x: 626, y: 110, label: 'Storefront', sub: 'Next.js, 2 copies', icon: 'si:nextdotjs', info: 'The shop itself. A release starts the second copy next to the first.' },
      { id: 'api', x: 626, y: 270, label: 'Backend', sub: 'Node.js, 2 copies', icon: 'si:nodedotjs', info: 'Products, carts and orders. Released the same blue-green way as the storefront.' },
      { id: 'db', x: 742, y: 350, label: 'PostgreSQL', sub: 'orders, products', icon: 'si:postgresql', tone: 'data', info: 'Persistent store data. Dumped daily to S3.' },
      { id: 'redis', x: 742, y: 190, label: 'Redis', sub: 'cache', icon: 'si:redis', tone: 'data', info: 'Caches frequent reads so product pages do not wait for the database.' },
      { id: 's3', x: 946, y: 270, label: 'Amazon S3', sub: 'images, backups', icon: 'lu:archive', tone: 'aws', info: 'Product images, plus daily database backups with a seven-day lifecycle rule.' },
      { id: 'github', x: 84, y: 500, label: 'GitHub Actions', sub: 'pipeline', icon: 'si:githubactions', info: 'Builds and releases every version the same way.' },
      { id: 'iam', x: 262, y: 500, label: 'IAM role', sub: 'through OIDC', icon: 'lu:key-round', tone: 'aws', info: 'Temporary AWS credentials for the pipeline. No stored keys.' },
      { id: 'mon', x: 946, y: 500, label: 'Monitoring', sub: 'its own server', icon: 'si:grafana', tone: 'watch', info: 'Prometheus and Grafana run away from the store, so they still report when the store has a problem.' },
    ],
    edges: [
      { from: 'shoppers', to: 'cf', flow: 'request' },
      { from: 'cf', to: 'nginx', flow: 'request' },
      { from: 'nginx', to: 'store', flow: 'request', via: [[545, 200], [545, 110]] },
      { from: 'nginx', to: 'api', flow: 'request', via: [[545, 200], [545, 270]] },
      { from: 'api', to: 'db', flow: 'request', start: [600, 298], via: [[600, 350]] },
      { from: 'api', to: 'redis', flow: 'request', start: [626, 242], via: [[626, 190]] },
      { from: 'api', to: 's3', flow: 'backup' },
      { from: 'db', to: 's3', flow: 'backup', via: [[946, 350]] },
      { from: 'github', to: 'iam', flow: 'deploy' },
      { from: 'iam', to: 'nginx', flow: 'deploy', via: [[466, 500]] },
      { from: 'mon', to: 'db', flow: 'metrics', via: [[700, 500]], end: [700, 394] },
    ],
    views: [
      { id: 'all', label: 'Infrastructure', flows: ALL, text: 'Cloudflare in front, Nginx behind it, and the storefront, backend and data stores in containers. Monitoring runs on its own server.' },
      { id: 'network', label: 'Network', flows: ['request'], text: 'Shoppers reach Cloudflare first. Nginx then sends each request to the right container.' },
      { id: 'deploy', label: 'Deployment', flows: ['deploy'], nodes: ['store', 'api'], text: 'The new version starts beside the old one. Nginx moves traffic across once it is ready, and the old copy is the way back.' },
      { id: 'data', label: 'Data', flows: ['backup'], text: 'Product images go straight to S3. The database is dumped there every day and kept for seven days.' },
      { id: 'monitoring', label: 'Monitoring', flows: ['metrics'], text: 'Prometheus collects server and container metrics from the store. Grafana shows them.' },
    ],
  },

  'erp-platform': {
    alt: 'ERP platform on AWS', height: 640,
    zones: [
      { label: 'Frontend server (EC2)', x: 200, y: 34, w: 176, h: 200, kind: 'public' },
      { label: 'Backend server (EC2)', x: 402, y: 34, w: 356, h: 372, kind: 'host' },
      { label: 'Private network', x: 784, y: 34, w: 180, h: 260, kind: 'private' },
    ],
    nodes: [
      { id: 'staff', x: 84, y: 150, label: 'Employees', sub: 'HTTPS', icon: 'lu:users', info: 'Every employee works in this system: HR, inventory, finance, sales and SEO.' },
      { id: 'web', x: 288, y: 150, label: 'Web app', sub: 'React, Nginx', icon: 'si:react', tone: 'aws', info: 'Serves the interface. Module containers are built and restarted separately.' },
      { id: 'nginx', x: 488, y: 150, label: 'Nginx', sub: 'blue or green', icon: 'si:nginx', info: 'Receives API calls and sends them to whichever copy is live. The pipeline changes this during a release.' },
      { id: 'blue', x: 666, y: 100, label: 'API, blue', sub: 'Node.js', icon: 'si:nodedotjs', info: 'One of two identical copies. While one serves, the other can be replaced.' },
      { id: 'green', x: 666, y: 200, label: 'API, green', sub: 'Node.js', icon: 'si:nodedotjs', info: 'The second copy. A release goes here first, then Nginx switches over.' },
      { id: 'turn', x: 488, y: 340, label: 'Coturn', sub: 'TURN and STUN', icon: 'lu:phone-call', info: 'Relays audio and video when two people cannot connect directly because of NAT or a strict firewall.' },
      { id: 'sync', x: 666, y: 340, label: 'Clock sync', sub: 'Node.js, 2 min', icon: 'lu:refresh-cw', info: 'A small service I wrote. Every two minutes it reads new punches from the biometric device and passes them to the HR module.' },
      { id: 'db', x: 874, y: 120, label: 'PostgreSQL', sub: 'no public IP', icon: 'si:postgresql', tone: 'data', info: 'On its own server, reachable only from inside the network. Backed up daily.' },
      { id: 'redis', x: 874, y: 230, label: 'Redis', sub: 'cache', icon: 'si:redis', tone: 'data', info: 'Caching for the API.' },
      { id: 'device', x: 666, y: 490, label: 'Time clock', sub: 'office network', icon: 'lu:fingerprint', info: 'A ZKTeco biometric reader at the office door.' },
      { id: 'phone', x: 488, y: 490, label: 'RingCentral', sub: 'calls and SMS', icon: 'lu:phone', info: 'Connected to the sales CRM: inbound and outbound calls, SMS and call history.' },
      { id: 'github', x: 84, y: 590, label: 'GitHub Actions', sub: 'pipeline', icon: 'si:githubactions', info: 'Builds the images and runs the release.' },
      { id: 'ecr', x: 288, y: 590, label: 'Amazon ECR', sub: 'image registry', icon: 'lu:package', tone: 'aws', info: 'Tagged images for every release. Rolling back means deploying an earlier tag.' },
      { id: 's3', x: 874, y: 370, label: 'Amazon S3', sub: '7 days of backups', icon: 'lu:archive', tone: 'aws', info: 'Daily PostgreSQL dumps, deleted after seven days by a lifecycle rule.' },
      { id: 'mon', x: 874, y: 590, label: 'Monitoring', sub: 'metrics, logs', icon: 'si:grafana', tone: 'watch', info: 'Prometheus, Grafana and Loki on a separate server. The app, API and certificates are checked from outside.' },
    ],
    edges: [
      { from: 'staff', to: 'web', flow: 'request' },
      { from: 'web', to: 'nginx', flow: 'request' },
      { from: 'nginx', to: 'blue', flow: 'request', via: [[576, 150], [576, 100]] },
      { from: 'nginx', to: 'green', flow: 'request', via: [[576, 150], [576, 200]] },
      { from: 'blue', to: 'db', flow: 'request', via: [[771, 100], [771, 120]] },
      { from: 'green', to: 'redis', flow: 'request', via: [[771, 200], [771, 230]] },
      { from: 'staff', to: 'turn', flow: 'request', via: [[84, 340]] },
      { from: 'device', to: 'sync', flow: 'request' },
      { from: 'sync', to: 'green', flow: 'request' },
      { from: 'phone', to: 'nginx', flow: 'request', start: [430, 462], via: [[412, 462], [412, 262], [488, 262]] },
      { from: 'github', to: 'ecr', flow: 'deploy' },
      { from: 'ecr', to: 'web', flow: 'deploy' },
      { from: 'ecr', to: 'green', flow: 'deploy', via: [[770, 590], [770, 270], [700, 270]], end: [700, 228] },
      { from: 'db', to: 's3', flow: 'backup', start: [932, 148], via: [[976, 148], [976, 370]] },
      { from: 'mon', to: 'sync', flow: 'metrics', start: [816, 575], via: [[720, 575]], end: [720, 409] },
    ],
    views: [
      { id: 'all', label: 'Infrastructure', flows: ALL, text: 'Frontend and backend run on separate servers. The API runs as two copies, and the database has no public address.' },
      { id: 'network', label: 'Network', flows: ['request'], text: 'Pages and API calls go through Nginx. Voice and video use the TURN server when a direct connection is blocked.' },
      { id: 'deploy', label: 'Deployment', flows: ['deploy'], nodes: ['nginx', 'blue'], text: 'Images come from ECR. The idle API copy is replaced first, then Nginx switches traffic to it.' },
      { id: 'data', label: 'Data', flows: ['backup'], nodes: ['redis'], text: 'PostgreSQL is dumped to S3 every day and kept for seven days.' },
      { id: 'monitoring', label: 'Monitoring', flows: ['metrics'], nodes: ['web', 'nginx'], text: 'Metrics and logs go to a separate monitoring server, which sends email alerts.' },
    ],
  },

  'central-monitoring': {
    alt: 'Central monitoring and logging platform', height: 560,
    zones: [
      { label: 'Same VPC', x: 14, y: 34, w: 190, h: 130, kind: 'vpc' },
      { label: 'Another VPC, peered', x: 14, y: 184, w: 190, h: 130, kind: 'vpc' },
      { label: 'Monitoring server (EC2)', x: 330, y: 34, w: 440, h: 480, kind: 'host' },
    ],
    nodes: [
      { id: 'same', x: 109, y: 110, label: 'App servers', sub: 'node exporter', icon: 'lu:server', tone: 'aws', info: 'Each server runs a small exporter that reports processor, memory, disk and network use.' },
      { id: 'peer', x: 109, y: 260, label: 'App servers', sub: 'exporter, Promtail', icon: 'lu:server', tone: 'aws', info: 'Reached through VPC peering. It needed routes on both sides and a security group rule on each server.' },
      { id: 'vps', x: 109, y: 370, label: 'VPS hosts', sub: 'node exporter', icon: 'lu:hard-drive', info: 'Servers outside AWS, including the one that hosts many smaller websites.' },
      { id: 'sites', x: 109, y: 470, label: '35 websites', sub: 'checked outside in', icon: 'lu:globe', info: 'Checked the way a visitor would reach them, including the certificate expiry date.' },
      { id: 'prom', x: 440, y: 185, label: 'Prometheus', sub: 'every 15 s, 30 days', icon: 'si:prometheus', tone: 'watch', info: 'Collects metrics every 15 seconds, keeps 30 days, and evaluates the alert rules.' },
      { id: 'loki', x: 440, y: 310, label: 'Loki', sub: 'logs, 30 days', icon: 'lu:scroll-text', tone: 'watch', info: 'Stores the logs that Promtail ships, so reading them no longer means logging in to each server.' },
      { id: 'blackbox', x: 440, y: 450, label: 'Blackbox', sub: 'HTTP and TLS', icon: 'lu:radar', tone: 'watch', info: 'Makes the outside checks. It prefers IPv4, which removed a set of false alarms.' },
      { id: 'grafana', x: 660, y: 310, label: 'Grafana', sub: 'dashboards', icon: 'si:grafana', tone: 'watch', info: 'One screen for servers, websites, certificates and logs.' },
      { id: 'alert', x: 660, y: 110, label: 'Alertmanager', sub: 'groups, silences', icon: 'lu:bell-ring', tone: 'watch', info: 'Groups alerts, repeats critical ones every two hours, and holds back smaller alerts when a whole server is down.' },
      { id: 'mail', x: 930, y: 110, label: 'Email', sub: 'down, recovered', icon: 'lu:mail', info: 'An email when something fails, and another when it is back. The whole path was tested before anyone relied on it.' },
      { id: 'team', x: 930, y: 310, label: 'Engineer', sub: 'browser', icon: 'lu:user-cog', info: 'Opens Grafana to see what changed around the time of an alert.' },
    ],
    edges: [
      { from: 'same', to: 'prom', flow: 'metrics', via: [[270, 110], [270, 185]] },
      { from: 'peer', to: 'prom', flow: 'metrics', start: [167, 240], via: [[270, 240], [270, 185]] },
      { from: 'vps', to: 'prom', flow: 'metrics', via: [[290, 370], [290, 185]] },
      { from: 'peer', to: 'loki', flow: 'backup', start: [167, 275], via: [[310, 275], [310, 310]] },
      { from: 'blackbox', to: 'sites', flow: 'request' },
      { from: 'blackbox', to: 'prom', flow: 'metrics', start: [398, 422], via: [[352, 422], [352, 230], [410, 230]], end: [410, 213] },
      { from: 'prom', to: 'alert', flow: 'metrics', via: [[550, 185], [550, 110]] },
      { from: 'prom', to: 'grafana', flow: 'metrics', via: [[550, 185], [550, 290]], end: [602, 290] },
      { from: 'loki', to: 'grafana', flow: 'backup', start: [498, 320], end: [602, 320] },
      { from: 'alert', to: 'mail', flow: 'metrics' },
      { from: 'team', to: 'grafana', flow: 'admin' },
    ],
    views: [
      { id: 'all', label: 'Infrastructure', flows: ALL, text: 'Three kinds of target on the left, one monitoring server in the middle, people on the right.' },
      { id: 'metrics', label: 'Metrics and alerts', flows: ['metrics'], text: 'Prometheus asks every server for its numbers. When a rule matches, Alertmanager decides who hears about it and how often.' },
      { id: 'logs', label: 'Logs', flows: ['backup'], text: 'Promtail ships container and system logs to Loki, which Grafana searches.' },
      { id: 'probes', label: 'Website checks', flows: ['request'], text: 'Blackbox Exporter requests each site from outside and records the status, speed and certificate expiry.' },
    ],
  },

  'estimation-platform': {
    alt: 'Construction estimation platform, testing environment', height: 540,
    zones: [{ label: 'EC2 testing server, Docker Compose', x: 230, y: 34, w: 610, h: 460, kind: 'host' }],
    nodes: [
      { id: 'testers', x: 90, y: 150, label: 'Testers', sub: 'HTTPS', icon: 'lu:users', info: 'The team and stakeholders trying the product on its own address.' },
      { id: 'nginx', x: 320, y: 150, label: 'Nginx', sub: 'Let’s Encrypt', icon: 'si:nginx', info: 'The only part that listens publicly. The app containers are bound to the local machine.' },
      { id: 'web', x: 530, y: 90, label: 'Frontend', sub: 'Next.js', icon: 'si:nextdotjs', info: 'The interface where drawings and estimates are managed.' },
      { id: 'api', x: 530, y: 210, label: 'Backend', sub: 'FastAPI', icon: 'si:fastapi', info: 'The application API, written in Python.' },
      { id: 'db', x: 744, y: 150, label: 'PostgreSQL', sub: 'projects, users', icon: 'si:postgresql', tone: 'data', info: 'Application data.' },
      { id: 'redis', x: 744, y: 270, label: 'Redis', sub: 'job queue, cache', icon: 'si:redis', tone: 'data', info: 'Shared state between the API and the background worker.' },
      { id: 'worker', x: 530, y: 340, label: 'AI worker', sub: 'not enabled yet', icon: 'lu:cpu', tone: 'off', info: 'Meant to process takeoffs in the background. It is switched off in this environment because one of its modules was not in the repository.' },
      { id: 'runner', x: 320, y: 430, label: 'Runner', sub: 'self-hosted', icon: 'lu:play', info: 'Runs the deployment job on the server itself, so no inbound SSH is needed for a release.' },
      { id: 'github', x: 90, y: 430, label: 'GitHub Actions', sub: 'push to main', icon: 'si:githubactions', info: 'Every push to the main branch starts a deployment.' },
    ],
    edges: [
      { from: 'testers', to: 'nginx', flow: 'request' },
      { from: 'nginx', to: 'web', flow: 'request', via: [[424, 150], [424, 90]] },
      { from: 'nginx', to: 'api', flow: 'request', via: [[424, 150], [424, 210]] },
      { from: 'api', to: 'db', flow: 'request', via: [[640, 210], [640, 150]] },
      { from: 'api', to: 'redis', flow: 'request', via: [[640, 210], [640, 270]] },
      { from: 'github', to: 'runner', flow: 'deploy' },
      { from: 'runner', to: 'api', flow: 'deploy', via: [[446, 430], [446, 232]], end: [472, 232] },
      { from: 'runner', to: 'web', flow: 'deploy', via: [[446, 430], [446, 112]], end: [472, 112] },
    ],
    views: [
      { id: 'all', label: 'Infrastructure', flows: ALL, text: 'One server runs the whole testing environment. Only Nginx is reachable from the internet.' },
      { id: 'network', label: 'Network', flows: ['request'], text: 'Nginx ends HTTPS and routes to the frontend or the API. The app containers listen on the local machine only.' },
      { id: 'deploy', label: 'Deployment', flows: ['deploy'], text: 'A push to main starts a job on the server’s own runner, which rebuilds the two app containers.' },
    ],
  },
};
