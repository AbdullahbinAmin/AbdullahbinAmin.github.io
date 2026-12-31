---
order: 2
name: "Docker containerization"
title: "Docker Containerization Services for Web Apps"
description: "Your app packaged in small, secure Docker images with Compose files for development, staging and production. Built by an engineer who runs Docker in production."
heading: "Your app, packaged so it runs the same everywhere"
summary: "I put your app and its services into Docker: small images, clear configuration and one command to start everything, on a laptop or on a server."
short: "Small, secure images and one command to start the whole app, on any machine."
includes:
  - "Dockerfiles with small final images"
  - "Docker Compose for every environment"
  - "Configuration and secrets kept out of images"
  - "Health checks and restart rules"
  - "Notes your developers can follow"
icon: "lu:container"
problem: "“It works on my machine.” New developers need days to set up, and the server runs versions nobody wrote down."
solution: "One image that holds the app and everything it needs, built the same way every time and started with one command."
steps:
  - name: "Map the app"
    text: "Processes, ports, files it writes, settings it needs."
  - name: "Write the images"
    text: "Multi-stage builds, a normal user instead of root, and a pinned base image."
  - name: "Compose the services"
    text: "App, database, cache and proxy described in one file for each environment."
  - name: "Test the failures"
    text: "Kill a container, restart the host, fill the disk, and check what happens."
stack: ["Docker", "Docker Compose", "Nginx", "Amazon ECR", "Trivy"]
work: ["erp-platform", "ecommerce-uae", "estimation-platform"]
useCases:
  - title: "Setup takes days"
    situation: "Each new developer installs a database, a cache and three language versions by hand."
    risk: "Everyone ends up with a slightly different setup, and bugs appear on one machine only."
    approach: "Describe the whole app in one Compose file, with sample data and sensible defaults."
    outcome: "A new developer runs one command and starts working."
  - title: "The image is huge and slow"
    situation: "Builds take a long time, and every deploy moves gigabytes."
    risk: "Slow releases are postponed, and large images carry more software that can have holes."
    approach: "Split build and runtime stages, order the layers so dependencies are cached, and drop what the app does not need."
    outcome: "A smaller image, faster builds and fewer packages to patch."
cta:
  heading: "Want your app in Docker?"
  text: "Tell me what it is built with. In 15 minutes I can tell you what will be easy, what will not, and where I would start."
faq:
  - q: "Will my app run slower in Docker?"
    a: "On a Linux server the difference is usually too small to notice. Memory limits and slow disk mounts cause most complaints, and both can be set up properly."
  - q: "Should the database run in Docker too?"
    a: "It can. I do it where it suits the setup, with data on a proper volume and backups outside the server. A managed database is the better choice if you would rather not look after it."
  - q: "Do I need Kubernetes afterwards?"
    a: "Not because of Docker. One or a few servers with Compose serve many businesses well."
---

## What a good image looks like

**Small.** Build tools stay in the first stage. The final image holds the app and what it needs to run.

**Predictable.** Base images are pinned to a version. Each image is tagged with the commit it came from, never just `latest`.

**Safe.** The app runs as a normal user. Passwords come from the environment or a secret store, not from the image.

**Honest about its health.** A health check tells Docker, and the pipeline, whether the app really answers.

## Lessons from running Docker in production

**A restart does not read new settings.** A container keeps the environment it was created with. After changing a setting, the container has to be recreated. Forgetting this on one of two copies [caused an outage I wrote about](/work/private-database/).

**Docker opens ports past your firewall.** A published port can be reachable even when the firewall says it is closed. I bind internal services to the local machine or a private network, then check from outside.

**Files belong outside the container.** Uploads and database files go to a volume or to S3. Then a container can be thrown away and replaced at any time.

<details>
<summary>Technical detail: the shape of a multi-stage Dockerfile</summary>

```
FROM node:24-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-slim
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
USER node
HEALTHCHECK CMD node dist/health.js
CMD ["node", "dist/server.js"]
```

</details>
