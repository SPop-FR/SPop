import { TestBed } from '@angular/core/testing';

import { MaraudeCreate, MaraudesService } from '@/client';
import { MaraudeStore } from './maraude.store';

describe('MaraudeStore', () => {
  let store: MaraudeStore;
  let maraudesApiMock: {
    readMaraudes: ReturnType<typeof vi.fn>;
    createMaraude: ReturnType<typeof vi.fn>;
  };

  const maraudeDtos = [
    {
      id: '00000000-0000-0000-0000-000000000001',
      team_id: '00000000-0000-0000-0000-000000000010',
      planned_date: '2026-09-15',
      brief_notes: 'Premier brief',
      participants: [],
    },
    {
      id: '00000000-0000-0000-0000-000000000002',
      team_id: '00000000-0000-0000-0000-000000000020',
      planned_date: '2026-09-10',
      brief_notes: 'Deuxième brief',
      participants: [],
    },
  ];

  const maraudes = [
    {
      id: '00000000-0000-0000-0000-000000000001',
      teamId: '00000000-0000-0000-0000-000000000010',
      routeId: undefined,
      plannedDate: '2026-09-15',
      briefNotes: 'Premier brief',
      participants: [],
    },
    {
      id: '00000000-0000-0000-0000-000000000002',
      teamId: '00000000-0000-0000-0000-000000000020',
      routeId: undefined,
      plannedDate: '2026-09-10',
      briefNotes: 'Deuxième brief',
      participants: [],
    },
  ];

  const createDto: MaraudeCreate = {
    team_id: '00000000-0000-0000-0000-000000000010',
    planned_date: '2026-09-20',
    brief_notes: 'Nouveau brief',
    participant_ids: [
      '00000000-0000-0000-0000-000000000001',
      '00000000-0000-0000-0000-000000000002',
    ],
  };

  beforeEach(async () => {
    maraudesApiMock = {
      readMaraudes: vi.fn().mockResolvedValue({ data: maraudeDtos }),
      createMaraude: vi.fn().mockResolvedValue({ data: maraudeDtos[0] }),
    };

    TestBed.configureTestingModule({
      providers: [
        MaraudeStore,
        {
          provide: MaraudesService,
          useValue: maraudesApiMock,
        },
      ],
    });

    store = TestBed.inject(MaraudeStore);
    TestBed.tick();
    await vi.waitFor(() => expect(store.isLoading()).toBe(false));
  });

  describe('initial state', () => {
    it('should load maraudes from the SDK', () => {
      expect(maraudesApiMock.readMaraudes).toHaveBeenCalledOnce();
      expect(store.maraudes()).toEqual(maraudeDtos);
    });

    it('should sort maraudes by planned date', () => {
      expect(store.sortedMaraudes().map((maraude) => maraude.id)).toEqual([
        '00000000-0000-0000-0000-000000000002',
        '00000000-0000-0000-0000-000000000001',
      ]);
    });

    it('should start with no error and no submission in progress', () => {
      expect(store.error()).toBeNull();
      expect(store.isSubmitting()).toBe(false);
    });
  });

  describe('createMaraude', () => {
    it('should create a maraude successfully and reload the list', async () => {
      const result = await store.createMaraude(createDto);

      expect(result).toBe(true);
      expect(maraudesApiMock.createMaraude).toHaveBeenCalledOnce();
      expect(maraudesApiMock.createMaraude).toHaveBeenCalledWith({
        body: createDto,
      });

      TestBed.tick();
      expect(maraudesApiMock.readMaraudes).toHaveBeenCalledTimes(2);
      expect(store.error()).toBeNull();
      expect(store.isSubmitting()).toBe(false);
    });

    it('should set the submitting state while creating', async () => {
      let resolveRequest!: (value: unknown) => void;
      maraudesApiMock.createMaraude.mockReturnValue(
        new Promise((resolve) => {
          resolveRequest = resolve;
        }),
      );

      const request = store.createMaraude(createDto);
      expect(store.isSubmitting()).toBe(true);

      resolveRequest({ data: maraudeDtos[0] });
      await request;
      expect(store.isSubmitting()).toBe(false);
    });

    it('should clear a previous error before creating', async () => {
      maraudesApiMock.createMaraude.mockResolvedValueOnce({
        error: {},
        response: { status: 500 },
      });

      await store.createMaraude(createDto);
      expect(store.error()).toBe('Une erreur est survenue.');

      maraudesApiMock.createMaraude.mockResolvedValueOnce({
        data: maraudeDtos[0],
      });

      await store.createMaraude(createDto);
      expect(store.error()).toBeNull();
    });
  });

  describe('error handling', () => {
    it.each([
      [404, 'Équipe, parcours ou utilisateur introuvable.'],
      [422, 'Données invalides.'],
      [403, 'Vous n’avez pas les permissions nécessaires.'],
      [500, 'Une erreur est survenue.'],
    ])('should map HTTP %s to the expected error message', async (status, expectedMessage) => {
      maraudesApiMock.createMaraude.mockResolvedValueOnce({
        error: {},
        response: { status },
      });

      const result = await store.createMaraude(createDto);
      expect(result).toBe(false);
      expect(store.error()).toBe(expectedMessage);
      expect(store.isSubmitting()).toBe(false);
    });

    it('should handle unknown errors', async () => {
      maraudesApiMock.createMaraude.mockRejectedValueOnce(new Error('Network error'));

      const result = await store.createMaraude(createDto);
      expect(result).toBe(false);
      expect(store.error()).toBe('Erreur réseau ou inconnue.');
      expect(store.isSubmitting()).toBe(false);
    });
  });

  describe('reload', () => {
    it('should reload maraudes from the SDK', () => {
      store.reload();
      TestBed.tick();
      expect(maraudesApiMock.readMaraudes).toHaveBeenCalledTimes(2);
    });
  });
});
