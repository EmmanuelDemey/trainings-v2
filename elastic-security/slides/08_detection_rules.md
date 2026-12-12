---
layout: cover
background: https://cover.sli.dev
---

# 08 - Detection rules

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Identify** how the detection engine searches the activity and generates alerts
- **Choose** the right rule type for a detection
- **Construct** custom rules with **KQL**, **Lucene**, **EQL** and **ES|QL**
- **Detect** anomalies with **machine learning** jobs and ML rules
- **Manage** prebuilt rules, exceptions and the MITRE ATT&CK coverage

---

# The detection engine

```text
 every interval (5m)                    look-back
┌───────────────────────┐        ┌──────────────────────┐
│ Rule: query + schedule │──────▶│ search the indices    │
└───────────────────────┘        │ from now-6m to now    │
                                 └──────────┬───────────┘
                                            │ matches
                                            ▼
                                 ┌──────────────────────┐
                                 │ alert documents in    │
                                 │ .alerts-security.*    │──▶ actions: email,
                                 └──────────────────────┘    Slack, webhook, case
```

* A rule runs on a **schedule** (*Runs every*) and looks at a **window**
  (*Additional look-back time* covers late events)
* Each match is written as an **alert** — a document, with the source event
  copied in, and `kibana.alert.*` fields: rule, severity, risk score, status
* **Suppression**: one alert per `host.name` per hour instead of a thousand

---

# Rule types

| Type | Detects | Language |
|------|---------|----------|
| **Custom query** | an event that matches | KQL or Lucene |
| **Threshold** | N events grouped by fields | KQL or Lucene |
| **Event correlation** | a **sequence** of events, in order | EQL |
| **ES\|QL** | the rows of a query — aggregations included | ES\|QL |
| **Indicator match** | an event field equal to a threat indicator | KQL + indicator index |
| **New terms** | a value never seen before — first logon from an IP | KQL |
| **Machine learning** | an anomaly of an ML job | — |

---

# Custom query — KQL

*"PowerShell started with an encoded command"*

```text
event.category: process and event.type: start
  and process.name: "powershell.exe"
  and process.command_line: (*-enc* or *-EncodedCommand*)
```

* The **KQL** of Discover, as is
* Or **Lucene**: `process.name:powershell.exe AND process.command_line:*\-enc*`

---

# Threshold

*"5 failed logons or more from the same IP"*

* Query: `event.category: authentication and event.outcome: failure`
* Group by: `source.ip` — threshold: `>= 5`
* Optional: **cardinality** — `user.name` with at least 3 distinct values
  (password spraying)

```json
POST /logs-lab-default/_search
{
  "size": 0,
  "query": { "bool": { "filter": [
    { "term": { "event.category": "authentication" } },
    { "term": { "event.outcome": "failure" } }
  ] } },
  "aggs": { "by_ip": { "terms": { "field": "source.ip", "min_doc_count": 5 } } }
}
```

---

# EQL — Event Query Language

* A language for **events**, in **time order** — built for endpoint data

```text
process where process.name == "powershell.exe"
  and process.command_line : "* -enc *"
```

* **Sequences**: several events, in order, sharing a key, within a time span

```text
sequence by host.name, source.ip with maxspan=5m
  [authentication where event.outcome == "failure"] with runs=3
  [authentication where event.outcome == "success"]
```

* `:` is a case-insensitive wildcard match; `==` is exact
* Also: `until`, `!` (missing event), `descendant of`, `child of`

---

# EQL in Dev Tools

```json
POST /logs-lab-default/_eql/search
{
  "query": """
    sequence by host.name with maxspan=5m
      [process where process.parent.name == "winword.exe"]
      [process where process.parent.name == "powershell.exe"]
  """
}
```

* Test the query **before** the rule: same engine, same result
* *Word → PowerShell → a binary*: the phishing chain of `ws-02`

---

# ES|QL rules

* The rows of the query are the alerts — **aggregations included**

```text
FROM logs-*
| WHERE network.direction == "egress"
| STATS sent = SUM(source.bytes) BY host.name, destination.ip
| WHERE sent > 10000000
```

* **Aggregating** query: one alert per row, the `BY` fields in the alert
* **Non-aggregating** query: one alert per event — add `METADATA _id, _index`
  to deduplicate

---

# Machine learning — anomaly detection

* A rule finds what you **describe**; an ML job finds what is **unusual** — no
  threshold to guess
* An **anomaly detection job** learns a **baseline** from the data, then scores
  every new time bucket against it

```text
 datafeed (logs-*)  ─▶  job: detector + bucket span  ─▶  anomaly records
                                                          score 0–100
                                                          .ml-anomalies-*
```

