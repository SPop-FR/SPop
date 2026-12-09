import { CreateMaraudeDto, MaraudeDto, MaraudeParticipantDto } from './maraude.model';
import { MaraudeMapper } from './maraude.mapper';

describe('MaraudeMapper', () => {

    describe('toParticipantDomain', () => {
        it('should map a participant DTO to the domain model', () => {
            const dto: MaraudeParticipantDto = {
                user_id: '00000000-0000-0000-0000-000000000042',
                is_leader: true
            };

            expect(MaraudeMapper.toParticipantDomain(dto)).toEqual({
                userId: '00000000-0000-0000-0000-000000000042',
                isLeader: true
            });
        });
    });

    describe('toDomain', () => {
        it('should map a maraude DTO to the domain model', () => {
            const dto: MaraudeDto = {
                id: '00000000-0000-0000-0000-000000000001',
                team_id: '00000000-0000-0000-0000-000000000010',
                route_id: '00000000-0000-0000-0000-000000000020',
                planned_date: '2026-09-15',
                brief_notes: 'Brief de la maraude',
                participants: [
                    {
                        user_id: '00000000-0000-0000-0000-000000000042',
                        is_leader: true
                    },
                    {
                        user_id: '00000000-0000-0000-0000-000000000043',
                        is_leader: false
                    }
                ]
            };

            expect(MaraudeMapper.toDomain(dto)).toEqual({
                id: '00000000-0000-0000-0000-000000000001',
                teamId: '00000000-0000-0000-0000-000000000010',
                routeId: '00000000-0000-0000-0000-000000000020',
                plannedDate: '2026-09-15',
                briefNotes: 'Brief de la maraude',
                participants: [
                    {
                        userId: '00000000-0000-0000-0000-000000000042',
                        isLeader: true
                    },
                    {
                        userId: '00000000-0000-0000-0000-000000000043',
                        isLeader: false
                    }
                ]
            });
        });

        it('should preserve null optional values', () => {
            const dto: MaraudeDto = {
                id: '00000000-0000-0000-0000-000000000001',
                team_id: '00000000-0000-0000-0000-000000000010',
                route_id: null,
                planned_date: '2026-09-15',
                brief_notes: null,
                participants: []
            };

            expect(MaraudeMapper.toDomain(dto)).toEqual({
                id: '00000000-0000-0000-0000-000000000001',
                teamId: '00000000-0000-0000-0000-000000000010',
                routeId: null,
                plannedDate: '2026-09-15',
                briefNotes: null,
                participants: []
            });
        });
    });

    describe('toCreatePayload', () => {
        it('should map the frontend DTO to the API payload', () => {
            const dto: CreateMaraudeDto = {
                teamId: '00000000-0000-0000-0000-000000000010',
                routeId: '00000000-0000-0000-0000-000000000020',
                plannedDate: '2026-09-15',
                briefNotes: 'Informations importantes',
                participantIds: ['00000000-0000-0000-0000-000000000042', '00000000-0000-0000-0000-000000000043']
            };

            expect(MaraudeMapper.toCreatePayload(dto)).toEqual({
                team_id: '00000000-0000-0000-0000-000000000010',
                route_id: '00000000-0000-0000-0000-000000000020',
                planned_date: '2026-09-15',
                brief_notes: 'Informations importantes',
                participant_ids: ['00000000-0000-0000-0000-000000000042', '00000000-0000-0000-0000-000000000043']
            });
        });

        it('should preserve null optional values', () => {
            const dto: CreateMaraudeDto = {
                teamId: '00000000-0000-0000-0000-000000000010',
                routeId: null,
                plannedDate: '2026-09-15',
                briefNotes: null,
                participantIds: []
            };

            expect(MaraudeMapper.toCreatePayload(dto)).toEqual({
                team_id: '00000000-0000-0000-0000-000000000010',
                route_id: null,
                planned_date: '2026-09-15',
                brief_notes: null,
                participant_ids: []
            });
        });
    });
});