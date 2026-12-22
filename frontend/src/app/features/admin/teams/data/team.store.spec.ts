import { TestBed } from '@angular/core/testing';

import { TeamsService, UsersAssign } from '@/client';
import { CreateTeamDto, Team, TeamDay, UpdateTeamDto } from './team.model';
import { TeamStore } from './team.store';

describe('TeamStore', () => {
  let store: TeamStore;
  let teamsApi: {
    readTeams: ReturnType<typeof vi.fn>;
    createTeam: ReturnType<typeof vi.fn>;
    updateTeam: ReturnType<typeof vi.fn>;
    deleteTeam: ReturnType<typeof vi.fn>;
    assignUsersToTeam: ReturnType<typeof vi.fn>;
    removeUserFromTeam: ReturnType<typeof vi.fn>;
  };

  const mondayTeam: Team = {
    id: '00000000-0000-0000-0000-000000000001',
    name: 'Équipe Nord',
    description: 'Équipe du nord',
    day: TeamDay.MONDAY,
    members: [],
  };

  const wednesdayTeam: Team = {
    id: '00000000-0000-0000-0000-000000000002',
    name: 'Équipe Centre',
    description: null,
    day: TeamDay.WEDNESDAY,
    members: [],
  };

  const fridayTeam: Team = {
    id: '00000000-0000-0000-0000-000000000003',
    name: 'Équipe Sud',
    description: 'Équipe du sud',
    day: TeamDay.FRIDAY,
    members: [],
  };

  const createDto: CreateTeamDto = {
    name: 'Nouvelle équipe',
    description: 'Description',
    day: TeamDay.TUESDAY,
  };

  const updateDto: UpdateTeamDto = {
    name: 'Équipe modifiée',
    description: 'Nouvelle description',
    day: TeamDay.THURSDAY,
  };

  const assignUsersDto: UsersAssign = {
    user_ids: [
      '00000000-0000-0000-0000-000000000010',
      '00000000-0000-0000-0000-000000000011',
      '00000000-0000-0000-0000-000000000012',
    ],
  };

  beforeEach(async () => {
    teamsApi = {
      readTeams: vi.fn().mockResolvedValue({ data: [fridayTeam, mondayTeam, wednesdayTeam] }),
      createTeam: vi.fn().mockResolvedValue({ data: mondayTeam }),
      updateTeam: vi.fn().mockResolvedValue({ data: mondayTeam }),
      deleteTeam: vi.fn().mockResolvedValue({ data: undefined }),
      assignUsersToTeam: vi.fn().mockResolvedValue({ data: undefined }),
      removeUserFromTeam: vi.fn().mockResolvedValue({ data: undefined }),
    };

    TestBed.configureTestingModule({
      providers: [
        TeamStore,
        {
          provide: TeamsService,
          useValue: teamsApi,
        },
      ],
    });

    store = TestBed.inject(TeamStore);
    TestBed.tick();
    await vi.waitFor(() => expect(store.isLoading()).toBe(false));
  });

  describe('initial loading', () => {
    it('should load teams', () => {
      expect(teamsApi.readTeams).toHaveBeenCalledTimes(1);
      expect(store.teams()).toEqual([fridayTeam, mondayTeam, wednesdayTeam]);
    });

    it('should not be loading after the initial request completes', () => {
      expect(store.isLoading()).toBe(false);
    });

    it('should have no error initially', () => {
      expect(store.error()).toBeNull();
    });

    it('should not be submitting initially', () => {
      expect(store.isSubmitting()).toBe(false);
    });
  });

  describe('sortedTeams', () => {
    it('should sort teams by day of week', () => {
      expect(store.sortedTeams()).toEqual([mondayTeam, wednesdayTeam, fridayTeam]);
    });

    it('should not mutate the original teams order', () => {
      expect(store.teams()).toEqual([fridayTeam, mondayTeam, wednesdayTeam]);
    });
  });

  describe('reload', () => {
    it('should reload teams', () => {
      store.reload();
      TestBed.tick();
      expect(teamsApi.readTeams).toHaveBeenCalledTimes(2);
    });
  });

  describe('createTeam', () => {
    it('should create a team and reload teams', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      const result = await store.createTeam(createDto);

      expect(result).toBe(true);
      expect(teamsApi.createTeam).toHaveBeenCalledWith({
        body: createDto,
      });
      expect(reloadSpy).toHaveBeenCalledTimes(1);
      expect(store.error()).toBeNull();
      expect(store.isSubmitting()).toBe(false);
    });

    it('should handle an error when creating a team', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      teamsApi.createTeam.mockResolvedValueOnce({ error: {}, response: { status: 422 } });

      const result = await store.createTeam(createDto);
      expect(result).toBe(false);
      expect(store.error()).toBe('Données invalides.');
      expect(reloadSpy).not.toHaveBeenCalled();
      expect(store.isSubmitting()).toBe(false);
    });
  });

  describe('updateTeam', () => {
    it('should update a team and reload teams', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      const result = await store.updateTeam('00000000-0000-0000-0000-000000000001', updateDto);

      expect(result).toBe(true);
      expect(teamsApi.updateTeam).toHaveBeenCalledWith({
        path: { team_id: '00000000-0000-0000-0000-000000000001' },
        body: updateDto,
      });
      expect(reloadSpy).toHaveBeenCalledTimes(1);
      expect(store.error()).toBeNull();
      expect(store.isSubmitting()).toBe(false);
    });

    it('should handle a forbidden error when updating a team', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      teamsApi.updateTeam.mockResolvedValueOnce({ error: {}, response: { status: 403 } });

      const result = await store.updateTeam('00000000-0000-0000-0000-000000000001', updateDto);
      expect(result).toBe(false);
      expect(store.error()).toBe('Vous n’avez pas les permissions nécessaires.');
      expect(reloadSpy).not.toHaveBeenCalled();
      expect(store.isSubmitting()).toBe(false);
    });
  });

  describe('deleteTeam', () => {
    it('should delete a team and reload teams', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      const result = await store.deleteTeam('00000000-0000-0000-0000-000000000001');

      expect(result).toBe(true);
      expect(teamsApi.deleteTeam).toHaveBeenCalledWith({
        path: { team_id: '00000000-0000-0000-0000-000000000001' },
      });
      expect(reloadSpy).toHaveBeenCalledTimes(1);
      expect(store.error()).toBeNull();
      expect(store.isSubmitting()).toBe(false);
    });

    it('should handle a not found error when deleting a team', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      teamsApi.deleteTeam.mockResolvedValueOnce({ error: {}, response: { status: 404 } });

      const result = await store.deleteTeam('00000000-0000-0000-0000-000000000001');
      expect(result).toBe(false);
      expect(store.error()).toBe('Équipe ou utilisateur introuvable.');
      expect(reloadSpy).not.toHaveBeenCalled();
      expect(store.isSubmitting()).toBe(false);
    });
  });

  describe('assignUsers', () => {
    it('should assign users and reload teams', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      const result = await store.assignUsers(
        '00000000-0000-0000-0000-000000000001',
        assignUsersDto,
      );

      expect(result).toBe(true);
      expect(teamsApi.assignUsersToTeam).toHaveBeenCalledWith({
        path: { team_id: '00000000-0000-0000-0000-000000000001' },
        body: assignUsersDto,
      });
      expect(reloadSpy).toHaveBeenCalledTimes(1);
      expect(store.error()).toBeNull();
      expect(store.isSubmitting()).toBe(false);
    });

    it('should handle a conflict error when assigning users', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      teamsApi.assignUsersToTeam.mockResolvedValueOnce({
        error: {},
        response: { status: 409 },
      });

      const result = await store.assignUsers(
        '00000000-0000-0000-0000-000000000001',
        assignUsersDto,
      );
      expect(result).toBe(false);
      expect(store.error()).toBe('Cette équipe ou cette association existe déjà.');
      expect(reloadSpy).not.toHaveBeenCalled();
      expect(store.isSubmitting()).toBe(false);
    });
  });

  describe('removeUser', () => {
    it('should remove a user and reload teams', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      const result = await store.removeUser(
        '00000000-0000-0000-0000-000000000001',
        '00000000-0000-0000-0000-000000000010',
      );

      expect(result).toBe(true);
      expect(teamsApi.removeUserFromTeam).toHaveBeenCalledWith({
        path: {
          team_id: '00000000-0000-0000-0000-000000000001',
          user_id: '00000000-0000-0000-0000-000000000010',
        },
      });
      expect(reloadSpy).toHaveBeenCalledTimes(1);
      expect(store.error()).toBeNull();
      expect(store.isSubmitting()).toBe(false);
    });

    it('should handle a not found error when removing a user', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      teamsApi.removeUserFromTeam.mockResolvedValueOnce({
        error: {},
        response: { status: 404 },
      });

      const result = await store.removeUser(
        '00000000-0000-0000-0000-000000000001',
        '00000000-0000-0000-0000-000000000010',
      );
      expect(result).toBe(false);
      expect(store.error()).toBe('Équipe ou utilisateur introuvable.');
      expect(reloadSpy).not.toHaveBeenCalled();
      expect(store.isSubmitting()).toBe(false);
    });
  });

  describe('error handling', () => {
    it('should handle an unexpected HTTP error', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      teamsApi.deleteTeam.mockResolvedValueOnce({ error: {}, response: { status: 500 } });

      const result = await store.deleteTeam('00000000-0000-0000-0000-000000000001');
      expect(result).toBe(false);
      expect(store.error()).toBe('Une erreur est survenue.');
      expect(reloadSpy).not.toHaveBeenCalled();
      expect(store.isSubmitting()).toBe(false);
    });

    it('should handle a non-HTTP error', async () => {
      const reloadSpy = vi.spyOn(store, 'reload');
      teamsApi.deleteTeam.mockRejectedValueOnce(new Error('Network failure'));

      const result = await store.deleteTeam('00000000-0000-0000-0000-000000000001');
      expect(result).toBe(false);
      expect(store.error()).toBe('Erreur réseau ou inconnue.');
      expect(reloadSpy).not.toHaveBeenCalled();
      expect(store.isSubmitting()).toBe(false);
    });

    it('should clear a previous error before a new operation', async () => {
      teamsApi.createTeam.mockResolvedValueOnce({ error: {}, response: { status: 422 } });
      await store.createTeam(createDto);
      expect(store.error()).toBe('Données invalides.');

      teamsApi.createTeam.mockResolvedValueOnce({ data: mondayTeam });
      const reloadSpy = vi.spyOn(store, 'reload');

      const result = await store.createTeam(createDto);
      expect(result).toBe(true);
      expect(reloadSpy).toHaveBeenCalledTimes(1);
      expect(store.error()).toBeNull();
      expect(store.isSubmitting()).toBe(false);
    });
  });
});
