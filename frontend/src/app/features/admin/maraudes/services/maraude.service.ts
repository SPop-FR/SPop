import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

import { environment } from '../../../../../environments/environment';
import { CreateMaraudeDto, Maraude, MaraudeDto } from '../data/maraude.model';
import { MaraudeMapper } from '../data/maraude.mapper';

@Injectable({ providedIn: 'root' })
export class MaraudeService {
    private readonly http = inject(HttpClient);
    private readonly api = `${environment.apiUrl}/maraudes`;

    getMaraudes(): Observable<Maraude[]> {
        return this.http.get<MaraudeDto[]>(this.api).pipe(
            map(maraudes => maraudes.map(MaraudeMapper.toDomain))
        );
    }

    createMaraude(dto: CreateMaraudeDto): Observable<Maraude> {
        return this.http.post<MaraudeDto>(
            this.api,
            MaraudeMapper.toCreatePayload(dto)
        ).pipe(
            map(MaraudeMapper.toDomain)
        );
    }
}