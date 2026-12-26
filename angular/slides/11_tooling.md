---
layout: cover
background: https://cover.sli.dev
---

# Outillage

---

# Angular Doctor

- **angular-doctor** est un outil en ligne de commande qui analyse un projet Angular et lui attribue un **score de santé de 0 à 100**
  - un libellé accompagne le score : _Great_, _Needs work_ ou _Critical_
- Il combine deux analyses
  - **lint** avec les règles recommandées d'`angular-eslint` : composants non standalone, absence d'`OnPush`, hooks de cycle de vie vides ou en conflit, `forwardRef`, inputs/outputs renommés, usage de `any`…
  - **code mort** avec _knip_ : fichiers, exports et types inutilisés
- Il gère les workspaces Angular CLI (`angular.json`) et npm/pnpm
- Outil communautaire, indépendant de l'équipe Angular

```shell
# à la racine du projet ou du workspace
npx -y angular-doctor@latest .

# détail des fichiers et des lignes concernés par chaque règle
npx -y angular-doctor@latest . --verbose
```

---

# Angular Doctor - Options

- `--diff [base]` : n'analyse que les fichiers modifiés par rapport à une branche
- `--report [path]` : génère un rapport en Markdown
- `--score` : n'affiche que le score
- `--fast` : ignore la détection de code mort et le lint typé
- `--project <name>` : cible un ou plusieurs projets du workspace
- `--no-lint` / `--no-dead-code` : désactive l'une des deux analyses

```shell
npx -y angular-doctor@latest . --verbose --diff main
npx -y angular-doctor@latest . --report ./reports
```

- La configuration se place dans `angular-doctor.config.json` (ou la clé `angularDoctor` du `package.json`)

```json
{
  "ignore": {
    "rules": ["@angular-eslint/prefer-standalone"],
    "files": ["src/generated/**"]
  }
}
```

---

# Angular Doctor - Intégration Continue

- Une **GitHub Action** est fournie : elle publie le score en commentaire de la Pull Request
- `score-threshold` fait échouer le job lorsque le score passe sous un seuil

```yaml
- uses: actions/checkout@v4
  with:
    fetch-depth: 0 # nécessaire pour le mode diff
- uses: antonygiomarxdev/angular-doctor@v1.2.0
  with:
    diff: main
    score-threshold: 75
    github-token: ${{ secrets.GITHUB_TOKEN }}
```
