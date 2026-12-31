// The technology map. "production" means used on live systems; "practice" means labs, teaching,
// assessments or public projects. Nothing is listed without one of the two.
export type Level = 'production' | 'practice';
export interface Skill {
  id: string;
  name: string;
  /** Icon name: "si:docker" from Simple Icons or "lu:network" from Lucide. */
  icon: string;
  level: Level;
  purpose: string;
  used: string;
  with: string[];
  work?: string[];
}
export interface SkillGroup { id: string; name: string; skills: Skill[] }

const p = 'production' as const, l = 'practice' as const;

export const SKILL_GROUPS: SkillGroup[] = [
  { id: 'delivery', name: 'CI/CD and GitOps', skills: [
    { id: 'git', name: 'Git and GitHub', icon: 'si:git', level: p, purpose: 'Version control', used: 'Every release starts from a commit. I also moved about 40 repositories into one GitHub organisation with teams and access rules.', with: ['github-actions', 'jenkins', 'gitlab', 'argo-cd'] },
    { id: 'github-actions', name: 'GitHub Actions', icon: 'si:githubactions', level: p, purpose: 'Build and deployment pipelines', used: 'Builds images, signs in to AWS through OIDC and releases to production. I run self-hosted runners where build minutes or network access call for them.', with: ['git', 'docker', 'ecr', 'trivy', 'iam', 'ec2'], work: ['self-hosted-ci', 'contractor-directory', 'erp-platform'] },
    { id: 'jenkins', name: 'Jenkins', icon: 'si:jenkins', level: l, purpose: 'Self-managed CI server', used: 'I teach it in DevOps classes and use it in lab pipelines.', with: ['git', 'docker'] },
    { id: 'gitlab', name: 'GitLab CI/CD', icon: 'si:gitlab', level: l, purpose: 'Pipelines built into GitLab', used: 'Lab pipelines and teaching.', with: ['git', 'docker'] },
    { id: 'azure-devops', name: 'Azure DevOps', icon: 'lu:cloud', level: l, purpose: 'Pipelines on Microsoft Azure', used: 'A practice pipeline for a three-tier app that released to AKS.', with: ['kubernetes', 'argo-cd'] },
    { id: 'argo-cd', name: 'Argo CD', icon: 'si:argo', level: l, purpose: 'GitOps releases for Kubernetes', used: 'Practice setups where the cluster follows what is in Git.', with: ['git', 'kubernetes'] },
  ] },
  { id: 'containers', name: 'Containers and orchestration', skills: [
    { id: 'docker', name: 'Docker', icon: 'si:docker', level: p, purpose: 'Packages an app with everything it needs', used: 'Every product I run ships as an image, so what was tested is what goes live.', with: ['compose', 'ecr', 'github-actions', 'trivy', 'nginx', 'ubuntu'], work: ['erp-platform', 'ecommerce-uae', 'contractor-directory'] },
    { id: 'compose', name: 'Docker Compose', icon: 'lu:layers', level: p, purpose: 'Runs several containers as one app', used: 'Runs app stacks on EC2, including the paired blue and green copies used for releases.', with: ['docker', 'nginx', 'postgresql', 'redis'], work: ['erp-platform', 'ecommerce-uae', 'private-database'] },
    { id: 'ecr', name: 'Amazon ECR', icon: 'lu:package', level: p, purpose: 'Stores container images', used: 'Holds tagged images from the pipeline. Lifecycle policies expire the old ones.', with: ['docker', 'github-actions', 'iam'], work: ['contractor-directory', 'erp-platform'] },
    { id: 'kubernetes', name: 'Kubernetes', icon: 'si:kubernetes', level: l, purpose: 'Schedules containers across many machines', used: 'I deployed Open edX on Amazon EKS for a technical assessment, and I teach it. My production apps run on Docker Compose.', with: ['eks', 'helm', 'argo-cd', 'docker', 'prometheus'], work: ['openedx-eks'] },
    { id: 'eks', name: 'Amazon EKS', icon: 'lu:ship-wheel', level: l, purpose: 'Managed Kubernetes on AWS', used: 'Worker nodes in private subnets, IRSA for storage access and pod autoscaling, built for an assessment.', with: ['kubernetes', 'vpc', 'iam', 'ec2'], work: ['openedx-eks'] },
    { id: 'helm', name: 'Helm', icon: 'si:helm', level: l, purpose: 'Packages Kubernetes manifests', used: 'Covered in my public beginner’s guide to Kubernetes.', with: ['kubernetes'] },
  ] },
  { id: 'cloud', name: 'AWS cloud', skills: [
    { id: 'ec2', name: 'Amazon EC2', icon: 'lu:server', level: p, purpose: 'Virtual servers', used: 'Separate servers for frontend, backend, database, bastion and monitoring, sized to real use.', with: ['vpc', 'docker', 'security-groups', 'ubuntu', 'cloudwatch'], work: ['aws-production', 'contractor-directory', 'aws-cost-cleanup'] },
    { id: 's3', name: 'Amazon S3', icon: 'lu:archive', level: p, purpose: 'Object storage', used: 'Holds app uploads and daily database backups, with lifecycle rules that enforce retention.', with: ['postgresql', 'iam', 'vpc'], work: ['contractor-directory', 'aws-cost-cleanup'] },
    { id: 'iam', name: 'IAM and OIDC', icon: 'lu:key-round', level: p, purpose: 'Decides who and what may do things in AWS', used: 'Pipelines assume a role through OIDC, so no long-lived AWS keys sit in GitHub.', with: ['github-actions', 'ecr', 's3', 'eks'], work: ['contractor-directory'] },
    { id: 'cost', name: 'Cost Explorer', icon: 'lu:chart-column', level: p, purpose: 'Shows where the bill comes from', used: 'Found the waste behind a jump in the bill. The clean-up cut it by about 28%.', with: ['ec2', 's3', 'vpc', 'cloudwatch'], work: ['aws-cost-cleanup'] },
    { id: 'rds', name: 'Amazon RDS', icon: 'lu:database', level: l, purpose: 'Managed databases', used: 'MySQL 8 for the Open edX assessment. My production databases run on EC2.', with: ['vpc', 'eks', 'mysql'], work: ['openedx-eks'] },
  ] },
  { id: 'network', name: 'Networking and web', skills: [
    { id: 'vpc', name: 'VPC and subnets', icon: 'lu:network', level: p, purpose: 'The private network everything runs in', used: 'Public subnets for the frontend and bastion, private ones for backend and data, and peering for monitoring.', with: ['ec2', 'security-groups', 's3', 'prometheus'], work: ['contractor-directory', 'central-monitoring'] },
    { id: 'nginx', name: 'Nginx', icon: 'si:nginx', level: p, purpose: 'Reverse proxy and web server', used: 'Handles HTTPS, routes requests and switches traffic between blue and green.', with: ['compose', 'tls', 'cloudflare', 'docker'], work: ['erp-platform', 'private-database', 'ecommerce-uae'] },
    { id: 'cloudflare', name: 'Cloudflare and DNS', icon: 'si:cloudflare', level: p, purpose: 'DNS, proxy and email routing', used: 'Sits in front of the store, holds DNS for many sites and forwards mail correctly.', with: ['nginx', 'tls'], work: ['ecommerce-uae', 'email-delivery'] },
    { id: 'tls', name: 'SSL/TLS', icon: 'si:letsencrypt', level: p, purpose: 'Encrypts traffic', used: 'Let’s Encrypt certificates that renew themselves, with alerts well before expiry.', with: ['nginx', 'cloudflare', 'prometheus'], work: ['central-monitoring', 'aws-production'] },
  ] },
  { id: 'observability', name: 'Monitoring and logging', skills: [
    { id: 'prometheus', name: 'Prometheus', icon: 'si:prometheus', level: p, purpose: 'Collects metrics and evaluates alerts', used: 'Watches 13 servers and 35 websites from one place.', with: ['grafana', 'alertmanager', 'ec2', 'vpc'], work: ['central-monitoring', 'aws-production'] },
    { id: 'grafana', name: 'Grafana', icon: 'si:grafana', level: p, purpose: 'Dashboards', used: 'One screen for servers, websites, certificates and logs.', with: ['prometheus', 'loki'], work: ['central-monitoring'] },
    { id: 'loki', name: 'Loki and Promtail', icon: 'lu:scroll-text', level: p, purpose: 'Collects logs in one place', used: 'Replaced logging in to each server to read its logs.', with: ['grafana', 'docker'], work: ['central-monitoring'] },
    { id: 'alertmanager', name: 'Alertmanager', icon: 'lu:bell-ring', level: p, purpose: 'Groups alerts and sends them', used: 'Emails on failure and on recovery, and holds back the noise when a whole server is unreachable.', with: ['prometheus'], work: ['central-monitoring'] },
    { id: 'cloudwatch', name: 'CloudWatch', icon: 'lu:activity', level: p, purpose: 'AWS logs and metrics', used: 'Set log retention to 14 days, so logs no longer pile up for ever.', with: ['ec2', 'cost'], work: ['aws-cost-cleanup'] },
    { id: 'elk', name: 'ELK Stack', icon: 'si:elasticstack', level: l, purpose: 'Log search and analysis', used: 'Labs and teaching. In production I use Loki.', with: ['docker'] },
  ] },
  { id: 'systems', name: 'Linux and scripting', skills: [
    { id: 'ubuntu', name: 'Ubuntu and Debian', icon: 'si:ubuntu', level: p, purpose: 'Server operating system', used: 'The base of the application servers I look after.', with: ['docker', 'ssh', 'bash', 'ec2'], work: ['aws-production'] },
    { id: 'rhel', name: 'RHEL family', icon: 'si:redhat', level: p, purpose: 'Server operating system', used: 'I audited and hardened an AlmaLinux server hosting about 70 websites. RHEL and CentOS also come up in my teaching labs.', with: ['ssh', 'bash', 'fail2ban'], work: ['shared-server'] },
    { id: 'bash', name: 'Bash', icon: 'si:gnubash', level: p, purpose: 'Shell scripts', used: 'Backup jobs, deploy scripts that keep sites online during a release, and server checks.', with: ['ubuntu', 'rhel', 'postgresql', 's3'], work: ['contractor-directory', 'self-hosted-ci'] },
    { id: 'python', name: 'Python', icon: 'si:python', level: p, purpose: 'Automation and tools', used: 'Turns attendance data into payroll sheets. I also wrote InfraKG, an open-source tool that maps how infrastructure code depends on itself.', with: ['terraform', 'kubernetes'], work: ['aws-production'] },
    { id: 'powershell', name: 'Windows Server and PowerShell', icon: 'lu:square-terminal', level: p, purpose: 'Windows administration', used: 'Windows Server with Active Directory and DHCP, on a VMware ESXi host.', with: [] },
  ] },
  { id: 'iac', name: 'Infrastructure as code', skills: [
    { id: 'terraform', name: 'Terraform', icon: 'si:terraform', level: l, purpose: 'Describes cloud resources as code', used: 'I am bringing live infrastructure under Terraform in stages. That work is still in progress, so it is marked as practice.', with: ['vpc', 'ec2', 'iam', 'ansible', 'python'] },
    { id: 'ansible', name: 'Ansible', icon: 'si:ansible', level: l, purpose: 'Configures servers the same way every time', used: 'Playbooks for server setup, in progress at work and taught in class.', with: ['ubuntu', 'rhel', 'terraform'] },
    { id: 'cloudformation', name: 'CloudFormation', icon: 'lu:file-code', level: l, purpose: 'AWS’s own infrastructure as code', used: 'Workshop material for provisioning a VPC, IAM roles and EC2.', with: ['vpc', 'ec2', 'iam'] },
  ] },
  { id: 'data', name: 'Databases and cache', skills: [
    { id: 'postgresql', name: 'PostgreSQL', icon: 'si:postgresql', level: p, purpose: 'Relational database', used: 'Runs on private servers with daily backups to S3 and tested restores. I also added indexes to speed up slow queries.', with: ['s3', 'redis', 'bash', 'compose'], work: ['private-database', 'contractor-directory', 'erp-platform'] },
    { id: 'mysql', name: 'MySQL', icon: 'si:mysql', level: p, purpose: 'Relational database', used: 'Behind the WordPress sites I look after.', with: ['rhel', 'rds'], work: ['shared-server'] },
    { id: 'redis', name: 'Redis', icon: 'si:redis', level: p, purpose: 'In-memory cache', used: 'Caches queries and holds sessions, which takes load off the database.', with: ['postgresql', 'compose'], work: ['contractor-directory', 'ecommerce-uae'] },
  ] },
  { id: 'security', name: 'Security', skills: [
    { id: 'security-groups', name: 'Security groups and firewalls', icon: 'lu:shield', level: p, purpose: 'Allow only the traffic each server needs', used: 'Security groups between AWS tiers, UFW and firewalld on the servers themselves.', with: ['vpc', 'ec2', 'ssh'], work: ['contractor-directory', 'shared-server'] },
    { id: 'ssh', name: 'SSH hardening and bastions', icon: 'lu:lock-keyhole', level: p, purpose: 'Controls administrative access', used: 'Key-only logins, and one bastion host as the way into private servers.', with: ['security-groups', 'ubuntu', 'rhel'], work: ['aws-production', 'shared-server'] },
    { id: 'fail2ban', name: 'Fail2ban', icon: 'lu:ban', level: p, purpose: 'Bans addresses that keep failing to log in', used: 'Protects SSH and WordPress logins on a shared server.', with: ['rhel', 'security-groups'], work: ['shared-server'] },
    { id: 'trivy', name: 'Trivy', icon: 'si:trivy', level: l, purpose: 'Scans images for known vulnerabilities', used: 'Image scanning in practice pipelines, and part of the pipelines I recommend.', with: ['docker', 'github-actions'] },
  ] },
];
export const SKILLS = SKILL_GROUPS.flatMap((g) => g.skills.map((s) => ({ ...s, group: g.id, groupName: g.name })));
const ids = new Set(SKILLS.map((s) => s.id));
for (const s of SKILLS) for (const w of s.with) if (!ids.has(w)) throw new Error(`skills.ts: ${s.id} links to unknown "${w}"`);
