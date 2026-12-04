import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { RoleSummary, UpdateUserRequest } from '../../../interfaces/user';
import { ApiError } from '../../../services/api-error';
import { UsersService } from '../../../services/users.service';
import { UtilToastService } from '../../../utils/util-toast.service';

@Component({
  selector: 'app-users-edit',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './edit.html',
  styleUrl: '../create/create.scss',
})
export class Edit implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly usersService = inject(UsersService);
  private readonly toast = inject(UtilToastService);
  private readonly destroyRef = inject(DestroyRef);
  readonly userId = signal<number | null>(null);
  readonly loading = signal(true);
  readonly submitting = signal(false);
  readonly errors = signal<Record<string, string[]>>({});
  readonly roles = signal<RoleSummary[]>([]);
  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(255)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
    password: ['', [Validators.minLength(8), Validators.maxLength(128)]],
    passwordConfirmation: [''],
    roleIds: this.formBuilder.nonNullable.control<number[]>([], Validators.minLength(1)),
  });

  ngOnInit(): void {
    const userId = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isSafeInteger(userId) || userId < 1) {
      this.toast.error('The requested user could not be found.');
      void this.router.navigate(['/users']);
      return;
    }
    this.userId.set(userId);
    this.usersService.assignableRoles().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (response) => this.roles.set(response.data ?? []),
      error: (error: ApiError) => this.toast.error(error.message),
    });
    this.usersService.get(userId)
      .pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          if (!response.data) {
            this.toast.error(response.message);
            return;
          }
          this.form.patchValue({
            name: response.data.name,
            email: response.data.email,
            roleIds: response.data.roles.map((role) => role.id),
          });
        },
        error: (error: ApiError) => this.toast.error(error.message),
      });
  }

  toggleRole(roleId: number, event: Event): void {
    const selected = this.form.controls.roleIds.value;
    const checked = (event.target as HTMLInputElement).checked;
    this.form.controls.roleIds.setValue(checked ? [...selected, roleId] : selected.filter((id) => id !== roleId));
    this.form.controls.roleIds.markAsTouched();
  }

  fieldError(field: string): string {
    return this.errors()[field]?.join(' ') ?? '';
  }

  update(): void {
    const userId = this.userId();
    this.form.markAllAsTouched();
    if (!userId || this.form.invalid || this.submitting()) {
      this.toast.warning('Please complete all required fields with valid values.');
      return;
    }

    const value = this.form.getRawValue();
    if (value.password && value.password !== value.passwordConfirmation) {
      this.toast.error('Password confirmation does not match.');
      return;
    }
    const data: UpdateUserRequest = {
      name: value.name,
      email: value.email,
      roleIds: value.roleIds,
      ...(value.password ? { password: value.password, passwordConfirmation: value.passwordConfirmation } : {}),
    };
    this.errors.set({});
    this.submitting.set(true);
    this.usersService.update(userId, data)
      .pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.submitting.set(false)))
      .subscribe({
        next: (response) => {
          this.toast.success(response.message);
          void this.router.navigate(['/users']);
        },
        error: (error: ApiError) => {
          this.errors.set(error.errors);
          const validationMessage = Object.values(error.errors).flat()[0];
          this.toast.error(validationMessage ?? error.message);
        },
      });
  }
}
