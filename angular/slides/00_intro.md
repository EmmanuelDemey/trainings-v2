---
layout: cover
background: https://cover.sli.dev
---

# Introduction

---

# IDE

- Plusieurs IDE peuvent être utilisés pour écrire du code TypeScript
  - WebStorm
  - Intellij IDEA
  - Visual Studio Code
    - ajout de l'extension **yoavbls.pretty-ts-errors**

---

# Angular 22

- Cette formation est à jour pour **Angular 22**, sortie en juin 2026
- Les changements structurants de cette version
  - **OnPush** devient la stratégie de détection de changement par défaut
  - les **Signal Forms**, les **resources** (`resource`, `rxResource`, `httpResource`) et **Angular Aria** sont stables
  - **HttpClient** s'appuie sur l'API **fetch**, et non plus sur `XMLHttpRequest`
  - le décorateur **@Service()** et la fonction **injectAsync**
  - côté router, **isActive** devient une fonction qui renvoie un `Signal`
- Deux prérequis à ne pas oublier lors de la montée de version
  - **TypeScript 6** (les versions 5.x ne sont plus supportées)
  - **Node 22, 24 ou 26** — le support de Node 20 a été supprimé

```shell
ng update @angular/core @angular/cli
```
