import { CreateMaraudeDto, Maraude, MaraudeDto, MaraudeParticipant, MaraudeParticipantDto } from './maraude.model';

export class MaraudeMapper {
    static toParticipantDomain(dto: MaraudeParticipantDto): MaraudeParticipant {
        return {
            userId: dto.user_id,
            isLeader: dto.is_leader
        };
    }

    static toDomain(dto: MaraudeDto): Maraude {
        return {
            id: dto.id,
            teamId: dto.team_id,
            routeId: dto.route_id,
            plannedDate: dto.planned_date,
            briefNotes: dto.brief_notes,
            participants: dto.participants.map(
                MaraudeMapper.toParticipantDomain
            )
        };
    }

    static toCreatePayload(dto: CreateMaraudeDto): {
        team_id: number;
        route_id?: number | null;
        planned_date: string;
        brief_notes?: string | null;
        participant_ids: number[];
    } {
        return {
            team_id: dto.teamId,
            route_id: dto.routeId,
            planned_date: dto.plannedDate,
            brief_notes: dto.briefNotes,
            participant_ids: dto.participantIds
        };
    }
}