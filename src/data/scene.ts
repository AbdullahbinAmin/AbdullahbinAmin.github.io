// The hero scene. One description, drawn twice: as isometric SVG at build time (HeroScene.astro)
// and as WebGL in the browser (scripts/hero-webgl.ts). Both use the same true isometric
// projection, so the WebGL canvas lands exactly on top of the SVG.
//
// World axes: x runs right and down the screen, z runs left and down, y is up.
export type Tone = 'ground' | 'base' | 'blue' | 'cyan' | 'green' | 'orange' | 'violet';
export interface Shape {
  node: string;
  kind: 'box' | 'cyl';
  /** centre of the footprint, and the height of the underside */
  at: [x: number, y: number, z: number];
  /** width (x), height (y), depth (z). Cylinders use width as diameter. */
  size: [number, number, number];
  tone: Tone;
  /** Moves or lights up during the deployment. */
  role?: string;
}
export interface SceneNode { id: string; name: string; info: string; label: [number, number, number]; side?: 'below' }
export interface Wire { id: string; kind: 'deploy' | 'request' | 'data' | 'metrics'; points: [number, number][] }

export const VIEW = { w: 1080, h: 620, cx: -0.87, cz: -0.13, unit: 60 };
const C = Math.cos(Math.PI / 6), S = 0.5;
/** World position to SVG position. */
export const project = (x: number, y: number, z: number): [number, number] => {
  const u = x - VIEW.cx, v = z - VIEW.cz;
  return [VIEW.w / 2 + (u - v) * C * VIEW.unit, VIEW.h / 2 + (u + v) * S * VIEW.unit - y * VIEW.unit];
};

const shapes: Shape[] = [];
const box = (node: string, at: Shape['at'], size: Shape['size'], tone: Tone, role?: string) => shapes.push({ node, kind: 'box', at, size, tone, role });
const cyl = (node: string, at: Shape['at'], size: Shape['size'], tone: Tone, role?: string) => shapes.push({ node, kind: 'cyl', at, size, tone, role });

// Order matters for the SVG: things further back are drawn first.
// Monitoring: an upright screen with bars.
box('monitoring', [0.7, 0, -6.1], [2, 0.14, 1.3], 'base');
box('monitoring', [0.7, 0.14, -6.45], [1.8, 1.5, 0.16], 'violet', 'screen');
[0.5, 0.85, 0.62, 1.05].forEach((h, i) => box('monitoring', [0.08 + i * 0.41, 0.3, -6.33], [0.22, h, 0.06], 'green', `bar-${i}`));

// The AWS network everything on the right lives in.
box('cloud', [0.75, -0.14, -1.55], [8, 0.14, 5.6], 'ground');

// Two worker nodes, each running four pods.
for (const [n, z] of [['w1', -3.1], ['w2', -0.05]] as const) {
  box('cluster', [0.7, 0, z], [1.9, 0.34, 1.9], 'base');
  [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]].forEach(([dx, dz], i) =>
    box('cluster', [0.7 + dx, 0.34, z + dz], [0.56, 0.5, 0.56], 'blue', `pod-${n}-${i}`));
}
box('lb', [-2.1, 0, -1.55], [0.9, 0.36, 2], 'base');
box('lb', [-2.1, 0.36, -1.55], [0.44, 0.24, 1.5], 'cyan', 'lb');
for (let i = 0; i < 3; i++) cyl('database', [3.5, i * 0.42, -1.55], [1.4, 0.34, 1.4], i === 2 ? 'cyan' : 'base', `disk-${i}`);
box('storage', [6.35, -0.14, -1.55], [1.5, 0.16, 1.5], 'base');
box('storage', [6.35, 0.02, -1.55], [1.06, 0.8, 1.06], 'orange', 'bucket');

box('visitors', [-5.3, -0.14, -1.55], [1.2, 0.16, 1.2], 'base');
[[-0.24, -0.24, 0.7], [0.24, 0.24, 0.5]].forEach(([dx, dz, h]) => cyl('visitors', [-5.3 + dx, 0.02, -1.55 + dz], [0.36, h, 0.36], 'cyan'));

// Delivery side, along the front edge.
box('repo', [-5.6, -0.14, 3.6], [1.7, 0.16, 1.7], 'base');
[0, 1, 2].forEach((i) => box('repo', [-5.6, 0.02 + i * 0.3, 3.6], [1.2, 0.2, 1.2], i === 2 ? 'blue' : 'base', `commit-${i}`));
box('pipeline', [-2.45, -0.14, 3.6], [3, 0.16, 1.3], 'base');
[0, 1, 2, 3].forEach((i) => box('pipeline', [-3.5 + i * 0.7, 0.02, 3.6], [0.46, 0.46, 0.7], 'base', `stage-${i}`));
box('registry', [0.7, -0.14, 3.6], [1.7, 0.16, 1.7], 'base');
[[0, 0, 0], [0, 1, 0], [0, 0, 1], [0, 1, 1]].forEach(([, y, z], i) =>
  box('registry', [0.7, 0.02 + y * 0.42, 3.25 + z * 0.66], [1.2, 0.36, 0.54], i === 3 ? 'blue' : 'base', i === 3 ? 'image' : undefined));

