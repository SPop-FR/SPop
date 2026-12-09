import { ComponentFixture, TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';

import { TeamAdminComponent } from './team-admin';
import { TeamDay, Team } from '../../data/team.model';
import { User, UserRole } from '../../../users/data/user.model';
import { TeamStore } from '../../data/team.store';
import { UserStore } from '../../../users/data/user.store';

describe('TeamAdminComponent', () => {
    let component: TeamAdminComponent;
    let fixture: ComponentFixture<TeamAdminComponent>;

    let teamStore: {
        teams: ReturnType<typeof signal<Team[]>>;
        sortedTeams: ReturnType<typeof computed<Team[]>>;
        error: ReturnType<typeof signal<string | null>>;
        isSubmitting: ReturnType<typeof signal<boolean>>;
        isLoading: ReturnType<typeof signal<boolean>>;
        createTeam: ReturnType<typeof vi.fn>;
        updateTeam: ReturnType<typeof vi.fn>;
        deleteTeam: ReturnType<typeof vi.fn>;
        assignUsers: ReturnType<typeof vi.fn>;
        removeUser: ReturnType<typeof vi.fn>;
    };

    let userStore: {
        users: ReturnType<typeof signal<User[]>>;
    };

    const user1: User = {
        id: '00000000-0000-0000-0000-000000000010',
        email: 'jean@example.com',
        role: UserRole.VOLUNTEER,
        firstName: 'Jean',
        lastName: 'Dupont',
        isActive: true,
        hasDrivingLicense: true
    };

    const user2: User = {
        id: '00000000-0000-0000-0000-000000000011',
        email: 'marie@example.com',
        role: UserRole.VOLUNTEER,
        firstName: 'Marie',
        lastName: 'Martin',
        isActive: true,
        hasDrivingLicense: false
    };

    const user3: User = {
        id: '00000000-0000-0000-0000-000000000012',
        email: 'paul@example.com',
        role: UserRole.MANAGER,
        firstName: 'Paul',
        lastName: 'Durand',
        isActive: true,
        hasDrivingLicense: true
    };

    const team: Team = {
        id: '00000000-0000-0000-0000-000000000001',
        name: 'Équipe Nord',
        description: 'Équipe de maraude du nord',
        day: TeamDay.MONDAY,
        members: [
            {
                id: user1.id,
                email: user1.email,
                role: user1.role,
                firstName: user1.firstName,
                lastName: user1.lastName
            }
        ]
    };

    const secondTeam: Team = {
        id: '00000000-0000-0000-0000-000000000002',
        name: 'Équipe Sud',
        description: null,
        day: TeamDay.FRIDAY,
        members: []
    };

    beforeEach(async () => {
        const teams = signal<Team[]>([
            team,
            secondTeam
        ]);

        const sortedTeams = computed(() => {
            const dayOrder: TeamDay[] = [
                TeamDay.MONDAY,
                TeamDay.TUESDAY,
                TeamDay.WEDNESDAY,
                TeamDay.THURSDAY,
                TeamDay.FRIDAY,
                TeamDay.SATURDAY,
                TeamDay.SUNDAY
            ];

            const order = new Map(
                dayOrder.map((day, index) => [day, index])
            );

            return [...teams()].sort(
                (a, b) =>
                    (order.get(a.day) ?? 0) -
                    (order.get(b.day) ?? 0)
            );
        });

        teamStore = {
            teams,
            sortedTeams,
            error: signal<string | null>(null),
            isSubmitting: signal(false),
            isLoading: signal(false),
            createTeam: vi.fn().mockResolvedValue(true),
            updateTeam: vi.fn().mockResolvedValue(true),
            deleteTeam: vi.fn().mockResolvedValue(true),
            assignUsers: vi.fn().mockResolvedValue(true),
            removeUser: vi.fn().mockResolvedValue(true)
        };

        userStore = {
            users: signal([
                user1,
                user2,
                user3
            ])
        };

        await TestBed.configureTestingModule({
            imports: [TeamAdminComponent],
            providers: [
                {
                    provide: TeamStore,
                    useValue: teamStore
                },
                {
                    provide: UserStore,
                    useValue: userStore
                }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(
            TeamAdminComponent
        );

        component = fixture.componentInstance;

        fixture.detectChanges();
        TestBed.tick();
    });

    describe('initial state', () => {
        it('should create', () => {
            expect(component).toBeTruthy();
        });

        it('should initialize with no selected team', () => {
            expect(component.selectedTeam()).toBeNull();
        });

        it('should initialize with no team to delete', () => {
            expect(component.teamToDelete()).toBeNull();
        });

        it('should initialize with no team selected for members', () => {
            expect(component.teamForMember()).toBeNull();
        });

        it('should initialize with no selected users', () => {
            expect(component.selectedUsers()).toEqual([]);
        });

        it('should initialize with no member pending removal', () => {
            expect(component.memberToRemove()).toBeNull();
        });
    });

    describe('create team', () => {
        it('should reset the selected team and open the dialog', () => {
            component.selectedTeam.set(team);

            const dialog = component.teamDialog();

            expect(dialog).toBeTruthy();

            const openSpy = vi.spyOn(dialog!, 'open');

            component.openCreate();

            expect(component.selectedTeam()).toBeNull();
            expect(openSpy).toHaveBeenCalledTimes(1);
        });

        it('should create a team successfully', async () => {
            const closeSpy = vi.spyOn(
                component.teamDialog()!,
                'close'
            );

            const data = {
                name: 'Équipe Centre',
                description: 'Nouvelle équipe',
                day: TeamDay.WEDNESDAY
            };

            await component.submitTeam(data);

            expect(teamStore.createTeam).toHaveBeenCalledWith(data);
            expect(teamStore.updateTeam).not.toHaveBeenCalled();
            expect(component.selectedTeam()).toBeNull();
            expect(closeSpy).toHaveBeenCalledWith({});
        });

        it('should keep the dialog open when creation fails', async () => {
            teamStore.error.set('Données invalides.');
            teamStore.createTeam.mockResolvedValueOnce(false);

            const closeSpy = vi.spyOn(
                component.teamDialog()!,
                'close'
            );

            const data = {
                name: 'Équipe Centre',
                description: null,
                day: TeamDay.WEDNESDAY
            };

            await component.submitTeam(data);

            expect(teamStore.createTeam).toHaveBeenCalledWith(data);
            expect(closeSpy).not.toHaveBeenCalled();
        });
    });

    describe('edit team', () => {
        it('should select the team and open the dialog', () => {
            const dialog = component.teamDialog();

            expect(dialog).toBeTruthy();

            const openSpy = vi.spyOn(dialog!, 'open');

            component.openEdit(team);

            expect(component.selectedTeam()).toBe(team);
            expect(openSpy).toHaveBeenCalledTimes(1);
        });

        it('should update a team successfully', async () => {
            component.selectedTeam.set(team);

            const closeSpy = vi.spyOn(
                component.teamDialog()!,
                'close'
            );

            const data = {
                name: 'Équipe Nord modifiée',
                description: 'Nouvelle description',
                day: TeamDay.FRIDAY
            };

            await component.submitTeam(data);

            expect(teamStore.updateTeam).toHaveBeenCalledWith(
                team.id,
                data
            );
            expect(teamStore.createTeam).not.toHaveBeenCalled();
            expect(component.selectedTeam()).toBeNull();
            expect(closeSpy).toHaveBeenCalledWith({});
        });

        it('should keep the dialog open when update fails', async () => {
            teamStore.error.set('Modification impossible.');
            teamStore.updateTeam.mockResolvedValueOnce(false);

            component.selectedTeam.set(team);

            const closeSpy = vi.spyOn(
                component.teamDialog()!,
                'close'
            );

            const data = {
                name: 'Équipe Nord modifiée',
                description: null,
                day: TeamDay.FRIDAY
            };

            await component.submitTeam(data);

            expect(teamStore.updateTeam).toHaveBeenCalledWith(
                team.id,
                data
            );
            expect(closeSpy).not.toHaveBeenCalled();
            expect(component.selectedTeam()).toBe(team);
        });
    });

    describe('delete team', () => {
        it('should select the team for deletion', () => {
            component.confirmDelete(team);

            expect(component.teamToDelete()).toBe(team);
        });

        it('should delete the selected team successfully', async () => {
            component.teamToDelete.set(team);

            const closeSpy = vi.fn();

            await component.deleteTeam({
                close: closeSpy
            });

            expect(teamStore.deleteTeam).toHaveBeenCalledWith(
                team.id
            );
            expect(component.teamToDelete()).toBeNull();
            expect(closeSpy).toHaveBeenCalledTimes(1);
        });

        it('should keep the deletion dialog open when deletion fails', async () => {
            teamStore.error.set('Suppression impossible.');
            teamStore.deleteTeam.mockResolvedValueOnce(false);

            component.teamToDelete.set(team);

            const closeSpy = vi.fn();

            await component.deleteTeam({
                close: closeSpy
            });

            expect(teamStore.deleteTeam).toHaveBeenCalledWith(
                team.id
            );
            expect(component.teamToDelete()).toBe(team);
            expect(closeSpy).not.toHaveBeenCalled();
        });

        it('should do nothing when no team is selected for deletion', async () => {
            const closeSpy = vi.fn();

            await component.deleteTeam({
                close: closeSpy
            });

            expect(teamStore.deleteTeam).not.toHaveBeenCalled();
            expect(closeSpy).not.toHaveBeenCalled();
        });
    });

    describe('available users', () => {
        it('should return users who are not already members', () => {
            component.teamForMember.set(team);

            expect(component.availableUsers()).toEqual([
                user2,
                user3
            ]);
        });

        it('should return an empty list when no team is selected', () => {
            component.teamForMember.set(null);

            expect(component.availableUsers()).toEqual([]);
        });

        it('should exclude every existing team member', () => {
            const teamWithTwoMembers: Team = {
                ...team,
                members: [
                    team.members[0],
                    {
                        id: user2.id,
                        email: user2.email,
                        role: user2.role,
                        firstName: user2.firstName,
                        lastName: user2.lastName
                    }
                ]
            };

            component.teamForMember.set(teamWithTwoMembers);

            expect(component.availableUsers()).toEqual([
                user3
            ]);
        });
    });

    describe('member management', () => {
        it('should prepare the member dialog', () => {
            component.selectedUsers.set([user2]);

            const dialog = component.memberDialog();

            expect(dialog).toBeTruthy();

            const openSpy = vi.spyOn(dialog!, 'open');

            component.openMemberDialog(team);

            expect(component.teamForMember()).toBe(team);
            expect(component.selectedUsers()).toEqual([]);
            expect(openSpy).toHaveBeenCalledTimes(1);
        });

        it('should assign selected users successfully', async () => {
            component.teamForMember.set(team);
            component.selectedUsers.set([
                user2,
                user3
            ]);

            const closeSpy = vi.fn();

            await component.assignUsers({
                close: closeSpy
            });

            expect(teamStore.assignUsers).toHaveBeenCalledWith(
                team.id,
                {
                    userIds: [
                        user2.id,
                        user3.id
                    ]
                }
            );

            expect(component.teamForMember()).toBeNull();
            expect(component.selectedUsers()).toEqual([]);
            expect(closeSpy).toHaveBeenCalledTimes(1);
        });

        it('should do nothing when no team is selected', async () => {
            component.teamForMember.set(null);
            component.selectedUsers.set([user2]);

            const closeSpy = vi.fn();

            await component.assignUsers({
                close: closeSpy
            });

            expect(teamStore.assignUsers).not.toHaveBeenCalled();
            expect(closeSpy).not.toHaveBeenCalled();
        });

        it('should do nothing when no users are selected', async () => {
            component.teamForMember.set(team);
            component.selectedUsers.set([]);

            const closeSpy = vi.fn();

            await component.assignUsers({
                close: closeSpy
            });

            expect(teamStore.assignUsers).not.toHaveBeenCalled();
            expect(closeSpy).not.toHaveBeenCalled();
        });

        it('should keep the member dialog open when assignment fails', async () => {
            teamStore.error.set(
                'Cette association existe déjà.'
            );

            teamStore.assignUsers.mockResolvedValueOnce(false);

            component.teamForMember.set(team);
            component.selectedUsers.set([user2]);

            const closeSpy = vi.fn();

            await component.assignUsers({
                close: closeSpy
            });

            expect(teamStore.assignUsers).toHaveBeenCalledWith(
                team.id,
                {
                    userIds: [user2.id]
                }
            );

            expect(component.teamForMember()).toBe(team);
            expect(component.selectedUsers()).toEqual([user2]);
            expect(closeSpy).not.toHaveBeenCalled();
        });
    });

    describe('remove member', () => {
        it('should prepare a member for removal', () => {
            component.removeUser(team, user1.id);

            expect(component.memberToRemove()).toEqual({
                team,
                userId: user1.id,
                userName: 'Jean Dupont'
            });
        });

        it('should do nothing when the user is not a team member', () => {
            component.removeUser(team, user2.id);

            expect(component.memberToRemove()).toBeNull();
        });

        it('should remove the member successfully', async () => {
            component.removeUser(team, user1.id);

            const closeSpy = vi.fn();

            await component.confirmRemoveUser({
                close: closeSpy
            });

            expect(teamStore.removeUser).toHaveBeenCalledWith(
                team.id,
                user1.id
            );

            expect(component.memberToRemove()).toBeNull();
            expect(closeSpy).toHaveBeenCalledTimes(1);
        });

        it('should keep the confirmation dialog open when removal fails', async () => {
            teamStore.error.set('Suppression impossible.');

            teamStore.removeUser.mockResolvedValueOnce(false);

            component.removeUser(team, user1.id);

            const closeSpy = vi.fn();

            await component.confirmRemoveUser({
                close: closeSpy
            });

            expect(teamStore.removeUser).toHaveBeenCalledWith(
                team.id,
                user1.id
            );

            expect(component.memberToRemove()).toEqual({
                team,
                userId: user1.id,
                userName: 'Jean Dupont'
            });

            expect(closeSpy).not.toHaveBeenCalled();
        });

        it('should do nothing when no member is pending removal', async () => {
            const closeSpy = vi.fn();

            await component.confirmRemoveUser({
                close: closeSpy
            });

            expect(teamStore.removeUser).not.toHaveBeenCalled();
            expect(closeSpy).not.toHaveBeenCalled();
        });
    });

    describe('team day labels', () => {
        it('should return the correct label for every team day', () => {
            expect(
                component.teamDayLabel(TeamDay.MONDAY)
            ).toBe('Lundi');

            expect(
                component.teamDayLabel(TeamDay.TUESDAY)
            ).toBe('Mardi');

            expect(
                component.teamDayLabel(TeamDay.WEDNESDAY)
            ).toBe('Mercredi');

            expect(
                component.teamDayLabel(TeamDay.THURSDAY)
            ).toBe('Jeudi');

            expect(
                component.teamDayLabel(TeamDay.FRIDAY)
            ).toBe('Vendredi');

            expect(
                component.teamDayLabel(TeamDay.SATURDAY)
            ).toBe('Samedi');

            expect(
                component.teamDayLabel(TeamDay.SUNDAY)
            ).toBe('Dimanche');
        });
    });
});
