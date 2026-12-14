# TP 7 — Elastic Defend : protéger un poste

> Déployer Elastic Defend avec Fleet sur un poste Linux, vérifier ses données, déclencher une protection en mode Prevent puis Detect, bloquer un binaire par son hash, et répondre depuis Kibana : processus, kill, isolement.

**Topic** : Elastic Defend — déploiement, protections, artifacts, réponse

## Contexte

Le SOC collecte les logs, il détecte, il investigue. Il lui manque des **mains sur les postes** : voir chaque processus, bloquer un malware avant qu'il ne tourne, isoler une machine compromise sans se déplacer. C'est le rôle d'**Elastic Defend**, une intégration d'Elastic Agent.

## Setup

Deux dossiers :

- `lab/` : la stack du lab — Elasticsearch, Kibana, Fleet Server — comme dans les autres TP ;
- `endpoint/` : le **poste à protéger**, `ws-lab-01`. Une Debian 12 qui démarre **systemd**, dans un conteneur **privilégié**, sur le réseau du lab.

Pourquoi pas l'image `elastic-agent` du TP 1 ? Elastic Defend n'est **pas supporté** dans un agent conteneurisé : il s'installe comme un service, avec un accès au noyau. Le conteneur `endpoint` se comporte comme une petite VM Linux. Il faut un hôte Linux avec Docker, ou Docker Desktop (Windows, macOS) : son noyau Linux fait l'affaire.

```bash
cd lab
docker compose up -d --wait
cd ../endpoint
docker compose up -d --build --wait
```

- Kibana : <http://localhost:5601> — utilisateur `elastic`, mot de passe `changeme`
- Le poste : `docker compose exec endpoint bash`, depuis le dossier `endpoint/`

> Pas de Docker ? Une **VM Linux** (Ubuntu, Debian, RHEL) et un essai **Elastic Cloud** : les étapes sont les mêmes, avec l'URL de votre Fleet Server à la place de `http://fleet-server:8220`.

## Exercice 1 — Ajouter Elastic Defend à une policy

1. **Integrations** (menu ☰ → Management → Integrations) → cherchez **Elastic Defend** → **Add Elastic Defend**.
2. Nom de l'intégration : `defend-lab`. Type d'environnement : **Traditional Endpoints**. Preset : **Complete EDR**.
3. *Where to add this integration* : **New hosts**, agent policy `Lab - Endpoints`. Gardez **Collect system logs and metrics** coché.
4. **Save and continue**, puis **Add Elastic Agent later** : l'enrôlement se fait à l'exercice suivant.

**Question** : quelle règle de détection Kibana vient d'activer pour vous ?

:::hint[Réponse]
**Rules** → **Detection rules** : `Endpoint Security (Elastic Defend)`, activée. Elle transforme chaque alerte d'Elastic Defend (`logs-endpoint.alerts-*`) en alerte de l'app Security. Sans elle, Defend protège, mais le SOC ne voit rien dans **Alerts**.
:::

## Exercice 2 — Installer l'agent sur le poste

1. **Fleet** → **Agents** → **Add agent** → policy `Lab - Endpoints`.
2. *Enroll in Fleet* : copiez l'**enrollment token** (la valeur de `--enrollment-token=…`).
3. Sur le poste, le paquet de l'agent est déjà décompressé dans `/opt/elastic-agent-installer`. Installez-le :

```bash
docker compose exec endpoint \
  /opt/elastic-agent-installer/elastic-agent install --non-interactive \
  --url=http://fleet-server:8220 --insecure \
  --enrollment-token=<votre token>
```

4. Attendez une minute, puis vérifiez sur le poste :

```bash
docker compose exec endpoint elastic-agent status --output full
docker compose exec endpoint systemctl is-active elastic-agent ElasticEndpoint
```

Résultat attendu (extrait) :

```text
   ├─ endpoint
   │  ├─ status: (HEALTHY) Healthy: communicating with endpoint service
   │  ├─ endpoint
   │  │  ├─ status: (HEALTHY) Applied policy 'defend-lab' (…)
```

```text
active
active
```

> `install`, pas `run` : l'agent devient le service systemd `elastic-agent`, et Elastic Defend un second service, `ElasticEndpoint`, que l'agent a téléchargé et démarré. `--insecure` : le Fleet Server du lab parle HTTP. Jamais en production.

## Exercice 3 — Le poste dans Kibana

1. **Fleet** → **Agents** : `ws-lab-01`, policy `Lab - Endpoints`, **Healthy**.
2. **Security** → **Manage** → **Endpoints** : `ws-lab-01`, *Policy status* **Success**. Cliquez sur le statut : chaque étape de la policy, une par une — *configure_malware*, *configure_kernel*, *connect_kernel*…
3. Dans **Discover**, data view `logs-*` :

```text
event.dataset : "endpoint.events.process" and host.name : "ws-lab-01"
```

Ajoutez les colonnes `process.parent.name`, `process.name`, `process.command_line`, `user.name`.

