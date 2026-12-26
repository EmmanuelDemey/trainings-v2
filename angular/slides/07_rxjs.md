---
layout: cover
background: https://cover.sli.dev
---

# RxJS

---

# RxJS

- Voici quelques exemples d'opérateurs

- `of`
- `map` et `filter`
- `switchMap`
- `catchError`
- `tap`
- `takeUntil`
- `debounceTime`
- `distinctUntilChanged`
- `combineLatest`

---

# `of`

- Crée un Observable à partir de valeurs déjà connues
- Il émet chaque valeur, puis complète immédiatement
- Très utile dans les tests, et comme valeur de repli dans un **catchError**

```typescript
import { of } from "rxjs";

of(1, 2, 3).subscribe(console.log); // 1, 2, 3, puis complete
```

---

# `map` et `filter`

- **map** transforme chaque valeur émise
- **filter** ne laisse passer que les valeurs qui respectent un prédicat
- Ce sont les équivalents des méthodes du même nom sur les tableaux, mais dans le temps

```typescript
this.http.get<PeopleResponse>(url).pipe(
  map((response) => response.results),
  map((people) => people.filter((person) => person.gender === "male"))
);
```

---

# `switchMap`

- Permet de passer d'un Observable à un autre, à partir de la valeur reçue
- À chaque nouvelle valeur, il **annule** l'Observable précédent
- C'est l'opérateur des recherches : la réponse d'une requête obsolète ne peut plus écraser la plus récente

```typescript
this.search.valueChanges.pipe(
  switchMap((term) => this.http.get<PeopleResponse>(`/people/?search=${term}`))
);
```

- **mergeMap** exécute tout en parallèle, **concatMap** met en file d'attente, **exhaustMap** ignore les nouvelles valeurs tant que la précédente n'est pas terminée

---

# `catchError`

- Intercepte une erreur et retourne un **nouvel** Observable
- Sans lui, la première erreur termine le flux : le formulaire de recherche ne répond plus

```typescript
this.http.get<PeopleResponse>(url).pipe(
  catchError((error: HttpErrorResponse) => {
    console.error(error.status);
    return of({ count: 0, next: null, previous: null, results: [] });
  })
);
```

- À placer sur la requête interne (dans le **switchMap**), et non à la fin du pipe, si le flux doit survivre à l'erreur

---

# `tap`

- Exécute un effet de bord sans modifier les valeurs qui traversent le flux
- Journalisation, indicateur de chargement, mise en cache

```typescript
this.http.get<PeopleResponse>(url).pipe(
  tap(() => (this.loading = true)),
  map((response) => response.results),
  tap(() => (this.loading = false))
);
```

---

# `takeUntil`

- Complète le flux dès qu'un autre Observable émet
- C'est la manière historique de se désabonner à la destruction d'un composant

```typescript
private destroy$ = new Subject<void>();

ngOnDestroy() {
  this.destroy$.next();
  this.destroy$.complete();
}
```

- Depuis Angular 16, **takeUntilDestroyed** fait la même chose sans le Subject

```typescript
source$.pipe(takeUntilDestroyed()).subscribe();
```

---

# `debounceTime`

- N'émet une valeur que si aucune autre n'est arrivée pendant le délai indiqué
- Une requête par pause de frappe, et non une par caractère

```typescript
this.search.valueChanges.pipe(
  debounceTime(300),
  switchMap((term) => this.http.get(`/people/?search=${term}`))
);
```

---

# `distinctUntilChanged`

- Ignore une valeur identique à la précédente
- Effacer puis retaper le même caractère ne déclenche plus de seconde requête
- Un comparateur peut être fourni pour les objets

```typescript
this.search.valueChanges.pipe(
  debounceTime(300),
  distinctUntilChanged(),
  switchMap((term) => this.http.get(`/people/?search=${term}`))
);
```

---

# `combineLatest`

- Combine les **dernières** valeurs de plusieurs Observables
- N'émet qu'une fois que chaque source a émis au moins une valeur

```typescript
combineLatest([this.search$, this.page$]).pipe(
  switchMap(([term, page]) =>
    this.http.get(`/people/?search=${term}&page=${page}`)
  )
);
```
