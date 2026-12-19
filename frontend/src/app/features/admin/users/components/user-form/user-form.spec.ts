import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserFormComponent } from './user-form';
import { User } from '../../data/user.model';

describe('UserFormComponent', () => {
  let component: UserFormComponent;
  let fixture: ComponentFixture<UserFormComponent>;
  const roles = ['volunteer', 'manager', 'admin'];

  const existingUser: User = {
    id: '00000000-0000-0000-0000-000000000001',
    email: 'jean@example.com',
    role: 'manager',
    firstName: 'Jean',
    lastName: 'Dupont',
    isActive: false,
    hasDrivingLicense: true,
    picturePath: null
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserFormComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(UserFormComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('roles', roles);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('initial state', () => {
    it('should initialize in create mode with default values', () => {
      expect(component.isEditMode()).toBe(false);

      expect(component.form.getRawValue()).toEqual({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        role: '',
        hasDrivingLicense: false,
        isActive: true
      });
    });

    it('should require selecting a role in create mode instead of defaulting', () => {
      fixture.componentRef.setInput('roles', ['custom-role']);
      fixture.detectChanges();

      expect(component.form.controls.role.value).toBe('');
      expect(component.form.controls.role.hasError('required')).toBe(true);
    });

    it('should require a password when creating a user', () => {
      const password = component.form.controls.password;

      expect(password.hasError('required')).toBe(true);
      expect(password.invalid).toBe(true);
    });

    it('should require at least 12 characters for the password', () => {
      const password = component.form.controls.password;

      password.setValue('short');

      expect(password.hasError('minlength')).toBe(true);
      expect(password.invalid).toBe(true);
    });

    it('should accept a password with at least 12 characters', () => {
      const password = component.form.controls.password;

      password.setValue('password12345');

      expect(password.valid).toBe(true);
    });
  });

  describe('validation', () => {
    it('should require a first name', () => {
      const firstName = component.form.controls.firstName;

      firstName.setValue('');

      expect(firstName.hasError('required')).toBe(true);
      expect(firstName.invalid).toBe(true);
    });

    it('should require a first name with at least 2 characters', () => {
      const firstName = component.form.controls.firstName;

      firstName.setValue('A');

      expect(firstName.hasError('minlength')).toBe(true);
    });

    it('should reject a first name longer than 50 characters', () => {
      const firstName = component.form.controls.firstName;

      firstName.setValue('A'.repeat(51));

      expect(firstName.hasError('maxlength')).toBe(true);
    });

    it('should require a last name', () => {
      const lastName = component.form.controls.lastName;

      lastName.setValue('');

      expect(lastName.hasError('required')).toBe(true);
      expect(lastName.invalid).toBe(true);
    });

    it('should require a valid email', () => {
      const email = component.form.controls.email;

      email.setValue('not-an-email');

      expect(email.hasError('email')).toBe(true);
      expect(email.invalid).toBe(true);
    });

    it('should accept valid user data', () => {
      component.form.setValue({
        firstName: 'Jean',
        lastName: 'Dupont',
        email: 'jean@example.com',
        password: 'password12345',
        role: 'volunteer',
        hasDrivingLicense: true,
        isActive: true
      });

      expect(component.form.valid).toBe(true);
    });
  });

  describe('create mode', () => {
    it('should emit a CreateUserDto when submitted', () => {
      const submitSpy = vi.fn();

      component.submitUser.subscribe(submitSpy);

      component.form.setValue({
        firstName: 'Jean',
        lastName: 'Dupont',
        email: 'jean@example.com',
        password: 'password12345',
        role: 'volunteer',
        hasDrivingLicense: true,
        isActive: true
      });

      component.onSubmit();

      expect(submitSpy).toHaveBeenCalledOnce();

      expect(submitSpy).toHaveBeenCalledWith({
        firstName: 'Jean',
        lastName: 'Dupont',
        email: 'jean@example.com',
        password: 'password12345',
        role: 'volunteer',
        hasDrivingLicense: true
      });
    });

    it('should not emit when the form is invalid', () => {
      const submitSpy = vi.fn();

      component.submitUser.subscribe(submitSpy);

      component.onSubmit();

      expect(submitSpy).not.toHaveBeenCalled();
    });

    it('should mark the form as touched when submission is invalid', () => {
      component.onSubmit();

      expect(component.form.controls.firstName.touched).toBe(true);
      expect(component.form.controls.lastName.touched).toBe(true);
      expect(component.form.controls.email.touched).toBe(true);
      expect(component.form.controls.password.touched).toBe(true);
    });
  });

  describe('edit mode', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('user', existingUser);
      fixture.detectChanges();
    });

    it('should enter edit mode', () => {
      expect(component.isEditMode()).toBe(true);
    });

    it('should load the existing user data', () => {
      expect(component.form.getRawValue()).toEqual({
        firstName: 'Jean',
        lastName: 'Dupont',
        email: 'jean@example.com',
        password: '',
        role: 'manager',
        hasDrivingLicense: true,
        isActive: false
      });
    });

    it('should not require a password in edit mode', () => {
      const password = component.form.controls.password;

      expect(password.value).toBe('');
      expect(password.hasError('required')).toBe(false);
      expect(password.valid).toBe(true);
    });

    it('should emit an UpdateUserDto when submitted', () => {
      const submitSpy = vi.fn();

      component.submitUser.subscribe(submitSpy);

      component.onSubmit();

      expect(submitSpy).toHaveBeenCalledOnce();

      expect(submitSpy).toHaveBeenCalledWith({
        firstName: 'Jean',
        lastName: 'Dupont',
        email: 'jean@example.com',
        role: 'manager',
        hasDrivingLicense: true,
        isActive: false
      });
    });

    it('should not include the password in the update DTO', () => {
      const submitSpy = vi.fn();

      component.submitUser.subscribe(submitSpy);

      component.form.controls.password.setValue(
        'newpassword123'
      );

      component.onSubmit();

      expect(submitSpy).toHaveBeenCalledWith({
        firstName: 'Jean',
        lastName: 'Dupont',
        email: 'jean@example.com',
        role: 'manager',
        hasDrivingLicense: true,
        isActive: false
      });
    });
  });

  describe('state', () => {
    it('should toggle password visibility', () => {
      expect(component.showPassword()).toBe(false);

      component.showPassword.set(true);

      expect(component.showPassword()).toBe(true);

      component.showPassword.set(false);

      expect(component.showPassword()).toBe(false);
    });

    it('should reset to create mode when the user input becomes null', () => {
      fixture.componentRef.setInput('user', existingUser);
      fixture.detectChanges();

      fixture.componentRef.setInput('user', null);
      fixture.detectChanges();

      expect(component.isEditMode()).toBe(false);

      expect(component.form.getRawValue()).toEqual({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        role: '',
        hasDrivingLicense: false,
        isActive: true
      });

      expect(
        component.form.controls.password.hasError('required')
      ).toBe(true);
    });
  });
});