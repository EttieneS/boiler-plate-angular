import { Component, inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';

@Component
(
{
  selector: 'app-dashboard',
  template: `
    <main class="dashboard">
      <h1>Welcome, {{ auth.user()?.name }}</h1>
      <p>You are signed in.</p>
    </main>
  `,
  styles: `
    .dashboard
    {
      max-width: 960px;
      margin: 48px auto;
      padding: 0 24px;
    }

    h1
    {
      color: #183d2c;
    }
  `,
}
)
export class Dashboard
{
  readonly auth = inject(AuthService);
}
