import { Component, effect, inject, input, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmSelectImports } from '@spartan-ng/helm/select';

import { CreateTeamDto, Team, TeamDay, UpdateTeamDto } from '../../data/team.model';

export type TeamFormSubmit = | CreateTeamDto | UpdateTeamDto;

@Component({
    selector: 'app-team-form',
    standalone: true,
    imports: [
        ReactiveFormsModule,
        HlmButtonImports,
        HlmInputImports,
        HlmLabelImports,
        HlmSelectImports
    ],
    templateUrl: './team-form.html',
    styleUrl: './team-form.scss'
})
export class TeamFormComponent {
    private readonly fb = inject(
        NonNullableFormBuilder
    );

    readonly team = input<Team | null>(null);
    readonly error = input<string | null>(null);
    readonly isSubmitting = input(false);
    readonly submitTeam = output<TeamFormSubmit>();
    readonly isEditMode = signal(false);
    readonly TeamDay = TeamDay;

    readonly teamDayLabels: Record<TeamDay, string> = {
        [TeamDay.MONDAY]: 'Lundi',
        [TeamDay.TUESDAY]: 'Mardi',
        [TeamDay.WEDNESDAY]: 'Mercredi',
        [TeamDay.THURSDAY]: 'Jeudi',
        [TeamDay.FRIDAY]: 'Vendredi',
        [TeamDay.SATURDAY]: 'Samedi',
        [TeamDay.SUNDAY]: 'Dimanche'
    };

    readonly itemToString = (day: TeamDay): string =>
        this.teamDayLabels[day] ?? '';
    readonly form = this.fb.group({
        name: [
            '',
            [
                Validators.required,
                Validators.minLength(2),
                Validators.maxLength(100)
            ]
        ],

        description: [
            '',
            [
                Validators.maxLength(500)
            ]
        ],

        day: [
            TeamDay.MONDAY,
            Validators.required
        ]
    });

    constructor() {
        effect(() => {
            const team = this.team();

            this.isEditMode.set(!!team);

            if (team) {
                this.form.patchValue({
                    name: team.name,
                    description: team.description ?? '',
                    day: team.day
                });

                return;
            }

            this.form.reset({
                name: '',
                description: '',
                day: TeamDay.MONDAY
            });
        });
    }

    onSubmit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        const value = this.form.getRawValue();

        if (this.isEditMode()) {
            const dto: UpdateTeamDto = {
                name: value.name,
                description: value.description || null,
                day: value.day
            };

            this.submitTeam.emit(dto);

            return;
        }

        const dto: CreateTeamDto = {
            name: value.name,
            description: value.description || null,
            day: value.day
        };

        this.submitTeam.emit(dto);
    }
}