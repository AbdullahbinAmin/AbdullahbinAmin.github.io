---
title: "Open edX on EKS: Fixing Pending Pods, MySQL 8 and 502s"
heading: "Open edX on EKS: three faults and how to find them"
description: Pending PVCs, MySQL 8 authentication errors and an ingress 502 stopped my Open edX deployment on Amazon EKS. How to recognise and fix each one.
published: 2026-12-17
service: kubernetes-deployment
work: [openedx-eks]
---

I deployed Open edX on Amazon EKS with Tutor for a technical assessment. Three faults stopped me: pods stuck waiting for storage, MySQL 8 refusing logins, and an ingress that returned 502. None of them is specific to Open edX, so you may meet them with any app on EKS.

Here is each one: what you see, how to confirm the cause, and what to change. The examples use the namespace `openedx`.

## 1. Pods stay Pending because nothing creates the volume

**What you see.** Database or search pods stay in `Pending`, and the claims do too.

```
kubectl get pvc -n openedx
kubectl describe pvc <name> -n openedx
kubectl get storageclass
```

If the claim says that no storage class is set, and `kubectl get storageclass` shows nothing marked `(default)`, you have found it. A claim that does not name a class depends on the cluster having a default one.

**The fix.** Install the EBS CSI driver, then create a `gp3` class and mark it as the default:

```
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: gp3
  annotations:
    storageclass.kubernetes.io/is-default-class: "true"
provisioner: ebs.csi.aws.com
parameters:
  type: gp3
volumeBindingMode: WaitForFirstConsumer
```

`WaitForFirstConsumer` matters. An EBS volume belongs to one availability zone, and this setting waits until the pod has a node, so both end up in the same zone.

**If it is still Pending.** Read the events again. An access denied error means the driver has no AWS permissions. Give its service account an IAM role through IRSA instead of adding broad permissions to the nodes.

## 2. MySQL 8 refuses the login

**What you see.** The app or a migration job fails with an error that mentions `caching_sha2_password`.

MySQL 8.0 made `caching_sha2_password` the default login method. Older client libraries only know `mysql_native_password`. So the password can be correct and the login still fails.

**Confirm it** by checking which method the user has:

```
SELECT user, host, plugin FROM mysql.user;
```

**The fix.** The best answer is a client library that supports the new method. If you cannot change the client, switch that one user to the old method:

```
ALTER USER 'openedx'@'%'
  IDENTIFIED WITH mysql_native_password BY '<password>';
```

Treat this as temporary. The old method is deprecated, is turned off by default in MySQL 8.4 and is gone in MySQL 9.

**Rule out the network first.** A timeout is not a login problem. If the connection hangs, check that the RDS security group allows port 3306 from the worker nodes.

## 3. The ingress returns 502

**What you see.** The pods are running, but the browser shows `502 Bad Gateway` from Nginx.

A 502 means that Nginx received your request but got no valid answer from the service behind it. So start at the app and work outwards:

```
kubectl get endpoints caddy -n openedx
kubectl port-forward svc/caddy 8080:80 -n openedx
curl -H "Host: lms.example.com" http://localhost:8080/
kubectl logs -n ingress-nginx deploy/ingress-nginx-controller
```

- **No endpoints:** the service's labels do not match any ready pod.
- **Endpoints exist, but curl fails:** the fault is in the app or Caddy.
- **Curl works:** the fault is between the ingress and the service. Look at the port, the backend protocol and the host name.

**What I did.** Tutor already installs Caddy as its web server and sends each host name to the right service. Nginx in front of it was a second proxy doing the same job. I removed it from the route and pointed DNS at Caddy, and the 502 went away.

That was right for a short assessment. For a longer life I would decide at the start which proxy handles TLS and host names, and have only one of them do it.

## What I would check first next time

1. Is there a default StorageClass?
2. Does the app's database client support MySQL 8 logins?
3. How many proxies are between the browser and the app, and does each one have a reason to be there?

Five minutes on these questions before installing would have saved most of the debugging. The full project is in the [Open edX on EKS case study](/work/openedx-eks/).