export const SHAPES = shapes;

export const NODES: SceneNode[] = [
  { id: 'repo', name: 'GitHub', info: 'Every change starts as a commit. Nothing reaches a server any other way.', label: [-5.6, 1.5, 3.6] },
  { id: 'pipeline', name: 'CI/CD pipeline', info: 'Tests, scans and builds the code. If one step fails, the release stops here.', label: [-2.45, 1.1, 3.6] },
  { id: 'registry', name: 'Image registry', info: 'Keeps every image under its commit tag, so going back is just another deploy.', label: [0.7, 1.45, 3.6] },
  { id: 'visitors', name: 'Visitors', info: 'People using the app. They should never notice a release.', label: [-5.3, 1.4, -1.55] },
  { id: 'lb', name: 'Load balancer', info: 'Sends each request to a healthy copy of the app.', label: [-2.1, 1.2, -1.55] },
  { id: 'cluster', name: 'Kubernetes cluster', info: 'Two worker nodes running the app’s pods. New pods must pass a health check before old ones go.', label: [0.7, 1.55, -3.1] },
  { id: 'database', name: 'Database', info: 'Private subnet, no public address. Only the app can reach it.', label: [3.5, 1.85, -1.55] },
  { id: 'storage', name: 'Object storage', info: 'Uploads and nightly database backups, kept away from the servers.', label: [6.35, 1.45, -1.55] },
  { id: 'monitoring', name: 'Monitoring', info: 'Collects metrics from every part and raises the alarm when one stops answering.', label: [0.7, 2.35, -6.4] },
];

export const WIRES: Wire[] = [
  { id: 'repo-pipeline', kind: 'deploy', points: [[-4.7, 3.6], [-4, 3.6]] },
  { id: 'pipeline-registry', kind: 'deploy', points: [[-0.9, 3.6], [-0.2, 3.6]] },
  { id: 'registry-cluster', kind: 'deploy', points: [[0.7, 2.7], [0.7, 0.95]] },
  { id: 'visitors-lb', kind: 'request', points: [[-4.65, -1.55], [-2.6, -1.55]] },
  { id: 'lb-w1', kind: 'request', points: [[-1.6, -1.55], [-0.95, -1.55], [-0.95, -3.1], [-0.3, -3.1]] },
  { id: 'lb-w2', kind: 'request', points: [[-1.6, -1.55], [-0.95, -1.55], [-0.95, -0.05], [-0.3, -0.05]] },
  { id: 'w1-db', kind: 'data', points: [[1.7, -3.1], [2.2, -3.1], [2.2, -1.55], [2.75, -1.55]] },
  { id: 'w2-db', kind: 'data', points: [[1.7, -0.05], [2.2, -0.05], [2.2, -1.55], [2.75, -1.55]] },
  { id: 'db-storage', kind: 'data', points: [[4.25, -1.55], [5.6, -1.55]] },
  { id: 'cluster-monitoring', kind: 'metrics', points: [[0.7, -4.1], [0.7, -5.4]] },
];

const LIVE = ['visitors-lb', 'lb-w1', 'lb-w2', 'w1-db', 'w2-db'];
export interface Step { title: string; text: string; nodes: string[]; wires: string[]; stages: number; image: boolean; pods: 'old' | 'half' | 'new'; metrics: boolean }
const step = (title: string, text: string, nodes: string[], wires: string[], stages = 4, image = true, pods: Step['pods'] = 'old', metrics = false): Step =>
  ({ title, text, nodes, wires, stages, image, pods, metrics });

/** The ten steps of the release. `stages` counts how many pipeline blocks are lit. */
export const STEPS: Step[] = [
  step('Code is pushed', 'A developer pushes a commit to the main branch.', ['repo'], [], 0, false),
  step('The pipeline starts', 'GitHub triggers the workflow for that commit.', ['repo', 'pipeline'], ['repo-pipeline'], 0, false),
  step('Tests run', 'Automated tests run first. A failure stops the release here.', ['pipeline'], [], 1, false),
  step('Security checks pass', 'Dependencies and settings are scanned for known problems.', ['pipeline'], [], 2, false),
  step('The image is built', 'The app is packed into a Docker image, tagged with the commit.', ['pipeline'], [], 3, false),
  step('The image is stored', 'The tagged image is pushed to the registry.', ['pipeline', 'registry'], ['pipeline-registry'], 4, true),
  step('The release rolls out', 'The cluster pulls the new image and starts new pods beside the old ones.', ['registry', 'cluster'], ['registry-cluster'], 4, true, 'half'),
  step('New pods turn healthy', 'Each one passes its health check before an old pod is removed.', ['cluster'], [], 4, true, 'new'),
  step('Traffic flows', 'The load balancer shares requests between the healthy pods.', ['visitors', 'lb', 'cluster', 'database'], LIVE, 4, true, 'new'),
  step('Monitoring takes over', 'Metrics arrive from the new version, and backups leave for storage.', ['cluster', 'monitoring', 'storage'], ['cluster-monitoring', 'db-storage', ...LIVE], 4, true, 'new', true),
];
