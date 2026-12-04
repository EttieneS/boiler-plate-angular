import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ApiError } from '../../../services/api-error';
import { UsersService } from '../../../services/users.service';
import { UtilToastService } from '../../../utils/util-toast.service';
import { CreateUserRequest, RoleSummary } from '../../../interfaces/user';

@Component
(
{
  selector: 'app-users-create',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './create.html',
  styleUrl: './create.scss',
})
export class Create implements OnInit
{
  private readonly formBuilder = inject(FormBuilder);
  private readonly usersService = inject(UsersService);
  private readonly toast = inject(UtilToastService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly submitting = signal(false);
  readonly errors = signal<Record<string, string[]>>({});
  readonly roles = signal<RoleSummary[]>([]);
  readonly form = this.formBuilder.nonNullable.group
  (
    {
      name: ['', [Validators.required, Validators.maxLength(255)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
      passwordConfirmation: ['', Validators.required],
      roleIds: this.formBuilder.nonNullable.control<number[]>([], Validators.minLength(1)),
    }
  );

  ngOnInit(): void
  {
    this.usersService.assignableRoles().pipe(takeUntilDestroyed(this.destroyRef)).subscribe
    (
      {
        next: (response) => this.roles.set(response.data ?? []),
        error: (error: ApiError) => this.toast.error(error.message),
      }
    );
  }

  toggleRole(roleId: number, event: Event): void
  {
    const selected = this.form.controls.roleIds.value;
    const checked = (event.target as HTMLInputElement).checked;
    this.form.controls.roleIds.setValue(checked ? [...selected, roleId] : selected.filter((id) => id !== roleId));
    this.form.controls.roleIds.markAsTouched();
  }

  fieldError(field: string): string
  {
    return this.errors()[field]?.join(' ') ?? '';
  }

  create(): void
  {
    this.form.markAllAsTouched();

    if (this.form.invalid || this.submitting())
    {
      this.toast.warning('Please complete all required fields with valid values.');
      return;
    }

    const data: CreateUserRequest = this.form.getRawValue();

    if (data.password !== data.passwordConfirmation)
    {
      this.toast.error('Password confirmation does not match.');
      return;
    }

    this.errors.set({});
    this.submitting.set(true);
    this.usersService.create(data)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.submitting.set(false)),
      )
      .subscribe
      (
        {
          next: (response) =>
          {
            this.toast.success(response.message);
            void this.router.navigate(['/users']);
          },
          error: (error: ApiError) =>
          {
            this.errors.set(error.errors);
            const validationMessage = Object.values(error.errors).flat()[0];
            this.toast.error(validationMessage ?? error.message);
          },
        }
      );
  }
}
