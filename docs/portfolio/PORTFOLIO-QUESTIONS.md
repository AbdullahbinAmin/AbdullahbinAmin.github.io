# Portfolio questions for Abdullah

Internal file. Not part of the website build. **The GitHub repository is public**, so nothing confidential goes in this folder.

Everything on the site was checked against your notes in `~/claude-history-context` or your public GitHub repositories. Where I could not check something, it is either left off the site or listed here. Please answer what you can. Short answers are fine.

## Before this branch goes live

These need a yes or no from you first.

1. **Permission to publish.** The five new case studies describe work at your employer, anonymised: no company, product, domain, host or IP names. Are you allowed to publish them in this form? Some employers forbid it even when anonymised.
   - *Answered 19 Dec 2026: allowed, as long as no company names or assets appear.*
2. **The database outage.** `/work/private-database/` says the move caused about one hour of outage. It is the strongest story on the site, but it is your employer's incident. Is your employer comfortable with it being public?
   - *Answered 19 Dec 2026: covered by the same permission. Kept, anonymised.*
3. **The shared server clean-up.** `/work/shared-server/` mentions an unknown root SSH key, backdoors and open items (old PHP versions, an unreviewed malware scanner backlog). Anonymised, but still security details. Keep, soften or remove?
   - *Answered 19 Dec 2026: covered by the same permission. Kept, anonymised.*
4. **The phrase "US-based software company".** Your notes do not settle which legal entity employs you. Is "US-based software company" accurate?

## AWS cost clean-up (`/work/aws-cost-cleanup/`)

- Can I publish the bill figures, or only the percentage increase? Your notes have the monthly totals from Cost Explorer. I have kept them out of this repository, because it is public.
- What was the November or December bill after the clean-up? With that I can add a real before-and-after number. Without it the page claims no saving.
- What size was the staging server before it was moved to the smaller instance type?
- Was the change list given to the owner in writing? If yes, I can add it to "What was handed over".
- Was a Savings Plan decided?

## Private database move (`/work/private-database/`)

- Is the investigation described correctly? Your notes give the cause and the fix, but not each step you took to find it.
- Did you consider RDS at the time? The page presents "not RDS, to keep the change small" as your reasoning. Please confirm or correct it.
- Was there a maintenance window or any notice to users?

## Self-hosted runners (`/work/self-hosted-ci/`)

- Are the repositories served by the self-hosted runners private? The page now says only "use self-hosted runners for private repositories" as advice, without claiming it for these runners.
- Is the manual fallback (workstation builds, push to ECR, deploy script on the bastion) still in use, or was it replaced?
- Do the workflows run any tests or image scanning before deploying?

## Shared server (`/work/shared-server/`)

- Who do the roughly 70 sites belong to: your employer, its clients, or related businesses? The page says "websites and small apps that the company manages".
- Were the site files restored after the deploy script wiped them? The page does not say.
- Has the malware quarantine been deleted, and has the scanner backlog been reviewed?

## Email delivery (`/work/email-delivery/`)

- Was the password of the second hacked mailbox changed?
- Has the Postfix hostname stopped reverting? If you found the cause, the "still open" section can become a solved one.
- Was the Cloudflare Email Routing destination verified?

## Production AWS (`/work/aws-production/`)

- **CodePipeline.** The page (and the old site) says GitHub Actions and AWS CodePipeline handle releases. Your notes only show GitHub Actions, self-hosted runners and deploy scripts. Which products use CodePipeline? If none, I will remove it.
- The "Why it is built this way" section explains EC2 instead of Kubernetes, and self-hosted databases instead of RDS, as decisions. Were they your decisions, or did you inherit them? Either is fine, but the page should say which.
- The payroll script: is it still in use? What does it replace (hours of manual work per month)?

## Mail log dashboard (`/work/mail-dashboard/`)

- The page says it runs on **four** production mail servers. Your notes show one Postfix server on the VPS. Where are the other three? If it is fewer, I will correct the number.

## UAE e-commerce store (`/work/ecommerce-uae/`)

This is the thinnest case study, because I could not match it to anything in your notes.

- Which system in your notes is it, if any? Was it freelance or through your employer?
- What did the client have before you started, and what were they worried about?
- What was the hardest problem, and how did you find the cause?
- Which CI/CD tool did you use?
- How are backups done, and has a restore been tested?
- Can I say anything about results (deploy time, downtime, releases per week)?
- Is it still live and do you still look after it?

## Experience you listed that I could not verify

None of these are on the site yet. Each could become a case study if you can answer the questions.

### Moving more than 20 websites from Hostinger to SiteGround
- Your notes show sites that were moved *from* SiteGround *to* a Hostinger VPS, not the other way. Which direction was it, and when?
- How many sites, which types (WordPress, static, apps), and was email part of it?
- How did you move them (plugin, manual, the host's tool), and how did you handle DNS and SSL?
- Did anything break, and how did you fix it?

### Domain and VPS expiry alerts with Google Apps Script
- What does the script check, where does the data come from, and who gets the alert?
- Is the code shareable, or can you take a screenshot of an alert with names blurred?

### Azure DevOps deployment
- Which app, which pipeline features (YAML pipelines, releases, environments), and where did it deploy?
- Professional work, training, or a lab?

### Flask CI/CD with Docker, pytest and Trivy
- Which repository? `flask-app`, `docker-github-lab` and `gha-demo` exist. I can write it up as a personal project if you point me to the right one.

### Kubernetes and Jenkins deployment
- Which repository or project? Professional or training?

### GitLab CI
- Where did you use it? Professional or training?

## Evidence that would make the site stronger

Only send what you are allowed to share. Blur names, domains and IPs.

- A Grafana screenshot from the central monitoring server
- An example alert email
- A Cost Explorer chart (you can hide the dollar amounts)
- A screenshot of a green GitHub Actions deploy run
- Screenshots from work: *not allowed (answered 19 Dec 2026). Use real screenshots from a personal lab instead, captioned as a lab.*
- A short testimonial from a manager or client, with permission to use their name or role

## Answers received on 20 December 2026

- CodePipeline: used. Kept on the production page.
- Mail dashboard: four mail servers, confirmed.
- UAE store: delivered end to end. Further detail (stack choices, what went wrong, timings) would still strengthen the page.
- Website move: SiteGround to Hostinger (VPS with CyberPanel). Added to the shared server case study.
- AWS cost clean-up: monthly bill about 28% lower. Added.
- ERP: nine modules, each in its own container, used by every employee. Added as its own case study, without the company or domain name. The nine-module detail comes from you; the notes confirm the frontend, API, TURN server, blue/green API and private database.
- The word "lab" is removed from the case studies and screenshots. The pages still say the screenshots come from a rebuild on your own server, because they are not from the employer's systems.
