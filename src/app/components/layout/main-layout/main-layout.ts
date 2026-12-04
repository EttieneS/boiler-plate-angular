import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from '../sidebar/sidebar';
import { Topbar } from '../topbar/topbar';

@Component
(
{
  selector: 'app-main-layout',
  imports: [RouterOutlet, Sidebar, Topbar],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
})
export class MainLayout
{
  readonly menuOpen = signal(false);

  toggleMenu(): void
  {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void
  {
    this.menuOpen.set(false);
  }
}
