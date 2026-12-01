---
layout: cover
background: https://cover.sli.dev
---

# Http

---

# HttpClient

- Le client HTTP est fourni au niveau de l'application, via **provideHttpClient**
- Chaque méthode retourne un **Observable** : rien n'est envoyé tant que personne ne s'abonne

```typescript
export const appConfig: ApplicationConfig = {
  providers: [provideHttpClient()],
};
```

```typescript
@Injectable({ providedIn: "root" })
export class UserService {
  private http = inject(HttpClient);

  getUsers(search: string): Observable<User[]> {
    return this.http
      .get<UsersResponse>("/api/users", { params: { search } })
      .pipe(map((response) => response.results));
  }
}
```

---

# HttpClient - fetch

- Depuis Angular 22, le client s'appuie sur l'API **fetch**, et non plus sur `XMLHttpRequest`
- La fonction `withFetch()` est dépréciée : son comportement est devenu celui par défaut
- Une conséquence directe : le suivi de progression doit être demandé explicitement, en émission comme en réception

```typescript
http.post("/upload", file, { reportUploadProgress: true, observe: "events" });
http.get("/report.pdf", { reportDownloadProgress: true, observe: "events" });
```

- Les intercepteurs, les tests (`HttpTestingController`) et le reste de l'API ne changent pas

---

# Http Interceptors

- Nous pouvons définir des intercepteurs afin de manipuler les requêtes et réponses HTTP

```typescript
import {
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from "@angular/common/http";
import { retry, RetryConfig } from "rxjs";

export const retryInterceptor =
  (config: RetryConfig) => (req: HttpRequest<unknown>, next: HttpHandlerFn) =>
    next(req).pipe(retry(config));

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(withInterceptors([retryInterceptor({ count: 1 })])),
  ],
}).catch((error) => console.error(error));
```
