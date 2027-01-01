---
order: 1
name: CI/CD pipeline automation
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
  - Written notes on how to deploy and roll back
icon: "lu:git-merge"
problem: "Releases depend on one person, a checklist and a quiet evening. When one goes wrong, nobody is sure how to go back."
solution: "A pipeline that treats every push the same way: test it, scan it, build an image, deploy it, and keep the last version ready."
steps:
  - name: "Watch a release"
    text: "I follow one real release and note every manual step and risk."
  - name: "Package the app"
    text: "The app goes into a Docker image, so the tested version is the shipped version."
  - name: "Build the pipeline"
    text: "Tests, a security scan, the image build and the deployment run in order and stop at the first failure."
  - name: "Rehearse a rollback"
    text: "We break a release on purpose and go back, before customers depend on it."
stack: ["GitHub Actions", "Jenkins", "Docker", "Amazon ECR", "Trivy", "Nginx"]
work: [self-hosted-ci, private-database, ecommerce-uae]
useCases:
  - title: A startup that deploys over SSH
    situation: One developer logs in to the server, pulls the code and restarts the app. It works until that developer is on leave, or types the wrong command at 11 at night.
    risk: Releases depend on one person's memory, and a mistake goes straight to customers with no quick way back.
    approach: Write down exactly what the manual deploy does, then turn those steps into a pipeline that runs the tests, builds a tagged Docker image and deploys it the same way every time.
    outcome: Anyone on the team can release by merging to main, and going back means deploying the previous tag.
  - title: It works on my machine, but not in production
    situation: The app runs on a developer's laptop but fails on the server, because of a different language version, a missing system library or a setting nobody wrote down.
    risk: Every release becomes an investigation, and production slowly drifts away from what anyone can reproduce.
    approach: Package the app in Docker so the image that is tested is the image that runs. Settings move into environment variables, with an example file that lists every one.
    outcome: The same image runs on a laptop, in staging and in production, so a failure in one shows up in the others.
  - title: An online store that cannot break at checkout
    situation: A shop takes orders all day, and a bad release during business hours costs real money.
    risk: A failed deploy means lost orders, and a rushed fix under pressure often makes it worse.
    approach: Add a staging environment that mirrors production, run the tests before anything is deployed, and keep the previous release ready to switch back to. Database changes are planned so the old code still works with the new schema.
    outcome: Releases are tried on staging first, and a bad one can be undone in minutes, not hours.
  - title: An agency running many client apps
    situation: Each client project was set up differently by a different developer, and only its author knows how to deploy it.
    risk: Staff changes leave projects nobody can safely release, and every handover takes days.
    approach: One pipeline template and one Dockerfile pattern used across projects, with each client's secrets kept in that project's own secret store.
    outcome: A new developer can deploy any project on day one, and onboarding a new client starts from a known pattern.
cta:
  heading: Still deploying by hand?
  text: Tell me how a release works today. In 15 minutes I will tell you what I would automate first and what the risks are.
faq:
  - q: Do I need to move to AWS for this?
    a: No. The same pipeline can deploy to a VPS from any provider. I only suggest moving if your current server is the actual problem.
  - q: My app is not in Docker yet. Is that a problem?
    a: No, putting it in Docker is part of the work. It means the version you test is the same one that runs in production.
  - q: Which is better, GitHub Actions or Jenkins?
    a: If your code is on GitHub, GitHub Actions is usually simpler because there is no extra server to maintain. Jenkins makes sense if you already run it or need builds to stay on your own machines.
  - q: What about Kubernetes and blue-green deployments?
    a: Most small teams do not need Kubernetes to deploy safely. A tagged image, a staging environment and a quick way back cover most of the risk. If you already run two copies of your app behind Nginx, switching traffic between them is a simple form of blue-green, and I can set that up.
  - q: How do you handle database migrations?
    a: Carefully, because code can be rolled back and a dropped column cannot. I prefer changes that the old and new code can both live with, such as adding a column first and removing the old one in a later release.
---

## When this is worth doing

- Only one person knows how to deploy, and everyone waits for them.
- Releases happen late at night because they might break something.
- Nobody is sure which version is running on the server.
- Going back to yesterday's version means copying files around by hand.

Each of these costs you twice: once in time, and again when a release goes wrong and nobody can quickly undo it.

## How I look at your current setup

Before building anything, I watch a real release from start to finish, or read the steps if they are written down. I look at:

- where the code lives and how it reaches the server
- which tests exist and whether anyone runs them
- where passwords and API keys are kept
- how the database changes during a release
- what happened the last time a release went wrong

That gives you a short written list of risks, in order, before any work starts.

## How a release works afterwards

1. A developer pushes to the main branch.
2. The pipeline runs your tests. If they fail, it stops and the live site is untouched.
3. It builds a Docker image and tags it, so you can always tell which code it came from.
4. The image is stored in a registry, such as Amazon ECR or GitHub's own.
5. The server pulls the new image and starts it.
6. If the release is bad, you deploy the previous tag again.

Staging works the same way with its own settings, so you can check a change before customers see it.

## Choices I make, and why

**GitHub Actions by default.** If your code is on GitHub, there is no build server to patch or back up. If builds need more power or must stay on your machines, a self-hosted runner does that. I have set them up, and learned the hard way not to put one on a small bastion host.

**Docker Compose before Kubernetes.** For one to a few services on one to a few servers, Compose is easier to run and easier to hand over. I suggest Kubernetes when you really need it, not before.

**Tags, not "latest".** Every image is tagged with the commit it came from. Rolling back means deploying an older tag, and you always know what is running.

## Security in the pipeline

**Secrets.** Passwords and API keys belong in the pipeline's secret store or on the server, never in the code or the Docker image.

**Images.** Multi-stage builds leave compilers and build tools out of the final image. The app runs as a normal user, not root. An image scanner such as Trivy can stop a release that contains a known critical vulnerability.

**Access.** The pipeline gets only the permissions it needs to deploy, and nothing else.

## When a release goes wrong

The pipeline stops at the first failed step, so a failed test or build never reaches the server. If a bad release does go out, you deploy the previous tag. If the release changed the database, the migration plan we agreed beforehand says how to undo it.

<details>
<summary>Technical detail: a minimal workflow</summary>

The shape of a typical GitHub Actions deploy for a Docker app. The real one depends on your app and where it runs.

```
on:
  push:
    branches: [main]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker build --target test .
  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker build -t registry.example.com/app:${{ github.sha }} .
      - run: docker push registry.example.com/app:${{ github.sha }}
      # then tell the server to pull and start that exact tag
```

</details>

## What you keep

The pipeline lives in your repository and runs under your accounts. You get notes that explain how to deploy, how to roll back and where each secret is stored, so the next developer can run it without me.
