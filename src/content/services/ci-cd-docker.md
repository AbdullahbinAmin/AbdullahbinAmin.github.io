---
order: 1
name: CI/CD pipelines and Docker
title: CI/CD Pipeline and Docker Deployment Services
description: Push your code and it is tested, built and deployed automatically. GitHub Actions or Jenkins pipelines, Docker setup and rollback for small teams.
heading: Push your code and it goes live by itself
summary: I set up a pipeline that tests, builds and deploys your app every time you push, with a way back to the last working release. It suits small teams still deploying by hand over SSH or FTP.
short: Every push is tested, built and deployed the same way, with a way back if a release goes wrong.
includes:
  - Pipeline in GitHub Actions or Jenkins
  - Your app packaged in Docker
  - Staging and production environments
  - Rollback to the last working release
  - Written documentation
work: [ecommerce-uae, aws-production]
faq:
  - q: Do I need to move to AWS for this?
    a: No. The same pipeline can deploy to a VPS from any provider. I only suggest moving if your current server is the actual problem.
  - q: My app is not in Docker yet. Is that a problem?
    a: No, putting it in Docker is part of the work. It means the version you test is the same one that runs in production.
  - q: Which is better, GitHub Actions or Jenkins?
    a: If your code is on GitHub, GitHub Actions is usually simpler because there is no extra server to maintain. Jenkins makes sense if you already run it or need builds to stay on your own machines.
---

## When this is worth doing

- Only one person knows how to deploy, and everyone waits for them.
- Releases happen late at night because they might break something.
- Nobody is sure which version is running on the server.
- Going back to yesterday's version means copying files around by hand.

## How a release works afterwards

1. A developer pushes to the main branch.
2. The pipeline runs your tests. If they fail, it stops and the live site is untouched.
3. It builds a Docker image and gives it a tag, so you can always tell which code it came from.
4. The image is stored in a registry, such as Amazon ECR or GitHub's own.
5. The server pulls the new image and starts it.
6. If the release is bad, you deploy the previous tag again.

Staging works the same way with its own settings, so you can check a change before customers see it.

## What I check along the way

**Secrets.** Passwords and API keys belong in the pipeline's secret store or on the server, never in the code or the Docker image.

**Database changes.** Rolling back code is easy. Rolling back a database change is not. We agree how migrations run before the first automatic deployment.

**Image size.** Multi-stage builds leave build tools out of the final image, so it is smaller and quicker to deploy.

## What you keep

The pipeline lives in your repository and runs under your accounts. You get notes that explain how to deploy, how to roll back and where each secret is stored, so the next developer can run it without me.