4. Sur le poste, lancez une commande :

```bash
docker compose exec endpoint sh -c 'id; cat /etc/passwd > /dev/null'
```

Retrouvez-la dans Discover : ajoutez `and process.command_line : *passwd*` à la requête.

> Vous voyez aussi des processus qui ne sont pas ceux du poste : `dockerd`, `runc`, votre shell, votre IDE… Un conteneur partage le **noyau** de la machine qui le fait tourner, et Elastic Defend observe le noyau : il voit tous les processus de votre machine (ou de la VM de Docker Desktop), et les attribue à `ws-lab-01`. Une vraie VM n'a pas ce biais. Ne lancez pas ce TP sur une machine dont vous ne voulez pas envoyer l'activité dans le lab.

**Question** : quels data streams Elastic Defend alimente-t-il déjà ?

:::hint[Réponse]
Dans **Dev Tools** : `GET /_data_stream/logs-endpoint*,metrics-endpoint*?filter_path=data_streams.name`. Au moins `logs-endpoint.events.process-default`, `logs-endpoint.events.file-default`, `logs-endpoint.events.network-default`, et les métriques `metrics-endpoint.metadata-default`, `metrics-endpoint.policy-default`. `logs-endpoint.alerts-default` n'existe pas encore : aucune protection ne s'est déclenchée.
:::

## Exercice 4 — Malware en mode Prevent

Le fichier **EICAR** est un faux malware, inoffensif, que tous les antivirus reconnaissent : la façon standard de tester une protection.

1. Ouvrez l'intégration `defend-lab` (**Fleet** → **Agent policies** → `Lab - Endpoints` → `defend-lab`). Section **Malware protections**, Linux : mode **Prevent**.
2. Écrivez le fichier EICAR sur le poste :

```bash
docker compose exec endpoint sh -c \
  'echo WDVPIVAlQEFQWzRcUFpYNTQoUF4pN0NDKTd9JEVJQ0FSLVNUQU5EQVJELUFOVElWSVJVUy1URVNULUZJTEUhJEgrSCo= | base64 -d > /root/eicar.com'
```

3. **Security** → **Alerts** : une alerte `Malware Prevention Alert` sur `ws-lab-01`, sévérité *high*. Ouvrez-la : le fichier, son hash, le processus qui l'a écrit.

**Question** : le fichier est-il encore sur le disque (`ls -l /root`) ?

