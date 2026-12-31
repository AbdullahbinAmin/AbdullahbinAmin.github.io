---
order: 6
name: "Terraform and Ansible automation"
title: "Terraform and Ansible Automation Services"
description: "Cloud resources written in Terraform and servers configured with Ansible, so your setup can be reviewed, repeated and rebuilt. Starts with what you already run."
heading: "Your infrastructure, written down as code"
summary: "I describe your cloud resources in Terraform and your server setup in Ansible. Then a new environment is a command, and every change can be reviewed before it happens."
short: "Cloud resources and server setup in code you can review, repeat and rebuild."
includes:
  - "Terraform for your cloud resources"
  - "Ansible playbooks for server setup"
  - "Remote state with locking"
  - "A plan you can read before every change"
  - "Existing resources imported step by step"
icon: "lu:blocks"
problem: "The setup was clicked together in a console. Nobody remembers every setting, and staging has drifted away from production."
solution: "Code that describes what should exist. Changes go through review, and a second environment comes from the same files."
steps:
  - name: "Import, don’t rebuild"
    text: "Existing resources come under Terraform one group at a time."
  - name: "Agree on structure"
    text: "Modules, naming and where the state lives."
  - name: "Automate the servers"
    text: "Users, packages and services move into Ansible playbooks."
  - name: "Change through code"
    text: "The plan is read by a person before it is applied."
stack: ["Terraform", "Ansible", "AWS", "GitHub Actions", "Bash"]
experience: "I am bringing production infrastructure under Terraform and Ansible in stages right now. The rollout is in progress, so I describe it that way. I also teach both tools."
work: []
useCases:
  - title: "Staging does not match production"
    situation: "A change works in staging and fails in production, because the two were built by hand at different times."
    risk: "Tests in staging prove nothing."
    approach: "Describe one environment in Terraform, then create the other from the same modules with different sizes."
    outcome: "Two environments that differ only where you decided they should."
  - title: "Ten servers, ten setups"
    situation: "Each server was configured by whoever had time that day."
    risk: "Security fixes reach some machines and miss others."
    approach: "Write one Ansible playbook for the common base, run it in check mode first, then apply it server by server."
    outcome: "Every server has the same base, and a new one takes minutes of work."
cta:
  heading: "Want your setup in code?"
  text: "Tell me what you run and how it was built. In 15 minutes I can tell you what I would bring under Terraform first."
faq:
  - q: "Will Terraform break what is running?"
    a: "Not if it is done in the right order. Existing resources are imported, and nothing is applied until the plan shows no changes."
  - q: "Terraform or CloudFormation?"
    a: "Terraform by default, because it also covers services outside AWS. CloudFormation is fine if you already use it."
  - q: "Is it worth it for a small setup?"
    a: "Not always. For one server that rarely changes, good notes and a few scripts can be enough."
---

## Terraform and Ansible do different jobs

**Terraform** creates things: networks, servers, buckets, access rules. It keeps a record of what exists and shows what a change would do.

**Ansible** sets up what is inside a server: users, packages, configuration files, services. It can run again and again and only changes what is different.

## How I bring a live setup under code

1. Start with something low-risk, such as a storage bucket or DNS records.
2. Write the code and import the existing resource.
3. Run a plan. If it shows any change, the code is wrong, so fix the code and not the resource.
4. Move to the next group. Databases come last.

## Rules I follow

- State lives in a private, versioned bucket with locking, never on a laptop.
- No secrets in the code or in the repository.
- Every plan is read by a person before it is applied.
- Anything that would replace a server or a database stops for a separate conversation.
