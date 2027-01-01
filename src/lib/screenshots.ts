import type { ImageMetadata } from 'astro';
import dashboard from '../assets/work/dashboard.png';
import blocked from '../assets/work/blocked-targets.png';
import grafana from '../assets/work/lab/grafana-overview.png';
import alertEmail from '../assets/work/lab/alert-email.png';
import ciRuns from '../assets/work/lab/ci-runs.png';
import ciSteps from '../assets/work/lab/ci-run-steps.png';
import pdOutage from '../assets/work/lab/term-pd-outage.png';
import pdFix from '../assets/work/lab/term-pd-fix.png';
import ssPm2 from '../assets/work/lab/term-ss-pm2.png';
import ssHardening from '../assets/work/lab/term-ss-hardening.png';
import dockerFirewall from '../assets/work/lab/term-docker-firewall.png';
import email from '../assets/work/lab/term-email.png';

export type Shot = { src: ImageMetadata; alt: string; caption: string };
export type Shots = { lab: boolean; items: Shot[] };

// 'lab: true' screenshots come from a personal VM that rebuilds each setup (~/devops-portfolio-lab).
// They are real output from that VM, never from an employer's systems; the page says so under "Rebuilt on my own server".
export const SCREENSHOTS: Record<string, Shots> = {
  'mail-dashboard': { lab: false, items: [
    { src: dashboard, alt: 'Dashboard showing totals for sent, delivered, bounced and deferred email, with separate counts for Gmail, Yahoo and Outlook.', caption: 'The overview page. All figures are demo data.' },
    { src: blocked, alt: 'Blocklist manager with a form to block a domain or address and a list of two blocked targets.', caption: 'Blocking a bad address without editing Postfix files.' },
  ] },
  'aws-production': { lab: true, items: [
    { src: grafana, alt: 'Grafana dashboard with CPU, memory and disk gauges, two firing alerts, a list of five websites with one marked down, response times against a 3 second line, certificate expiry and container logs.', caption: 'One screen for servers, websites, certificates and logs. Here one site was stopped and another slowed on purpose, so two alerts are firing.' },
    { src: alertEmail, alt: 'Inbox with three alert emails: a website down alert, a slow website warning, and a resolved message for the site that was down. The down alert is open.', caption: 'The alert email for the stopped site, and the resolved message once it came back.' },
  ] },
  'private-database': { lab: true, items: [
    { src: pdOutage, alt: 'Terminal: the database listens publicly, the copy is made, only the blue API copy is recreated, the old database is removed, and login returns 503 because Nginx sends traffic to the green copy, which still points at the old database.', caption: 'The mistake, replayed: only one copy of the API was recreated, and Nginx was sending traffic to the other one.' },
    { src: pdFix, alt: 'Terminal: Nginx is pointed at the blue copy and login returns 200, green is recreated with the new address, and nothing listens publicly on the database port.', caption: 'The fix: send traffic to the right copy, recreate the other, then confirm the database has no public port.' },
  ] },
  'self-hosted-ci': { lab: true, items: [
    { src: ciSteps, alt: 'A successful deploy run with steps: checkout, copy the code to the app folder, build and recreate containers, restart the gateway, check through the gateway.', caption: 'A deploy run on a runner installed on the target server, including the gateway restart.' },
    { src: ciRuns, alt: 'Three successful deploy runs, one for each push to the main branch of a private repository.', caption: 'Every push to main deploys. This setup uses Gitea, which runs the same workflow format as GitHub Actions.' },
  ] },
  'shared-server': { lab: true, items: [
    { src: ssPm2, alt: 'Terminal: a Node app runs as root; started as its own user it fails with EACCES on port 81; after lowering the unprivileged port start it runs as the site user.', caption: 'Moving an app off root, including the port error that followed and the fix.' },
    { src: ssHardening, alt: 'Terminal: a PHP file in the uploads folder returns 200, then 403 after the Nginx rule; fail2ban shows five jails and one address banned after repeated WordPress login attempts.', caption: 'PHP blocked in uploads, and fail2ban banning an address after a burst of login attempts.' },
    { src: dockerFirewall, alt: 'Terminal: the firewall drops port 5433, but a laptop can still connect because Docker published the port; after a DOCKER-USER rule the connection times out.', caption: 'Why Docker ports need their own rule: the firewall said closed, but the port was reachable until the DOCKER-USER rule.' },
  ] },
  'email-delivery': { lab: true, items: [
    { src: email, alt: 'Terminal: Postfix prefers IPv4; SPF passes over IPv4 and soft-fails over IPv6; the DKIM key is stored as two strings; a signed message passes DKIM, and fails against a record cut at 255 characters.', caption: 'The SPF and DKIM problems from this case study, reproduced with documentation IP addresses.' },
  ] },
};
