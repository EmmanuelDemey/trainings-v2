---
layout: cover
background: https://cover.sli.dev
---

# 10 - Elastic Defend

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Explain** what Elastic Defend adds to an Elastic Agent: events, protections, response
- **Check** the requirements of a host before deploying it
- **Deploy** Elastic Defend with Fleet: integration, preset, agent policy, enrollment
- **Configure** its protections, in **Prevent** or **Detect** mode
- **Tune** it with artifacts: trusted applications, event filters, blocklist
- **Run** response actions on a host, from Kibana

---

# Elastic Defend: one integration, three jobs

* An **integration** of Elastic Agent, `endpoint` — added to an agent policy like `system`
* Fleet installs a second binary next to the agent: **Elastic Endpoint**
  (`/opt/Elastic/Endpoint`, `C:\Program Files\Elastic\Endpoint`)

| Job | What it does | Where it lands |
|-----|--------------|----------------|
| **Collect** | process, file, network, DNS, registry, security events | `logs-endpoint.events.*` |
| **Protect** | malware, ransomware, memory threats, malicious behavior | `logs-endpoint.alerts-*` |
| **Respond** | isolate, kill a process, get a file, run a command | **Response actions history** |

* The **Endpoint Security (Elastic Defend)** prebuilt rule turns every Defend alert
  into a **Security alert** — Kibana enables it when you add the integration

---

# Requirements

* **Windows**, **macOS**, **Linux** — x86_64 and arm64; the support matrix lists
  the exact versions
* Runs **as a service**, with **root** / **SYSTEM** privileges
* **macOS**: system extension and **Full Disk Access** — pushed by MDM in production
* **Not supported** inside the Elastic Agent **container image** nor in a Kubernetes
  DaemonSet: for workloads, use **Defend for Containers** (`cloud_defend`)
* Licence: **Basic** for malware protection and events, **Platinum** for ransomware,
  memory and behavior protections, **Enterprise** for the response actions —
  the lab's **trial** has all of them

<v-click>

> In the lab, the "host" is a Debian 12 container that boots **systemd** and is
> **privileged**: close enough to a VM for Elastic Endpoint.

</v-click>

---

# Deploying it with Fleet

```text
 Kibana ── Integrations → Elastic Defend → Add Elastic Defend
   │
   ├─ 1. Add the integration to an agent policy:  "Lab - Endpoints"
   │      preset: NGAV · EDR Essential · EDR Complete · Data collection
   │
   ├─ 2. Enroll an agent in that policy (on the host: elastic-agent install …)
   │
   └─ 3. Fleet sends the policy ──▶ the agent starts Elastic Endpoint
                                   ──▶ Endpoint applies it, reports a
                                       "policy response" ──▶ Security → Endpoints
```

* **Presets**: *NGAV* protects, *EDR Essential* adds process, network and file events,
  *EDR Complete* every event, *Data collection* events without protection
* One agent, one policy: **Defend** sits next to **System**, the same check-in
  brings both

---

# Install: the agent, then Defend

```bash
# On the host — the command Kibana shows in Fleet → Add agent
sudo ./elastic-agent install --non-interactive \
  --url=https://fleet.example.com:8220 \
  --enrollment-token=<token of the "Lab - Endpoints" policy>
```

* `install`, not `run`: the agent becomes a **service** (systemd, Windows service,
  launchd), and so does Elastic Endpoint
* Then check, on the host:

```bash
sudo elastic-agent status --output full   # endpoint: HEALTHY
sudo systemctl status ElasticEndpoint
```

* And in Kibana: **Security → Manage → Endpoints** — the host, its **policy
  status** (*Success*, *Warning*, *Failure*) and the detail of every step

---

# The integration policy: protections

| Protection | OS | Detects / blocks |
|------------|----|------------------|
| **Malware** | all | files scored by an ML model, on write and on execution; **blocklist** |
| **Ransomware** | Windows | canary files, mass encryption |
| **Memory threats** | all | shellcode, injection, Cobalt Strike-like implants |
| **Malicious behavior** | all | on-host EQL rules — `elastic/protections-artifacts` |
| **Attack surface reduction** | Windows | credential hardening: LSASS |

* Each one: **Off**, **Detect** (alert only) or **Prevent** (alert and block)
* **Notify user**: a popup on the host, with your message
* Start in **Detect** on a new fleet, look at the alerts for a few days, then switch
  to **Prevent**

---

# The integration policy: events and advanced

* **Event collection**, per OS — what each preset ticks:
  * Linux: process, file, network, DNS, **session data** (for the **Session view**)
  * Windows: + registry, DLL and driver load, security, credential access
* **Advanced policy settings**: hundreds of switches — `capture_env_vars`,
  kernel options, per-OS tuning — read the docs before touching
* The **policy response** tells which part failed and why: an unsupported kernel,
  a missing permission, a full disk

<v-click>

> After every change to the policy, read its response on **Endpoints**: a host
> can stay *Healthy* in Fleet while one protection failed.

</v-click>

---

# Artifacts: tuning without touching rules

**Security → Manage**, global or per policy:

| Artifact | Effect |
|----------|--------|
| **Trusted applications** | a process Defend must **ignore** — a backup agent, another AV |
| **Event filters** | drop **noisy events** before they leave the host |
| **Host isolation exceptions** | IPs an isolated host may still reach |
| **Blocklist** | **block** a file by hash, path or signer — on every host of the policy |
| **Endpoint exceptions** | suppress a **Defend alert** — managed with the rules |

* Fleet ships them as **user artifacts**: every agent downloads them at its next check-in
* Mind the scope: a blocklist entry on a hash blocks **every copy** of that file

---

# Response actions

* **Security → Manage → Endpoints → ⋯ → Respond**, or from an alert: the **response console**

```text
isolate --comment "INC-42"     # the host only reaches Fleet Server and Kibana
processes                      # the running processes
kill-process --pid 4242        # stop one
get-file --path /tmp/x.sh      # collect it, as a password-protected zip
scan --path /home              # malware scan of a folder
execute --command "ss -tnp"    # a command, its output as a file
release                        # back on the network
```

* **Response actions history**: who, when, which host, the result — auditable
* Isolation cuts **the output to Elasticsearch** too: events and alerts wait on the
  host, and arrive after `release`

---

# Health and troubleshooting

| Symptom | Where to look |
|---------|---------------|
| Agent *Healthy*, endpoint *Unhealthy* | `elastic-agent status`, then the **policy response** |
| No events | the preset, **Event collection**, then **event filters** |
| No Security alert | the **Endpoint Security** rule enabled? its look-back? |
| Something blocked wrongly | an **endpoint exception**, or a **trusted application** |
| Host logs | `/opt/Elastic/Endpoint/state/log/`, Fleet → agent → **Logs** |

* **Diagnostics**: Fleet → agent → **Request diagnostics** — agent and Endpoint
  logs, policy, in one zip for the support

---
layout: section
class: workshop-cover text-white bg-gradient-to-br from-emerald-700 to-teal-800
---

# Workshop 07 — Elastic Defend

workshops/07_elastic_defend/
