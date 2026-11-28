import { AssignUsersDto, CreateTeamDto, Team, TeamDto, TeamMember, TeamMemberDto, UpdateTeamDto } from './team.model';

export class TeamMapper {
    static toMemberDomain(dto: TeamMemberDto): TeamMember {
        return {
            id: dto.id,
            email: dto.email,
            role: dto.role,
            firstName: dto.first_name,
            lastName: dto.last_name
        };
    }

    static toDomain(dto: TeamDto): Team {
        return {
            id: dto.id,
            name: dto.name,
            description: dto.description,
            day: dto.day,
            members: dto.members.map(
                TeamMapper.toMemberDomain
            )
        };
    }

    static toCreatePayload(dto: CreateTeamDto): {
        name: string;
        description?: string | null;
        day: string;
    } {
        return {
            name: dto.name,
            description: dto.description,
            day: dto.day
        };
    }

    static toUpdatePayload(dto: UpdateTeamDto): {
        name: string;
        description?: string | null;
        day: string;
    } {
        return {
            name: dto.name,
            description: dto.description,
            day: dto.day
        };
    }

    static toAssignUsersPayload(dto: AssignUsersDto): {
        user_ids: number[];
    } {
        return {
            user_ids: dto.userIds
        };
    }
}