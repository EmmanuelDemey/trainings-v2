---
layout: cover
background: https://cover.sli.dev
---

# Tests

---

# Tests Unitaires

- **Vitest** est aujourd'hui le lanceur de tests proposé par `@angular/cli`, à la place de Karma
  - rapide, compatible avec l'API de Jest, et configuré par le builder d'Angular
  - la migration d'un projet existant est outillée : `ng generate @schematics/angular:refactor-jasmine-vitest` réécrit les fichiers de test
- **Testing Library** :
  - met l'accent sur le test du comportement utilisateur
  - facilite la création de tests plus robustes et maintenables

```typescript
import { render, screen } from "@testing-library/angular";
import { Greeting } from "./greeting";

describe("Greeting", () => {
  test("affiche le message", async () => {
    await render(Greeting);
    expect(screen.getByText("Hello, World!")).toBeTruthy();
  });
});
```

- `TestBed` reste la base de tout : `TestBed.getLastFixture()` évite de conserver soi-même la référence à la fixture

---

# Tests E2E

- Historiquement, Angular proposait une intégration de **Protractor**
- **Protractor** est à présent abandonné, mais `ng e2e` propose des intégrations aux solutions du marché
  - Playwright
  - Cypress
  - WebdriverIO
  - Nightwatch

```shell
npx @angular/cli e2e
```
