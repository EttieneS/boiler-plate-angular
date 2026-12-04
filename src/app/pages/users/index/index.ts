import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { finalize } from 'rxjs';
import { ApiError } from '../../../services/api-error';
import { UsersService } from '../../../services/users.service';
import { UtilToastService } from '../../../utils/util-toast.service';
import { User } from '../../../interfaces/user';
import { PaginatedDTO } from '../../../interfaces/paginated.dto';

@Component
(
{
  selector: 'app-users-index',
  imports: [CommonModule, MatPaginatorModule, MatTableModule, RouterLink],
  templateUrl: './index.html',
  styleUrl: './index.scss',
})
export class Index implements OnInit
{
  private readonly usersService = inject(UsersService);
  private readonly toast = inject(UtilToastService);
  private readonly destroyRef = inject(DestroyRef);
  readonly result = signal<PaginatedDTO<User> | null>(null);
  readonly loading = signal(false);
  readonly failed = signal(false);
  readonly displayedColumns = ['name', 'email', 'roles', 'isActive', 'createdAt', 'actions'];
  readonly updatingUserId = signal<number | null>(null);
  readonly pageSizeOptions = [10, 25, 50, 100];
  readonly defaultPageSize = 25;

  ngOnInit(): void
  {
    this.load();
  }

  load(page = 1, perPage = this.defaultPageSize): void
  {
    if (this.loading())
    {
      return;
    }

    this.loading.set(true);
    this.failed.set(false);
    this.usersService.list(page, perPage)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
      )
      .subscribe
      (
        {
          next: (response) =>
          {
            if (response.data)
            {
              this.result.set(response.data);
              return;
            }

            this.failed.set(true);
            this.toast.error(response.message);
          },
          error: (error: ApiError) =>
          {
            this.failed.set(true);
            this.toast.error(error.message);
          },
        }
      );
  }

  onPage(event: PageEvent): void
  {
    this.load(event.pageIndex + 1, event.pageSize);
  }

  toggleActive(user: User): void {
    if (this.updatingUserId() !== null) {
      return;
    }

    this.updatingUserId.set(user.id);
    this.usersService.setActive(user.id, !user.isActive)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.updatingUserId.set(null)),
      )
      .subscribe
      (
        {
          next: (response) =>
          {
            const page = this.result();
            if (page && response.data)
            {
              this.result.set({ ...page, items: page.items.map((item) => item.id === user.id ? response.data! : item) });
            }
            this.toast.success(response.message);
          },
          error: (error: ApiError) => this.toast.error(error.message),
        }
      );
  }

  retry(): void
  {
    const current = this.result();
    this.load(current?.currentPage ?? 1, current?.perPage ?? this.defaultPageSize);
  }
}