:::hint[Réponse]
En principe non : en mode Prevent, Defend met le fichier en **quarantaine** dès son écriture. Dans le conteneur du lab, la quarantaine peut être indisponible (les logs de l'endpoint disent *Quarantine will be unavailable for this volume*) : le fichier reste, mais l'alerte dit bien **Prevention**. Sur une vraie VM, il a disparu.
:::

## Exercice 5 — Malware en mode Detect

1. Dans `defend-lab`, passez **Malware protections** Linux en **Detect**. **Save integration** : la révision de la policy augmente.
2. **Endpoints** → `ws-lab-01` : attendez que la policy appliquée ait la nouvelle révision.
3. Recommencez avec un autre nom :

```bash
docker compose exec endpoint sh -c \
  'echo WDVPIVAlQEFQWzRcUFpYNTQoUF4pN0NDKTd9JEVJQ0FSLVNUQU5EQVJELUFOVElWSVJVUy1URVNULUZJTEUhJEgrSCo= | base64 -d > /root/eicar2.com'
```

4. **Alerts** : une `Malware Detection Alert` — Defend a vu, il n'a rien bloqué.
5. Repassez **Malware protections** en **Prevent**.

> Detect d'abord, Prevent ensuite : sur un nouveau parc, on observe ce que Defend aurait bloqué pendant quelques jours, on écrit les exceptions, puis on bloque.

## Exercice 6 — Bloquer un binaire par son hash

Le renseignement vous transmet le hash d'un implant. Sur le poste, fabriquez cet « implant » : une copie de `sleep`, rendue unique par quelques octets en plus.

```bash
docker compose exec endpoint sh -c \
  'cp /bin/sleep /usr/local/bin/implant; printf lab >> /usr/local/bin/implant; sha256sum /usr/local/bin/implant; /usr/local/bin/implant 1 && echo "implant runs"'
```

1. **Security** → **Manage** → **Blocklist** → **Add blocklist entry** :
   - nom `Lab implant`, OS **Linux** ;
   - champ **Hash**, valeur : le SHA-256 affiché ;
   - assignation **Global**.
2. Attendez le prochain *check-in* (30 s environ), puis relancez l'implant :

```bash
docker compose exec endpoint /usr/local/bin/implant 1
```

Résultat attendu :

```text
… /usr/local/bin/implant: Operation not permitted
```

3. **Alerts** : une `Blocklist Prevention Alert`.

**Question** : pourquoi les octets ajoutés avec `printf lab` ?

:::hint[Réponse]
Sans eux, l'implant aurait **le même hash** que `/bin/sleep` : la blocklist bloquerait aussi `sleep`, partout, y compris dans les scripts système du poste. Une entrée de blocklist s'applique à **toutes les copies** d'un fichier. Vérifiez toujours qu'un hash n'appartient pas à un binaire légitime avant de le bloquer.
:::

## Exercice 7 — La console de réponse

1. **Security** → **Manage** → **Endpoints** → `ws-lab-01` → **⋯** → **Respond** : la **response console**.
2. Sur le poste, lancez un processus suspect, en arrière-plan :

```bash
docker compose exec -d endpoint sh -c 'cp /bin/sleep /root/beacon; printf c2 >> /root/beacon; /root/beacon 3600'
```

3. Dans la console :

```text
processes
```

Repérez `/root/beacon` et son **PID**.

4. Arrêtez-le :

```text
kill-process --pid <pid> --comment "Beacon TP 7"
```

5. Vérifiez sur le poste : `docker compose exec endpoint pgrep -f /root/beacon` ne renvoie rien.

## Exercice 8 — Isoler le poste

1. Dans la console :

```text
isolate --comment "Containment TP 7"
```

2. Testez depuis le poste :

```bash
docker compose exec endpoint sh -c 'curl -s -m 5 -o /dev/null -w "%{http_code}\n" http://fleet-server:8220/api/status'
docker compose exec endpoint sh -c 'curl -s -m 5 http://elasticsearch:9200 || echo "elasticsearch: blocked"'
```

**Question** : pourquoi le Fleet Server répond-il encore, et pas Elasticsearch ?

:::hint[Réponse]
Un poste isolé ne parle plus qu'à **Fleet Server** et **Kibana** : c'est par eux qu'arrive l'ordre `release`. Tout le reste est coupé, y compris l'**output Elasticsearch** de l'agent. Les événements et alertes du poste s'accumulent en local et arrivent après la libération. Une IP à garder joignable (un serveur de forensic) se déclare dans **Host isolation exceptions**.
:::

3. **Endpoints** : `ws-lab-01` porte le badge **Isolated**.
4. Libérez-le :

```text
release --comment "Fin du TP 7"
```

5. **Response actions history** (menu de la console, ou **Security** → **Manage**) : chaque action, qui l'a lancée, quand, son résultat.

## Critères de succès

- [ ] La policy `Lab - Endpoints` contient `defend-lab` (Complete EDR) et System
- [ ] `ws-lab-01` est **Healthy** dans Fleet et **Success** dans Endpoints
- [ ] Des événements `endpoint.events.process` de `ws-lab-01` sont dans Discover
- [ ] Une `Malware Prevention Alert` et une `Malware Detection Alert` sont dans **Alerts**
- [ ] `/usr/local/bin/implant` est bloqué, une `Blocklist Prevention Alert` existe
- [ ] Le processus `/root/beacon` a été tué depuis la console
- [ ] Le poste a été isolé puis libéré, les deux actions sont dans l'historique

## Dépannage

| Symptôme | Cause probable | Solution |
|----------|----------------|----------|
| Le poste reste *unhealthy* | systemd ne démarre pas | Docker avec cgroup v2 requis : `docker info --format '{{.CgroupVersion}}'` doit afficher `2` |
| `network elastic-security-lab_default not found` | La stack du lab n'est pas lancée | `docker compose up -d --wait` dans `lab/` d'abord |
| `endpoint` reste *STARTING* | Téléchargement des artifacts de protection | Le poste doit joindre Internet (`artifacts.security.elastic.co`) ; patientez 1 à 2 minutes |
| Policy status **Failure** | Une étape de la policy a échoué | Cliquez sur le statut dans **Endpoints**, lisez l'étape en échec |
| Pas d'alerte dans **Alerts** | Règle `Endpoint Security (Elastic Defend)` désactivée | **Rules** → activez-la ; les alertes brutes sont dans `logs-endpoint.alerts-*` |
| La blocklist ne bloque pas | Le poste n'a pas encore la nouvelle version des artifacts | Attendez un *check-in* ; **Endpoints** → le poste → *Policy status* |

## Pour aller plus loin

- **Trusted applications** : ajoutez `/root/beacon` comme application de confiance, relancez-le — plus aucun événement `process` pour lui. Pourquoi une application de confiance ne doit-elle jamais être définie par un simple chemin dans un dossier où tout le monde écrit ?
- **Event filters** : filtrez les événements `file` du processus `journald` — le bruit diminue dans `logs-endpoint.events.file-*`.
- **Session view** : dans `defend-lab`, cochez **Collect session data** (Linux), relancez quelques commandes, puis ouvrez une alerte → **Visualize** → **Session view**.
- **Réponse automatique** : une règle de détection peut **isoler** le poste dans ses actions — essayez-le sur une règle qui ne lève que des alertes critiques.
- Nettoyage : `docker compose down` dans `endpoint/`, puis **Fleet** → `ws-lab-01` → **Unenroll**.
