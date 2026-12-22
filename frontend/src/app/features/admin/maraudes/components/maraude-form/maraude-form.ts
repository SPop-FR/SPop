import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmComboboxImports } from '@spartan-ng/helm/combobox';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';

import { TeamStore } from '../../../teams/data/team.store';
import { UserStore } from '../../../users/data/user.store';
import { MaraudeCreate, MaraudeResponse, UserResponse } from '@/client';

export type MaraudeFormSubmit = MaraudeCreate;

@Component({
  selector: 'app-maraude-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    HlmButtonImports,
    HlmComboboxImports,
    HlmInputImports,
    HlmLabelImports,
  ],
  templateUrl: './maraude-form.html',
  styleUrl: './maraude-form.scss',
})
export class MaraudeFormComponent {
  private readonly fb = inject(FormBuilder);
  readonly teamStore = inject(TeamStore);
  readonly userStore = inject(UserStore);

  readonly maraude = input<MaraudeResponse | null>(null);
  readonly error = input<string | null>(null);
  readonly isSubmitting = input(false);
  readonly teamError = signal(false);

  readonly submitMaraude = output<MaraudeFormSubmit>();

  readonly selectedTeam = signal<string | null | undefined>(null);
  readonly selectedUsers = signal<UserResponse[]>([]);

  readonly availableUsers = computed(() => this.userStore.users());

  readonly form = this.fb.nonNullable.group({
    plannedDate: ['', Validators.required],
    briefNotes: [''],
  });

  readonly selectedTeamName = computed(() => {
    const teamId = this.selectedTeam();

    if (teamId == null) {
      return null;
    }

    return this.teamStore.teams().find((team) => team.id === teamId)?.name ?? null;
  });

  constructor() {
    effect(() => {
      const maraude = this.maraude();

      if (!maraude) {
        this.form.reset({
          plannedDate: '',
          briefNotes: '',
        });
        this.selectedTeam.set(null);
        this.selectedUsers.set([]);
        return;
      }

      this.form.patchValue({
        plannedDate: maraude.planned_date,
        briefNotes: maraude.brief_notes ?? '',
      });

      this.selectedTeam.set(maraude.team_id);

      const users = this.userStore
        .users()
        .filter((user) =>
          (maraude.participants ?? []).some((participant) => participant.user_id === user.id),
        );

      this.selectedUsers.set(users);
    });
  }

  submit(): void {
    const teamId = this.selectedTeam();

    this.teamError.set(teamId == null);

    if (this.form.invalid || teamId == null) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    const dto: MaraudeCreate = {
      team_id: teamId,
      planned_date: value.plannedDate,
      brief_notes: value.briefNotes.trim() || null,
      participant_ids: this.selectedUsers().map((user) => user.id),
    };

    this.submitMaraude.emit(dto);
  }
}
