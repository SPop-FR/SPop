import { Component, effect, inject, input, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CreateUserDto, UpdateUserDto, User, UserRole } from '../../data/user.model';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';

export type UserFormSubmit = | CreateUserDto | UpdateUserDto;

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    HlmButtonImports,
    HlmInputImports,
    HlmLabelImports
  ],
  templateUrl: './user-form.html',
  styleUrl: './user-form.scss'
})

export class UserFormComponent {
  private readonly fb = inject(NonNullableFormBuilder);

  readonly user = input<User | null>(null);

  readonly roles = input<UserRole[]>([]);

  readonly error = input<string | null>(null);

  readonly isSubmitting = input(false);

  readonly submitUser = output<UserFormSubmit>();

  readonly showPassword = signal(false);

  readonly isEditMode = signal(false);

  readonly form = this.fb.group({
    firstName: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(50)
      ]
    ],

    lastName: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(50)
      ]
    ],

    email: [
      '',
      [
        Validators.required,
        Validators.email
      ]
    ],

    password: ['', [Validators.minLength(12)]],

    role: ['', Validators.required],

    hasDrivingLicense: [false],

    isActive: [true]
  });

  constructor() {
    effect(() => {
      const user = this.user();
      const roles = this.roles();
      const defaultRole = roles[0] ?? '';

      this.isEditMode.set(!!user);

      if (user) {
        this.form.patchValue({
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          hasDrivingLicense:
            user.hasDrivingLicense,
          isActive: user.isActive
        });

        this.form.controls.password.clearValidators();
        this.form.controls.password.reset('');
        this.form.controls.password.updateValueAndValidity();

      } else {
        this.form.reset({
          firstName: '',
          lastName: '',
          email: '',
          password: '',
          role: defaultRole,
          hasDrivingLicense: false,
          isActive: true
        });

        this.form.controls.password.setValidators([
          Validators.required,
          Validators.minLength(12)
        ]);

        this.form.controls.password.updateValueAndValidity();
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    if (this.isEditMode()) {
      const dto: UpdateUserDto = {
        email: value.email,
        role: value.role,
        firstName: value.firstName,
        lastName: value.lastName,
        hasDrivingLicense:
          value.hasDrivingLicense,
        isActive: value.isActive
      };

      this.submitUser.emit(dto);

      return;
    }

    const dto: CreateUserDto = {
      email: value.email,
      password: value.password,
      role: value.role,
      firstName: value.firstName,
      lastName: value.lastName,
      hasDrivingLicense:
        value.hasDrivingLicense
    };

    this.submitUser.emit(dto);
  }
}