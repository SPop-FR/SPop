export interface MaraudeParticipantDto {
    user_id: string;
    is_leader: boolean;
}

export interface MaraudeDto {
    id: string;
    team_id: string;
    route_id?: string | null;
    planned_date: string;
    brief_notes?: string | null;
    participants: MaraudeParticipantDto[];
}

export interface MaraudeParticipant {
    userId: string;
    isLeader: boolean;
}

export interface Maraude {
    id: string;
    teamId: string;
    routeId?: string | null;
    plannedDate: string;
    briefNotes?: string | null;
    participants: MaraudeParticipant[];
}

export interface CreateMaraudeDto {
    teamId: string;
    routeId?: string | null;
    plannedDate: string;
    briefNotes?: string | null;
    participantIds: string[];
}