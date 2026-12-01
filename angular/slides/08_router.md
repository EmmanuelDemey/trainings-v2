---
layout: cover
background: https://cover.sli.dev
---

# Router

---

# Router - @Input

- Nous pouvons _mapper_ la configuration du router à des `Input` du composant (_page_)
- Pour cela, nous allons utiliser la méthode `withComponentInputBinding` lors de la configuration du Router

```typescript
const routes: Routes = [
  {
    path: "search/:id",
    component: SearchComponent,
    data: { title: "Search" },
    resolve: { searchData: SearchDataResolver },
  },
];

bootstrapApplication(App, {
  providers: [provideRouter(routes, withComponentInputBinding())],
});
```

```typescript
@Component({})
export class Search {
  query = input<string | undefined>(undefined);
  pathId = input<string | undefined>(undefined, { alias: "id" });
  dataTitle = input<string | undefined>(undefined, { alias: "title" });
  resolvedData = input<SearchData | undefined>(undefined, { alias: "searchData" });
}
```

- Les _query params_, les paramètres de route, les `data` et les `resolve` sont tous exposés de la même manière
- Avec un `input()`, la valeur est un `Signal` : elle est mise à jour lors d'une navigation d'une page vers elle-même, sans le moindre abonnement

---

# Nested Routes

- Nous ne sommes pas limités à un seul niveau de routes.
- Nous pouvons avoir plusieurs **router-outlet** imbriqués.
- Pour cela, nous allons définir des routes imbriquées.

```typescript
const routes: Routes = [
  {
    path: "dashboard",
    component: DashboardComponent,
    children: [
      { path: "overview", component: OverviewComponent },
      { path: "statistics", component: StatisticsComponent },
    ],
  },
];
```

---

# Router - Liens

- La directive **routerLink** navigue sans recharger l'application, tout en produisant un vrai lien que le navigateur sait ouvrir dans un nouvel onglet
- **routerLinkActive** ajoute une classe CSS lorsque la route correspondante est active

```html
<a routerLink="/dashboard" routerLinkActive="is-active">Dashboard</a>

<a
  [routerLink]="['/person', person.id]"
  routerLinkActive="is-active"
  [routerLinkActiveOptions]="{ exact: true }"
  >{{ person.name }}</a
>
```

- Depuis Angular 22, l'input **browserUrl** permet d'afficher dans la barre d'adresse une URL différente de celle réellement activée

---

# Router - isActive

- La méthode `Router.isActive()` répond à la question « cette URL est-elle active ? », mais elle n'est **pas réactive** : sa valeur est celle de l'instant où nous l'appelons
- Depuis Angular 21.1, `@angular/router` expose une **fonction** `isActive`, qui renvoie un `Signal<boolean>` recalculé à chaque navigation

```typescript
import { Component, inject } from "@angular/core";
import { isActive, Router } from "@angular/router";

@Component({
  template: `
    <div [class.active]="isSettingsActive()">
      <h2>Settings</h2>
    </div>
  `,
})
export class Panel {
  private router = inject(Router);

  isSettingsActive = isActive("/settings", this.router);
}
```

- La méthode `Router.isActive()` est dépréciée au profit de cette fonction

---

# Router - isActive

- Signature : `isActive(url, router, matchOptions?): Signal<boolean>`
- Le troisième paramètre décrit **comment** comparer l'URL courante à celle demandée

```typescript
isSettingsActive = isActive("/settings", this.router, {
  paths: "subset",
  queryParams: "ignored",
  fragment: "ignored",
  matrixParams: "ignored",
});
```

- `paths` : `"exact"` ou `"subset"` — `/settings` est-il actif lorsque nous sommes sur `/settings/profile` ?
- `queryParams` : `"exact"`, `"subset"` ou `"ignored"`
- `fragment` et `matrixParams` : `"exact"` ou `"ignored"`
- Par défaut : `paths` et `queryParams` en `"subset"`, `fragment` et `matrixParams` `"ignored"`

---

# Router - isActive

- L'intérêt d'un `Signal` : il se compose avec le reste de l'état du composant

```typescript
export class NavBar {
  private router = inject(Router);

  private onAdmin = isActive("/admin", this.router);
  private user = inject(UserService).currentUser;

  showAdminTools = computed(() => this.onAdmin() && this.user().isAdmin);
}
```

- Le code est **tree-shakable** : une application qui n'utilise ni `isActive` ni `routerLinkActive` n'embarque pas cette fonctionnalité
- Pour un simple lien de navigation, `routerLinkActive` reste la solution la plus courte ; `isActive` est utile dès que la réponse doit alimenter une logique dans le composant

---

# Lazy Loading

- Le mécanisme de **Lazy Loading** permet de télécharger le code JavaScript d'une page, seulement si nous allons sur cette page
- Le _bundle_ initial en sera donc réduit. Un gain en terme de performance sera détectable.
- **loadComponent** pour une page, **loadChildren** pour un groupe de routes

```typescript
const routes: Routes = [
  {
    path: "admin",
    loadComponent: () => import("./admin/admin").then((m) => m.Admin),
  },
  {
    path: "billing",
    loadChildren: () =>
      import("./billing/billing.routes").then((m) => m.BILLING_ROUTES),
  },
];
```

