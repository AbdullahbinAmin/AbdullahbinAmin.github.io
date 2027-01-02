---
title: "Prometheus Reload Keeps the Old Config? Check the Mount"
heading: "Prometheus ignores your new config after a reload"
description: A reload can report success and still load the old prometheus.yml in Docker. Confirm the single-file bind mount problem with stat, then fix it for good.
published: 2027-01-02
service: monitoring-care-plan
work: [central-monitoring]
---

If Prometheus runs in Docker and keeps its old settings after a reload, check how `prometheus.yml` is mounted. When the file is mounted on its own and then replaced on the host, the container keeps the old file. The reload reads that old file and reports success. Restart the container to fix it now. Mount the folder instead to stop it happening again.

The behaviour below was reproduced in a test setup with Docker 29.10.2, Docker Compose 5.8.1 and Prometheus 3.17.0 on Linux. I also hit this on a real [monitoring server](/work/central-monitoring/), where a restart was what made the new settings appear.

## The setup that causes it

```yaml
services:
  prometheus:
    image: prom/prometheus
    ports:
      - "127.0.0.1:9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro
    command:
      - --config.file=/etc/prometheus/prometheus.yml
      - --web.enable-lifecycle
```

You change the file, here from a 15 second scrape interval to 30, and reload:

```
sed -i 's/scrape_interval: 15s/scrape_interval: 30s/' prometheus.yml
curl -X POST http://localhost:9090/-/reload
```

Nothing changes, and nothing complains. The reload returns HTTP 200, and Prometheus even says it worked:

```
curl -s http://localhost:9090/metrics | grep '^prometheus_config_last_reload_successful'
```

```
prometheus_config_last_reload_successful 1
```

That metric means the file Prometheus read was valid. It does not mean it was your new file.

## Confirm it in one minute

Compare the file on the host with the file inside the container:

```
docker compose exec -T prometheus cat /etc/prometheus/prometheus.yml | diff - prometheus.yml
```

Any output means the two are different. Now look at the inode number, which identifies the actual file behind a name:

```
stat -c '%i links=%h' prometheus.yml
docker compose exec -T prometheus stat -c '%i links=%h' /etc/prometheus/prometheus.yml
```

In the test setup it printed this:

```
712728 links=1
712749 links=0
```

The first line is the host and the second is the container. Different numbers mean different files. `links=0` means the file the container holds no longer has a name on the host. It only still exists because the mount is holding it.

## Why it happens

A mount of a single file is attached to the file that existed when the container started, not to its path. Many tools do not write into a file. They create a new one and give it the old name.

| How the file was changed, as tested | Same file? | Container sees it? |
|---|---|---|
| `echo ... >> prometheus.yml` | Yes | Yes |
| `cp new.yml prometheus.yml` | Yes | Yes |
| `sed -i` | No | No |
| `mv new.yml prometheus.yml` | No | No |
| `git merge` (which `git pull` can run) | No | No |

This is why it can work for weeks and then stop: one edit wrote into the file, and the next one replaced it. Editors differ, and their settings matter, so don't guess from the name of the tool. Compare the inode numbers.

Once the file has been replaced, later edits do not reach the container either, even ones that write into the file.

## Things that do not help

- **Reloading again, or sending `SIGHUP`.** Both make Prometheus read the same old file.
- **`--config.auto-reload`.** It watches the file the container can see. In testing it never noticed the replaced file.
- **`docker compose up -d`.** Compose recreates a container when the service configuration or the image changed. Editing the mounted file changes neither, so it left the container running as it was.
- **`promtool` inside the container.** It checks the old copy and can report success.

## Fix it now

Restart the container. Docker sets up the mount again, using the file that has the name today:

```
docker compose restart prometheus
```

Then run the `diff` command again. It should print nothing.

## Fix it for good

Mount a folder, not the file. Move the configuration into its own folder, with any rule files it uses:

```
mkdir config
mv prometheus.yml config/
```

Then change the volume line:

```yaml
    volumes:
      - ./config:/etc/prometheus:ro
```

Apply it once, because this time the service configuration did change:

```
docker compose up -d
```

Now a replaced file is found by its name inside the folder. In testing, `sed -i` followed by a reload loaded the new value.

Two things to check before you do this:

- **The mount hides what the image has in that folder.** Put everything Prometheus needs from `/etc/prometheus` into your folder.
- **Your metrics.** `docker compose up -d` keeps mounted volumes when it recreates the container, and a test file there survived it. Don't run `docker compose down` first if `/prometheus` has no named volume. A later `up` does not attach the old unnamed volume, so your history would seem to be gone.

## If the files match and it still does not reload

Then the mount is not your problem. Check these instead.

**The reload address is turned off.** Without `--web.enable-lifecycle`, the request is refused:

```
Lifecycle API is not enabled.
```

The status is 403. Add the flag, or send a signal instead:

```
docker compose kill -s SIGHUP prometheus
```

Compose prints `Killing` and `Killed` for this, which looks alarming. The signal is only `SIGHUP`, and the container kept running.

**The new file is invalid.** The reload returns HTTP 500, the metric changes to `0` and Prometheus keeps the settings it already had. Check the file and read the log:

```
docker compose exec -T prometheus promtool check config /etc/prometheus/prometheus.yml
docker compose logs prometheus | grep 'Error reloading config'
```

**You are editing a different file.** `--config.file` decides which one is read. Ask Prometheus for the configuration it is using now:

```
curl -s http://localhost:9090/api/v1/status/config
```

## Stop it happening again

Do not stop at the HTTP status of a reload. After a change, check that the value you changed appears in `/api/v1/status/config`. Prometheus may write it differently: `60s` shows up as `1m`. In a deployment script, that is the difference between "the reload ran" and "the change is live".

Also alert when `prometheus_config_last_reload_successful == 0`. It will catch a broken file. It will not catch this mount problem, which is why the check on the value matters.

If you would rather have someone else look after this, see [monitoring and maintenance](/services/monitoring-care-plan/).

## References

- [Prometheus configuration](https://prometheus.io/docs/prometheus/latest/configuration/configuration/), for reloading and what happens with an invalid file
- [Prometheus command line flags](https://prometheus.io/docs/prometheus/latest/command-line/prometheus/), for `--web.enable-lifecycle` and `--config.auto-reload`
- [Docker bind mounts](https://docs.docker.com/engine/storage/bind-mounts/), for mounting over existing files
- [docker compose up](https://docs.docker.com/reference/cli/docker/compose/up/), [restart](https://docs.docker.com/reference/cli/docker/compose/restart/) and [down](https://docs.docker.com/reference/cli/docker/compose/down/)
