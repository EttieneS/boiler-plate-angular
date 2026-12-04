import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

type ToastType = 'success' | 'error' | 'warning' | 'info';

@Injectable
(
{
  providedIn: 'root',
}
)
export class UtilToastService
{
  private readonly snackBar = inject(MatSnackBar);
  private readonly durations: Record<ToastType, number> =
  {
    success: 5000,
    error: 8000,
    warning: 6000,
    info: 5000,
  };

  success(message: string): void
  {
    this.show('success', message);
  }

  error(message: string): void
  {
    this.show('error', message);
  }

  warning(message: string): void
  {
    this.show('warning', message);
  }

  info(message: string): void
  {
    this.show('info', message);
  }

  private show(type: ToastType, message: string): void
  {
    const text = message.trim();

    if (!text)
    {
      return;
    }

    this.snackBar.open
    (
      text,
      'Dismiss',
      {
        duration: this.durations[type],
        horizontalPosition: 'right',
        verticalPosition: 'top',
        panelClass: ['util-toast-panel', `util-toast-${type}`],
        announcementMessage: `${type}: ${text}`,
        politeness: type === 'error' ? 'assertive' : 'polite',
      }
    );
  }
}
