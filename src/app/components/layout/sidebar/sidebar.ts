import { CommonModule } from '@angular/common';
import { Component, inject, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { Permission } from '../../../interfaces/permission';

@Component
(
{
  selector: 'app-sidebar',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar
{
  private readonly auth = inject(AuthService);
  readonly canReadUsers = (): boolean => this.auth.hasPermission(Permission.UsersRead);
  readonly open = input(false);
  readonly navigated = output<void>();
}
