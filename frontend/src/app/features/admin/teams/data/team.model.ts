export enum TeamDay {
    MONDAY = 'monday',
    TUESDAY = 'tuesday',
    WEDNESDAY = 'wednesday',
    THURSDAY = 'thursday',
    FRIDAY = 'friday',
    SATURDAY = 'saturday',
    SUNDAY = 'sunday'
}

export interface TeamMemberDto {
    id: number;
    email: string;
    role: string;
    first_name: string;
    last_name: string;
}

export interface TeamDto {
    id: number;
    name: string;
    description?: string | null;
    day: TeamDay;
    members: TeamMemberDto[];
}

export interface TeamMember {
    id: number;
    email: string;
    role: string;
    firstName: string;
    lastName: string;
}

export interface Team {
    id: number;
    name: string;
    description?: string | null;
    day: TeamDay;
    members: TeamMember[];
}

export interface CreateTeamDto {
    name: string;
    description?: string | null;
    day: TeamDay;
}

export interface UpdateTeamDto {
    name: string;
    description?: string | null;
    day: TeamDay;
}

export interface AssignUsersDto {
    userIds: number[];
}