---
layout: cover
background: https://cover.sli.dev
---

# Directives

---

# @Attribute

- Dans une directive, si vous souhaitez récupérer, en lecture seule, la valeur d'un attribut présent sur l'élément sur lequel vous avez mis la directive, vous pouvez utiliser la directive **@Attribute**

```typescript
import { Directive, Attribute } from "@angular/core";
@Directive({
  selector: "[appType]",
})
export class TypeDirective {
  constructor(@Attribute("type") private inputType: string) {
    if (inputType === "text") {
      // ...
    } else {
      // ...
    }
  }
}
```

---

# HOST_TAG_NAME

- Le token **HOST_TAG_NAME** permet de récupérer le nom de la balise de l'élément hôte d'une directive ou d'un composant
- Pratique pour adapter le comportement d'une directive selon l'élément sur lequel elle est posée

```typescript
import { Directive, HOST_TAG_NAME, inject } from "@angular/core";

@Directive({
  selector: "[appClickable]",
  host: { "[attr.role]": "role", "[attr.tabindex]": "tabIndex" },
})
export class ClickableDirective {
  private tagName = inject(HOST_TAG_NAME); // "button", "div", ...

  role = this.tagName === "button" ? null : "button";
  tabIndex = this.tagName === "button" ? null : 0;
}
```

- L'injection doit se faire à la construction (constructeur ou initialisation d'un champ)
- Sur un `<ng-container>` ou un `<ng-template>`, il n'y a pas d'élément DOM : une erreur est levée, sauf avec `inject(HOST_TAG_NAME, { optional: true })` qui renvoie `null`

---

# Directive Composition API

- Cet API permet d'activer des **directives** existantes sur le **host** d'un composat
- Et ainsi bénécier de tout le fonctionnelle de ces **directives**

```typescript
@Component({
  selector: "app-toggle",
  hostDirectives: [
    {
      directive: DisableDirective,
      inputs: ["disableState: disabled"],
    },
    {
      directive: ColorDirective,
      inputs: ["color"],
    },
  ],
  template: `<label class="switch">
    <input type="checkbox" />
    <span class="slider"></span>
  </label> `,
})
export class ToggleComponent {}
```

```html
<app-toggle [disabled]="false" color="secondary"></app-toggle>
```
