import { Component, inject, input, output } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../services/auth.service';

@Component
(
{
  selector: 'app-topbar',
  imports: [RouterLink],
  templateUrl: './topbar.html',
  styleUrl: './topbar.scss',
})
export class Topbar
{
  readonly session = inject(AuthService);
  private readonly router = inject(Router);
  readonly menuOpen = input(false);
  readonly menuToggle = output<void>();

  logout(): void
  {
    this.session.logout().pipe(
      finalize(() =>
      {
        void this.router.navigate(['/auth/login'], { replaceUrl: true });
      }),
    ).subscribe
    (
      {
        error: () =>
        {
        },
      }
    );
  }
}
