// Career facts used by the site, the terminal and the resume. Change them here only.
// Employer and client names stay out on purpose; see docs/portfolio/PORTFOLIO-QUESTIONS.md.

export const HEADLINE = 'DevOps & Cloud Engineer';
export const PITCH = 'I build and automate cloud infrastructure, delivery pipelines and reliable production environments.';

/** Scale of the current job. Each figure is from the current CV. */
export const SCALE = [
  { value: '14', label: 'production projects in my care' },
  { value: '13', label: 'servers under central monitoring' },
  { value: '35', label: 'websites checked from outside' },
  { value: '1', label: 'DevOps engineer: me' },
];

/** From electrical engineering to production automation, oldest first. */
export const PATH = [
  { ref: 'a1e', title: 'Electrical Engineering', text: 'BSc from UET Lahore, 2022. It taught me to trace a fault from the symptom back to the source.' },
  { ref: '5b0', title: 'Linux administration', text: 'I taught Linux, Python and cloud labs to university students, and trained in server administration on the side.' },
  { ref: 'c47', title: 'Cloud infrastructure', text: 'AWS networks with public and private subnets, bastion access and databases that never face the internet.' },
  { ref: '9d2', title: 'DevOps engineering', text: 'Pipelines that build, scan and ship Docker images, with blue-green releases behind Nginx.' },
  { ref: 'f08', title: 'Production automation', text: 'Monitoring, tested backups and scripts for a full production estate. Terraform and Ansible are being rolled out now.' },
];

export interface Role {
  ref: string;
  title: string;
  org: string;
  place: string;
  from: string;
  to: string;
  /** main = DevOps and lab work, side = part-time or training that ran alongside */
  lane: 'main' | 'side';
  summary: string;
  points: string[];
  challenge?: { problem: string; fix: string; href: string };
  stack: string[];
}

export const ROLES: Role[] = [
  {
    ref: 'HEAD', title: 'DevOps Engineer', org: 'US-based software company', place: 'Lahore, Pakistan', from: 'November 2025', to: 'Present', lane: 'main',
    summary: 'I run production on my own: the network, the releases, the backups and the alert that arrives when something breaks.',
    points: [
      'Look after AWS and Linux infrastructure for 14 production projects and more than 50 live websites.',
      'Designed AWS networks with a dedicated VPC, public and private subnets, security groups and bastion access.',
      'Built GitHub Actions pipelines that build Docker images, push them to Amazon ECR and release them blue-green behind Nginx.',
      'Built one monitoring and logging platform for 13 servers and 35 websites with Prometheus, Grafana and Loki.',
      'Automated daily PostgreSQL backups to Amazon S3 with 7-day retention, and tested the restores.',
      'Cut the monthly AWS bill by about 28% without changing the production servers.',
      'Hardened Linux servers, and moved 17 Node.js apps from root to their own users.',
    ],
    challenge: {
      problem: 'A database move caused a one-hour outage: one copy of the API still pointed at the old server.',
      fix: 'I followed the request path from Nginx inwards, switched traffic to the healthy copy and rebuilt the other one.',
      href: '/work/private-database/',
    },
    stack: ['AWS', 'Docker', 'GitHub Actions', 'Nginx', 'PostgreSQL', 'Redis', 'Prometheus', 'Grafana', 'Loki', 'Linux', 'Bash', 'Python'],
  },
  {
    ref: '7e3', title: 'DevOps Trainer, part-time', org: 'NexSkill (OZI Group)', place: 'Lahore, Pakistan', from: 'July 2026', to: 'Present', lane: 'side',
    summary: 'Hands-on classes for people moving into DevOps, taught alongside my production work.',
    points: [
      'Teach Linux, AWS, Docker, Kubernetes, Terraform, Ansible and CI/CD through labs.',
      'Guide students through deployment projects, and through debugging pipelines, Nginx and SSL when they break.',
    ],
    stack: ['Kubernetes', 'Terraform', 'Ansible', 'Jenkins', 'GitHub Actions', 'Docker'],
  },
  {
    ref: '4c9', title: 'Lab Engineer', org: 'Riphah International University', place: 'Lahore, Pakistan', from: 'March 2024', to: 'November 2025', lane: 'main',
    summary: 'Ran practical labs in cloud computing, Python and Linux for undergraduate students.',
    points: [
      'Taught more than 200 students across cloud computing, programming and ICT labs.',
      'Wrote lab manuals and assessment rubrics, and kept the lab environments working.',
    ],
    stack: ['Python', 'Linux', 'AWS'],
  },
  {
    ref: '2af', title: 'AIOps Intern, DevOps and SysOps', org: 'Al-Nafi International College', place: 'Remote', from: 'March 2024', to: 'March 2025', lane: 'side',
    summary: 'A one-year training internship, completed alongside the lab engineer role.',
    points: [
      'Completed labs in Linux administration, Docker, Kubernetes and CI/CD pipelines.',
      'Provisioned machines with Vagrant, configured them with Ansible and wrote Python for routine admin tasks.',
      'Practised server hardening, vulnerability assessment and incident response in security labs.',
    ],
    stack: ['Linux', 'Docker', 'Kubernetes', 'Ansible', 'Python'],
  },
];

export interface Credential { title: string; org: string; when: string; note: string }
export const EDUCATION: Credential[] = [
  { title: 'Diploma in Artificial Intelligence Operations', org: 'Al-Nafi International College, awarded by EduQual', when: 'October 2025', note: 'EduQual Level 6, Grade A. Units include Docker, Ansible, Kubernetes, Bash and Python automation.' },
  { title: 'BSc Electrical Engineering', org: 'University of Engineering and Technology, Lahore', when: '2022', note: 'Four-year degree, 2018 to 2022.' },
];
export const CERTIFICATIONS: Credential[] = [
  { title: 'KodeKloud Engineer: Linux, Level 1', org: 'KodeKloud', when: 'Earned', note: 'Task-based Linux administration on live lab servers.' },
];
export const IN_PROGRESS = ['AWS Certified Solutions Architect – Associate', 'Certified Kubernetes Administrator (CKA)', 'HashiCorp Certified: Terraform Associate'];
