import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { CreateUserDto, UpdateUserDto, User, UserDto, UserQuery, UserRole } from '../data/user.model';
import { UserMapper } from '../data/user.mapper';

@Injectable({ providedIn: 'root' })
export class UserService {
    private readonly http = inject(HttpClient);

    private readonly api = `${environment.apiUrl}/users`;

    getUsers(query: UserQuery): Observable<User[]> {
        return this.http
            .get<UserDto[]>(this.api, {
                params: {
                    skip: query.page * query.pageSize,
                    limit: query.pageSize
                }
            })
            .pipe(map(users => users.map(UserMapper.toDomain)));
    }

    getRoles(): Observable<UserRole[]> {
        return this.http.get<UserRole[]>(`${this.api}/roles`);
    }

    createUser(dto: CreateUserDto): Observable<User> {
        return this.http
            .post<UserDto>(
                this.api,
                UserMapper.toCreatePayload(dto)
            )
            .pipe(
                map(UserMapper.toDomain)
            );
    }

    updateUser(id: string, dto: UpdateUserDto): Observable<User> {
        return this.http
            .put<UserDto>(
                `${this.api}/${id}`,
                UserMapper.toUpdatePayload(dto)
            )
            .pipe(
                map(UserMapper.toDomain)
            );
    }

    deleteUser(id: string): Observable<void> {
        return this.http.delete<void>(
            `${this.api}/${id}`
        );
    }
}