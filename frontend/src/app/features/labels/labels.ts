import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Category } from '../../core/models/models';
import { CategoryService, LABEL_COLORS } from '../../core/services/category.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { ToastService } from '../../core/services/toast.service';
import { apiErrorMessage } from '../../core/utils/api-error';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { notBlankValidator } from '../../shared/validators/validators';

/**
 * Labels (catégories) : chacun crée les siens, rien n'est imposé.
 * Un seul formulaire réactif sert à la création et à la modification.
 */
@Component({
  selector: 'yd-labels',
  imports: [ReactiveFormsModule, EmptyState],
  templateUrl: './labels.html',
  styleUrl: './labels.scss',
})
export class Labels {
  protected readonly categoryService = inject(CategoryService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  protected readonly colors = LABEL_COLORS;
  protected readonly editing = signal<Category | null>(null);
  protected readonly serverError = signal<string | null>(null);
  protected readonly saving = signal(false);

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50), notBlankValidator()]],
    color: [LABEL_COLORS[0], Validators.required],
  });

  protected edit(category: Category): void {
    this.editing.set(category);
    this.serverError.set(null);
    this.form.setValue({ name: category.name, color: category.color.toUpperCase() });
  }

  protected cancel(): void {
    this.editing.set(null);
    this.serverError.set(null);
    this.form.reset({ name: '', color: LABEL_COLORS[0] });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = { name: this.form.controls.name.value.trim(), color: this.form.controls.color.value };
    const editing = this.editing();
    const request = editing
      ? this.categoryService.update(editing.id, value)
      : this.categoryService.create(value);

    this.saving.set(true);
    request.subscribe({
      next: (c) => {
        this.toast.success(editing ? 'Label updated' : `Label "${c.name}" created 🏷️`);
        this.saving.set(false);
        this.cancel();
      },
      error: (err) => {
        this.serverError.set(apiErrorMessage(err));
        this.saving.set(false);
      },
    });
  }

  protected async remove(category: Category): Promise<void> {
    const ok = await this.confirm.ask({
      title: `Delete "${category.name}"?`,
      message:
        category.taskCount > 0
          ? `Its ${category.taskCount} task(s) will stay, just without a label.`
          : 'This label has no tasks.',
      confirmLabel: 'Delete',
    });
    if (!ok) return;
    this.categoryService.delete(category.id).subscribe({
      next: () => {
        this.toast.success('Label deleted');
        if (this.editing()?.id === category.id) this.cancel();
      },
      error: (err) => this.toast.error("Couldn't delete", apiErrorMessage(err)),
    });
  }
}
