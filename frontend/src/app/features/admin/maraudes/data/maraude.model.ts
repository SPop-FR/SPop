export interface MaraudeParticipantDto {
    user_id: number;
    is_leader: boolean;
}

export interface MaraudeDto {
    id: number;
    team_id: number;
    route_id?: number | null;
    planned_date: string;
    brief_notes?: string | null;
    participants: MaraudeParticipantDto[];
}

export interface MaraudeParticipant {
    userId: number;
    isLeader: boolean;
}

export interface Maraude {
    id: number;
    teamId: number;
    routeId?: number | null;
    plannedDate: string;
    briefNotes?: string | null;
    participants: MaraudeParticipant[];
}

export interface CreateMaraudeDto {
    teamId: number;
    routeId?: number | null;
    plannedDate: string;
    briefNotes?: string | null;
    participantIds: number[];
}