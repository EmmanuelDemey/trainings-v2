---
layout: cover
background: https://cover.sli.dev
---

# Signals

---

# Pourquoi les Signals ?

- Un **Signal** est une valeur qui **prévient ceux qui la lisent** lorsqu'elle change
- Angular sait ainsi précisément quel template et quel calcul mettre à jour
- C'est aujourd'hui le modèle de réactivité par défaut d'Angular
  - composants : `input`, `model`, `viewChild`, `contentChild`
  - formulaires : **Signal Forms**
  - router : **isActive**
  - données asynchrones : `resource`, `rxResource`, `httpResource`
- Quatre fonctions suffisent pour commencer, toutes stables et importées depuis `@angular/core`
  - **signal**, **computed**, **linkedSignal** et **effect**

---

# signal

- **signal()** crée une valeur modifiable, un `WritableSignal`
- On la **lit** en l'appelant comme une fonction, on l'**écrit** avec `set` ou `update`

```typescript
export class Cart {
  quantity = signal(1);

  reset() {
    this.quantity.set(1);
  }

  increment() {
    this.quantity.update((quantity) => quantity + 1);
  }
}
```

```html
<p>Quantité : {{ quantity() }}</p>
<button (click)="increment()">+</button>
```

- **asReadonly()** expose un signal sans permettre sa modification

---

# signal - Immutabilité

- Un signal compare l'ancienne et la nouvelle valeur avec `Object.is` : si la référence est la même, **personne n'est prévenu**

```typescript
export class Cart {
  items = signal<string[]>([]);

  add(item: string) {
    // ❌ même référence : la vue n'est pas mise à jour
    this.items().push(item);

    // ✅ nouveau tableau
    this.items.update((items) => [...items, item]);
  }
}
```

- La même règle s'applique aux objets : `user.update((user) => ({ ...user, name }))`

---

# computed

- **computed()** dérive une valeur **en lecture seule** à partir d'autres signals

```typescript
export class Cart {
  price = signal(20);
  quantity = signal(1);

  total = computed(() => this.price() * this.quantity());
}
```

- Les dépendances sont détectées automatiquement : ce sont les signals lus pendant le calcul
- Le calcul est **paresseux** (exécuté à la première lecture) et **mémorisé** (rejoué seulement si une dépendance change)
- La fonction doit rester **pure** : pas d'écriture dans un signal, pas d'appel HTTP

---

# linkedSignal

- Comment avoir une valeur dérivée, mais que l'utilisateur peut **modifier** ?
- **linkedSignal()** se recalcule comme un `computed`, et s'écrit comme un `signal`

```typescript
export class ShippingPicker {
  options = signal(["Standard", "Express"]);

  // revient à la première option dès que options change
  selected = linkedSignal(() => this.options()[0]);

  choose(option: string) {
    this.selected.set(option);
  }
}
```

- Cas d'usage : une sélection dans une liste rechargée, une page remise à 1 lorsque le filtre change

---

# linkedSignal - Valeur précédente

- La forme longue sépare la **source** du calcul, et donne accès à la valeur précédente
- Ici, le choix de l'utilisateur est conservé s'il existe toujours dans la nouvelle liste

```typescript
export class ShippingPicker {
  options = signal(["Standard", "Express"]);

  selected = linkedSignal<string[], string>({
    source: this.options,
    computation: (options, previous) =>
      options.find((option) => option === previous?.value) ?? options[0],
  });
}
```

---

# effect

- **effect()** exécute du code à chaque changement des signals qu'il lit, et au moins une fois
- Il sert à synchroniser l'application avec **l'extérieur** : `localStorage`, une librairie graphique, des logs…

```typescript
export class ThemePicker {
  theme = signal("light");

  constructor() {
    effect(() => localStorage.setItem("theme", this.theme()));
  }
}
```

- Il se déclare dans un **contexte d'injection**, le plus souvent le constructeur, et il est détruit avec le composant
- **onCleanup**, reçu en paramètre, permet de nettoyer avant l'exécution suivante (timer, listener…)
- **untracked()** lit un signal sans en faire une dépendance

---

# effect - Le piège

- Recopier un signal dans un autre avec un `effect` est un **anti-pattern** : l'état est dupliqué, et temporairement incohérent

```typescript
// ❌
total = signal(0);

constructor() {
  effect(() => this.total.set(this.price() * this.quantity()));
}

// ✅
total = computed(() => this.price() * this.quantity());
```

- Avant d'écrire un `effect`, demandez-vous si un `computed` ou un `linkedSignal` ne suffit pas

---

# Que choisir ?

| Besoin | Fonction |
| --- | --- |
| Un état modifiable | `signal` |
| Une valeur dérivée, en lecture seule | `computed` |
| Une valeur dérivée, mais modifiable | `linkedSignal` |
| Synchroniser avec l'extérieur | `effect` |
| Charger des données asynchrones | `resource`, `httpResource` |

- `httpResource` est présentée dans le chapitre **Services**
