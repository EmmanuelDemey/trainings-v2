---
layout: cover
background: https://cover.sli.dev
---

# Services

---

# Services

- Angular met à disposition un système d'_Injection de Dépendance_
- Un service est une simple classe permettant d'implémenter la couche métier de l'application.

```typescript
import { Injectable } from "@angular/core";

@Injectable({
  providedIn: "root",
})
export class UserService {
  getUser(id: string): User {}

  getUsers(): User[] {}
}
```

---

# Service

- Deux solutions sont disponibles pour injecter ces services
  - Via le constructeur d'un composant/directive/service

```typescript
import { Component } from "@angular/core";
import { UserService } from "./user.service";

@Component({})
export class UserProfilComponent {
  constructor(private userService: UserService) {}
}
```

- via l'utilisation de la nouvelle méthode `inject`

```typescript
import { Component, inject } from "@angular/core";
import { UserService } from "./user.service";

@Component({})
export class UserProfilComponent {
  userService = inject(UserService);
}
```

---

# @Service

- Depuis Angular 22, le décorateur **@Service()** remplace le très courant `@Injectable({ providedIn: "root" })`

```typescript
import { Service, inject } from "@angular/core";

@Service()
export class UserService {
  private http = inject(HttpClient);

  getUsers() {
    return this.http.get<User[]>("/api/users");
  }
}
```

- Le service est automatiquement fourni au niveau de la racine de l'application
- L'injection doit se faire via la fonction **inject** : l'injection par constructeur n'est pas supportée par ce décorateur
- `@Service({ autoProvided: false })` pour un service que nous souhaitons déclarer nous-mêmes dans un tableau de `providers`

---

# injectAsync

- Toujours depuis Angular 22, **injectAsync** permet de charger un service **à la demande** : sa classe est placée dans un _chunk_ séparé, téléchargé lors du premier appel

```typescript
export class ExportButton {
  private exportService = injectAsync(() =>
    import("./export-service").then((m) => m.ExportService)
  );

  async onClick() {
    (await this.exportService()).exportAsPdf();
  }
}
```

- L'option **prefetch** permet de télécharger le code en avance, par exemple lorsque le navigateur est inactif

```typescript
injectAsync(() => import("./export-service"), { prefetch: onIdle });
```

- Le service chargé doit être _auto-provided_ : `@Service()` ou `@Injectable({ providedIn: "root" })`

---

# Stratégies

- Nous avons plusieurs stratégies pour définir des _provider_
  - useClass
  - useFactory
  - useValue
  - useExisting

---

# InjectionToken

- Si le _provider_ n'est pas défini via un classe, nous pouvons utiliser la classe `InjectionToken`

```typescript
import { InjectionToken } from "@angular/core";

export const API_URL = new InjectionToken<string>("api_url");

@Component({
  providers: [{ provide: API_URL, useValue: "http://api" }],
})
export class AppComponent {}
```

```typescript
import { Injectable, Inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { API_URL } from "./api-url.token";

@Injectable({
  providedIn: "root",
})
export class UserService {
  constructor(
    private http: HttpClient,
    @Inject(API_URL) private apiUrl: string
  ) {}

  getUsers() {
    return this.http.get(`${this.apiUrl}/users`);
  }
}
```

---

# makeEnvironmentProviders

- Depuis Angular 15, nous pouvons créer nos propres APIs compatibles avec l'API Standalone.
- Pour cela, il faudra utiliser la méthode **makeEnvironmentProviders**
- **provideAppInitializer** remplace le token `APP_INITIALIZER`, déprécié depuis Angular 19

```typescript
export function provideFeatureFlags(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideAppInitializer(() => inject(FeatureFlagService).initialize()),
  ]);
}

export const appConfig: ApplicationConfig = {
  providers: [provideFeatureFlags()],
};
```

---

# State Container

- Si vous souhaitez utiliser des librairies similaires à l'écosystème Redux en React, nous pouvons utiliser
  - Akita
  - NGXS
  - NGRX

---

# Reactivité - Signals

- Introduite en _Developer Preview_ dans Angular 16, l'API des **Signals** est stable depuis Angular 17
  - signal
  - computed
  - input, model, output
  - viewChild, viewChildren, contentChild, contentChildren
  - linkedSignal
  - resource, rxResource, httpResource — stables depuis Angular 22
- C'est aujourd'hui le modèle de réactivité par défaut d'Angular : les formulaires (**Signal Forms**) et le router (**isActive**) exposent eux aussi des `Signal`

---

# Reactivité - httpResource

- **httpResource** déclare une requête HTTP **à partir de Signals** : elle est rejouée automatiquement lorsque l'un d'eux change

```typescript
export class People {
  search = signal("");

  people = httpResource<Person[]>(
    () => ({ url: "/api/people", params: { search: this.search() } }),
    { defaultValue: [] }
  );
  // people.value(), people.isLoading(), people.error()
}
```

- Plus besoin de `subscribe`, ni de gérer soi-même les états de chargement et d'erreur
- `resource` pour une source de données quelconque, `rxResource` lorsque la source est un `Observable`