---

# Router - Guard

- Nous pouvons définir des **guards** afin de savoir si nous pouvons ou pas faire certaines choses avant un changement de page
  - `canActivate`
  - `canActivateChild`
  - `canDeactivate`
  - `canLoad` (déprécié depuis Angular 15, remplacé par `canMatch`)
  - `canMatch`

```typescript
const routes: Routes = [
  {
    path: "admin",
    canActivate: [() => inject(LoginService).isLoggedIn()],
  },
  {
    path: "edit",
    component: EditCmp,
    canDeactivate: [(component: EditCmp) => !component.hasUnsavedChanges],
  },
];
```

---

# Router - Guard

- Pour configurer un guard fonctionnel, vous pouvez par exemple créer une **factory** grâce à laquelle nous pourrons définir le paramétrage.

```typescript
export const roleGuard = (role: "MANAGER" | "ADMIN"): CanActivateFn => {
  const guard: CanActivateFn = () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const hasAccess = authService.hasRole(role);
    return hasAccess ? true : router.createUrlTree(["/unauthorized"]);
  };

  return guard;
};

export const routes: Routes = [
  {
    path: "admin",
    component: AdminComponent,
    canActivate: [roleGuard(ROLES.ADMIN)],
  },
  {
    path: "manager",
    component: ManagerComponent,
    canActivate: [roleGuard(ROLES.MANAGER)],
  },
];
```

---

# Router - Guard - CanMatch

- Le guard _canMatch_ peut être utile si vous souhaitez activer une route même si deux objets de configuration utilisent le même _path_
- Depuis Angular 22, un `CanMatchFn` reçoit un troisième paramètre : `(route, segments, currentSnapshot)`

```typescript
export const routes: Routes = [
  {
    path: "room",
    component: AdminComponent,
    canMatch: [roleGuard(ROLES.TEACHER)],
  },
  {
    path: "room",
    component: ManagerComponent,
    canMatch: [roleGuard(ROLES.STUDENT)],
  },
];
```

---

# Resolver

- Un resolver est un mécanisme permettant
  - d'aller récupérer la donnée nécessaire pour une page
  - de le faire avant la redirection vers cette même page
  - d'éviter de le faire dans le composant lui-même

```typescript
export const productResolver: ResolveFn<Product> = (route, state) =>
  inject(ProductService).getProduct(route.paramMap.get("productId"));
```

- La forme historique — une classe implémentant l'interface **Resolve** — reste supportée, mais la fonction est aujourd'hui la solution recommandée

```typescript
@Injectable({ providedIn: "root" })
export class ProductResolver implements Resolve<Product> {
  private service = inject(ProductService);

  resolve(route: ActivatedRouteSnapshot): Observable<Product> {
    return this.service.getProduct(route.paramMap.get("productId"));
  }
}
```

---

# Resolver

- Pour enregistrer ce resolver, nous devons le définir dans la configuration de la route

```typescript
import { Routes } from "@angular/router";

import { ProductComponent } from "../products/product.component";
import { ProductResolver } from "../product.resolver";

export const routes: Routes = [
  {
    path: "product/:productId",
    component: ProductComponent,
    resolve: {
      product: productResolver,
    },
  },
];
```

---

# Resolver

- Dernière étape, nous allons récupérer ces données depuis les composants grâce à l'observable `data` de l'objet **ActivatedRoute**

```typescript
@Component({
  selector: "app-product",
  templateUrl: "./product.html",
})
export class ProductPage {
  private route = inject(ActivatedRoute);

  product = toSignal(this.route.data.pipe(map((data) => data["product"])));
}
```

- Avec **withComponentInputBinding()**, la donnée résolue arrive directement en _input_, et l'abonnement disparaît complètement

```typescript
export class ProductPage {
  product = input.required<Product>();
}
```

---

# Guards et Resolvers

- Nous pouvons configurer à quel moment les guards et resolvers doivent s'exécuter.
- Plusieurs valeurs sont possibles
  - always
  - paramsChange
  - paramsOrQueryParamsChange
  - pathParamsChange
  - pathParamsOrQueryParamsChange

```typescript
const routes: Routes = [
  {
    path: "product/:productId",
    component: ProductComponent,
    runGuardsAndResolvers: "always",
    resolve: {
      product: ProductResolver,
    },
  },
];
```

---

# Named Outlet

- Nous pouvons avoir plusieurs _outlet_
  - Celui par défaut est nommé **primary**

```typescript
const routes: Routes = [
  {
    path: "products/:id",
    component: ProductListComponent,
  },
  {
    path: "products/:id",
    component: ProductSidebarComponent,
    outlet: "sidebar",
  },
];
```

```html
<a
  [routerLink]="[{ 
    outlets: { 
      primary: ['products', '1'], 
      sidebar: ['products', '1'] 
    } 
  }]"
  >Product</a
>
<div class="row">
  <div class="col-8">
    <router-outlet></router-outlet>
  </div>
  <div class="col-4">
    <router-outlet name="sidebar"></router-outlet>
  </div>
</div>
```
