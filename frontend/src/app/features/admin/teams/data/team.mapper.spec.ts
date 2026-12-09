import { AssignUsersDto, CreateTeamDto, TeamDay, TeamDto, TeamMemberDto, UpdateTeamDto } from './team.model';
import { TeamMapper } from './team.mapper';

describe('TeamMapper', () => {

    describe('toMemberDomain', () => {
        it('should map a member DTO to domain', () => {
            const dto: TeamMemberDto = {
                id: '00000000-0000-0000-0000-000000000001',
                email: 'jean@example.com',
                role: 'volunteer',
                first_name: 'Jean',
                last_name: 'Dupont'
            };

            const result = TeamMapper.toMemberDomain(dto);

            expect(result).toEqual({
                id: '00000000-0000-0000-0000-000000000001',
                email: 'jean@example.com',
                role: 'volunteer',
                firstName: 'Jean',
                lastName: 'Dupont'
            });
        });
    });

    describe('toDomain', () => {
        it('should map a team DTO with its members to domain', () => {
            const dto: TeamDto = {
                id: '00000000-0000-0000-0000-000000000001',
                name: 'Équipe Nord',
                description: 'Équipe de maraude du nord',
                day: TeamDay.MONDAY,
                members: [
                    {
                        id: '00000000-0000-0000-0000-000000000010',
                        email: 'jean@example.com',
                        role: 'volunteer',
                        first_name: 'Jean',
                        last_name: 'Dupont'
                    },
                    {
                        id: '00000000-0000-0000-0000-000000000011',
                        email: 'marie@example.com',
                        role: 'manager',
                        first_name: 'Marie',
                        last_name: 'Martin'
                    }
                ]
            };

            const result = TeamMapper.toDomain(dto);

            expect(result).toEqual({
                id: '00000000-0000-0000-0000-000000000001',
                name: 'Équipe Nord',
                description: 'Équipe de maraude du nord',
                day: TeamDay.MONDAY,
                members: [
                    {
                        id: '00000000-0000-0000-0000-000000000010',
                        email: 'jean@example.com',
                        role: 'volunteer',
                        firstName: 'Jean',
                        lastName: 'Dupont'
                    },
                    {
                        id: '00000000-0000-0000-0000-000000000011',
                        email: 'marie@example.com',
                        role: 'manager',
                        firstName: 'Marie',
                        lastName: 'Martin'
                    }
                ]
            });
        });

        it('should map a team with no members', () => {
            const dto: TeamDto = {
                id: '00000000-0000-0000-0000-000000000001',
                name: 'Équipe Nord',
                description: null,
                day: TeamDay.MONDAY,
                members: []
            };

            const result = TeamMapper.toDomain(dto);

            expect(result).toEqual({
                id: '00000000-0000-0000-0000-000000000001',
                name: 'Équipe Nord',
                description: null,
                day: TeamDay.MONDAY,
                members: []
            });
        });
    });

    describe('toCreatePayload', () => {
        it('should map a create DTO to API payload', () => {
            const dto: CreateTeamDto = {
                name: 'Équipe Nord',
                description: 'Équipe de maraude du nord',
                day: TeamDay.MONDAY
            };

            const result = TeamMapper.toCreatePayload(dto);

            expect(result).toEqual({
                name: 'Équipe Nord',
                description: 'Équipe de maraude du nord',
                day: TeamDay.MONDAY
            });
        });

        it('should preserve a null description', () => {
            const dto: CreateTeamDto = {
                name: 'Équipe Nord',
                description: null,
                day: TeamDay.MONDAY
            };

            const result = TeamMapper.toCreatePayload(dto);

            expect(result).toEqual({
                name: 'Équipe Nord',
                description: null,
                day: TeamDay.MONDAY
            });
        });
    });

    describe('toUpdatePayload', () => {
        it('should map an update DTO to API payload', () => {
            const dto: UpdateTeamDto = {
                name: 'Équipe Sud',
                description: 'Nouvelle description',
                day: TeamDay.FRIDAY
            };

            const result = TeamMapper.toUpdatePayload(dto);

            expect(result).toEqual({
                name: 'Équipe Sud',
                description: 'Nouvelle description',
                day: TeamDay.FRIDAY
            });
        });
    });

    describe('toAssignUsersPayload', () => {
        it('should map user IDs to the API payload', () => {
            const dto: AssignUsersDto = {
                userIds: ['00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000012']
            };

            const result = TeamMapper.toAssignUsersPayload(dto);

            expect(result).toEqual({
                user_ids: ['00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000012']
            });
        });

        it('should preserve an empty user list', () => {
            const dto: AssignUsersDto = {
                userIds: []
            };

            const result = TeamMapper.toAssignUsersPayload(dto);

            expect(result).toEqual({
                user_ids: []
            });
        });
    });
});