| Detector | Detects |
|----------|---------|
| `rare` process **by** `host.name` | a process never seen on that host |
| `high_count` **partition by** `user.name` | a burst of failed logons for one user |
| `high_sum(source.bytes)` **by** `host.name` | an unusual volume sent out |
| `time_of_day` **by** `user.name` | a logon at 3 a.m. for a 9-to-5 user |

* **Influencers** (`host.name`, `user.name`, `source.ip`): who explains the anomaly

---

# Prebuilt security ML jobs

* **Machine Learning → Anomaly Detection → Create job**, or from the **Security
  app** (*Rules → ML job settings*): ready-made jobs, per data source
  * **Authentication**: unusual logon hour, rare source IP, spike in failures
  * **Linux / Windows**: rare process, rare parent–child, unusual user, rare `sudo`
  * **Network**: unusual destination port, spike in traffic, rare country
  * Integrations: **DGA** (generated domains), **ProblemChild** (living off the land),
    **lateral movement**, **data exfiltration**
* They expect **ECS** fields — one more reason to normalize
* They need **history**: a baseline takes days to weeks; a job started yesterday
  is still learning
* **Licence**: Platinum or above (the lab runs a 30-day **trial**)

---

# The Machine learning rule

* Rule type **Machine learning**: select the job, set the **anomaly score
  threshold** (e.g. `75`) — each anomaly above it becomes an alert
* The prebuilt **ML rules** (*Unusual Linux Process*, *Spike in Failed Logon
  Events*…) already pair each job with a rule
* Where anomalies show up: **Explore → Hosts / Users → Anomalies**, the alert
  flyout, **Anomaly Explorer**, and the **entity risk score**

<!-- ci: skip -->
```json
GET /_ml/anomaly_detectors/_stats?filter_path=jobs.job_id,jobs.state,jobs.data_counts.processed_record_count
```

<v-click>

> ML **complements** the rules — it ranks the unusual, the analyst decides if it is malicious.
> Tune it like a rule: influencers, bucket span, exceptions on known jobs.

</v-click>

---

# Rule settings

| Setting | Why |
|---------|-----|
| **Severity** and **risk score** | the order of the alerts queue; overrides by field |
| **MITRE ATT&CK** | tactic, technique, sub-technique — the coverage matrix |
| **Investigation guide** | Markdown: what to check, with Timeline buttons |
| **Required fields**, **related integrations** | is the data there for this rule? |
| **Timeline template** | the investigation opened from the alert |
| **Schedule** | interval, look-back |
| **Suppression** | group alerts by fields, for a time |
| **Actions** | notify, open a case — per alert or summarized |

---

# Prebuilt rules

* **1,000+ Elastic rules**, written by Elastic Security Labs, mapped to ATT&CK
* Installed from **Rules → Add Elastic rules**, updated out of band
* Each rule: its query, its investigation guide, its required integrations
* **Customize** a prebuilt rule (schedule, query, actions) — updates still merge
* Open source: `github.com/elastic/detection-rules`

---

# Exceptions

* An **exception** stops a rule from alerting on known activity:
  `process.parent.name is "sccm.exe"`
* **Rule exceptions** for one rule; **shared exception lists** for many
* **Endpoint exceptions** for Elastic Defend
* **Value lists**: a list of IPs, hashes, users, uploaded once, used everywhere
* Review them: every exception is a blind spot

---

# Detection as code

* Rules export and import as **NDJSON**; the **Detections API** creates them

```text
POST kbn:/api/detection_engine/rules
{
  "type": "eql",
  "name": "SSH brute force followed by a success",
  "language": "eql",
  "index": ["logs-*"],
  "query": "sequence by host.name, source.ip with maxspan=5m [authentication where event.outcome == \"failure\"] with runs=3 [authentication where event.outcome == \"success\"]",
  "severity": "high",
  "risk_score": 73,
  "interval": "5m",
  "from": "now-6m",
  "threat": [{ "framework": "MITRE ATT&CK",
    "tactic": { "id": "TA0006", "name": "Credential Access", "reference": "https://attack.mitre.org/tactics/TA0006/" },
    "technique": [{ "id": "T1110", "name": "Brute Force", "reference": "https://attack.mitre.org/techniques/T1110/" }] }]
}
```

* Version them in Git, test them, deploy them with the CI — the `detection-rules` CLI does it

---
layout: section
class: workshop-cover text-white bg-gradient-to-br from-emerald-700 to-teal-800
---

# Workshop 05, part 2 — Detection rules

workshops/05_security_app_rules/
