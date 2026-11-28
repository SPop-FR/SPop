import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';

import { Beneficiary, BeneficiaryDto, CreateBeneficiaryDto, UpdateBeneficiaryDto } from '../data/beneficiary.model';

import { BeneficiaryMapper } from '../data/beneficiary.mapper';

@Injectable({ providedIn: 'root' })
export class BeneficiaryService {
    private readonly http = inject(HttpClient);

    private readonly api = `${environment.apiUrl}/beneficiaries`;

    getBeneficiaries(): Observable<Beneficiary[]> {
        return this.http
            .get<BeneficiaryDto[]>(this.api)
            .pipe(
                map(beneficiaries =>
                    beneficiaries.map(
                        BeneficiaryMapper.toDomain
                    )
                )
            );
    }

    getBeneficiary(id: number): Observable<Beneficiary> {
        return this.http
            .get<BeneficiaryDto>(`${this.api}/${id}`)
            .pipe(
                map(BeneficiaryMapper.toDomain)
            );
    }

    createBeneficiary(
        dto: CreateBeneficiaryDto
    ): Observable<Beneficiary> {
        return this.http
            .post<BeneficiaryDto>(
                this.api,
                BeneficiaryMapper.toCreatePayload(dto)
            )
            .pipe(
                map(BeneficiaryMapper.toDomain)
            );
    }

    updateBeneficiary(
        id: number,
        dto: UpdateBeneficiaryDto
    ): Observable<Beneficiary> {
        return this.http
            .put<BeneficiaryDto>(
                `${this.api}/${id}`,
                BeneficiaryMapper.toUpdatePayload(dto)
            )
            .pipe(
                map(BeneficiaryMapper.toDomain)
            );
    }

    deleteBeneficiary(id: number): Observable<void> {
        return this.http.delete<void>(
            `${this.api}/${id}`
        );
    }
}