---
layout: cover
background: https://cover.sli.dev
---

# Forms

---

# Template Driven Form

- L'état du formulaire est décrit dans le **template**, via la directive **ngModel**
- Nécessite l'import du module **FormsModule**
- Simple à mettre en place, mais difficile à tester et à composer

```typescript
@Component({
  imports: [FormsModule],
  template: `
    <form #form="ngForm" (ngSubmit)="submit(form.value)">
      <input name="email" [(ngModel)]="email" required email />
      <button type="submit" [disabled]="form.invalid">Envoyer</button>
    </form>
  `,
})
export class FormComponent {
  email = "";
}
```

- Pour tout le reste, préférez les **Reactive Forms**

---

# Reactive Form

- Plusieurs méthodes sont à votre disposition sur l'objet _FormGroup_

```typescript
@Component({ ... })
export class FormComponent {
  form = inject(FormBuilder).group({
    name: ['Emeline'],
    email: [{ value: 'emeline@gmail.com', disabled: true }]
  })

  constructor(){
    console.log(this.form.value); // { name: 'Emeline' }
    console.log(this.form.getRawValue()); // { name: 'Emeline', email: 'emeline@gmail.com' }
  }
}
```

---

# Signal Forms

- Stables depuis Angular 22, elles proposent une troisième approche : le formulaire n'est plus un arbre de `FormControl`, mais la **projection d'un Signal** de données
- La structure du formulaire est déduite du modèle, et la validation est déclarée dans un _schema_

```typescript
import { Component, signal } from "@angular/core";
import { form, FormField, submit, required, email } from "@angular/forms/signals";

@Component({
  imports: [FormField],
  templateUrl: "./contact.html",
})
export class Contact {
  protected readonly model = signal({ name: "", email: "" });

  protected readonly contactForm = form(this.model, (path) => {
    required(path.name, { message: "Le nom est obligatoire" });
    email(path.email, { message: "Email invalide" });
  });

  onSubmit() {
    submit(this.contactForm, async () => console.log(this.model()));
  }
}
```

- Les Signal Forms sont exposées par un point d'entrée dédié : **@angular/forms/signals**

---

# Signal Forms

- Dans le template, la directive **FormField** relie un champ du formulaire à un élément de saisie
- Chaque champ est une fonction qui renvoie son état : `errors()`, `touched()`, `valid()`, `disabled()`

```html
<form (submit)="onSubmit(); $event.preventDefault()">
  <input [formField]="contactForm.name" />
  @if (contactForm.name().touched() && contactForm.name().errors().length) {
    <p class="help is-danger">{{ contactForm.name().errors()[0].message }}</p>
  }

  <input type="email" [formField]="contactForm.email" />

  <button [disabled]="contactForm().invalid()">Envoyer</button>
</form>
```

- Les _Reactive Forms_ restent supportées : les deux APIs cohabitent, et rien n'oblige à migrer un formulaire existant

---

# Custom Validators

- Nous pouvons créer nos propres validateurs
  - Doit implémenter l'interface **Validator**, donc la méthode **validate**
  - Doit s'enregistrer dans le token **NG_VALIDATORS**, en mode **multi**

```typescript
import { Directive } from '@angular/core';
import { NG_VALIDATORS, Validator, AbstractControl } from '@angular/forms';

@Directive({
  selector: '[ageMin]',
  providers: [{
    provide: NG_VALIDATORS,
    useExisting: AgeMinDirective,
    multi: true
  }]
})
export class AgeMinDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    if(control.value === null || control.value === ''){
      return null;
    }

    if(Number(control.value) > 18){
      return null;
    }

    return {
      ageMin: {
        ageTooYoung: true
      }
    }
  }
}
```
