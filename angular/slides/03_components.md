---
layout: cover
background: https://cover.sli.dev
---

# Composants

---

# Composants Standalone

- Un composant déclare lui-même ses dépendances, via la propriété **imports** : il n'a plus besoin d'un **NgModule**
- Depuis Angular 19, `standalone: true` est la valeur par défaut : il est inutile de l'écrire

```typescript
@Component({
  selector: "app-foo",
  imports: [DatePipe, UserCard],
  templateUrl: "./foo.html",
})
export class Foo {}
```

- `standalone: false` reste disponible pour un composant encore déclaré dans un **NgModule** existant
- Un projet généré aujourd'hui par `@angular/cli` ne contient plus aucun `NgModule`

---

# Input

- Un _input_ se déclare avec la fonction **input()**, qui renvoie un `Signal` : il est donc utilisable dans un `computed` ou un `effect`
- **input.required()** rend la valeur obligatoire — le compilateur refuse alors un template qui ne la fournit pas

```typescript
@Component({
  selector: "app-error",
  templateUrl: "./error.html",
})
export class ErrorMessage {
  error = input.required<string>();
  code = input(500);
  label = input("", { alias: "title" });

  message = computed(() => `${this.code()} — ${this.error()}`);
}
```

- Le décorateur historique `@Input({ required: true })` fonctionne toujours, mais il n'est pas réactif

---

# Composants

- Pour créer un composant, nous pouvons utiliser **@angular/cli**

```shell
npm run ng generate component login
npm run ng g c login
```

- Afin de définir une configuration par défaut pour tous les composants générés, nous pouvons modifier la configuration **angular.json**

```json
{
  "@schematics/angular:component": {
    "inlineTemplate": true,
    "inlineStyle": true,
    "flat": true
  }
}
```

---

# Détection de changement

- Depuis Angular 22, **OnPush** est la stratégie par défaut de tous les composants : il n'est plus nécessaire de la déclarer
- L'ancien comportement porte désormais le nom **Eager**

```typescript
@Component({
  selector: "app-legacy",
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: "./legacy.html",
})
export class Legacy {}
```

- La migration `ng update` ajoute `Eager` sur les composants existants, afin de ne rien casser lors de la montée de version
- Avec `OnPush`, un composant est rafraîchi lorsqu'un `Signal` lu par son template change, lorsqu'un _input_ change, ou lors d'un événement déclaré dans son template
- C'est une raison de plus d'écrire l'état d'un composant avec des **Signals**
