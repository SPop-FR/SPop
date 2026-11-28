import { Permission } from './permission.model';

describe('Permission', () => {
    it('should define the permissions expected by the backend', () => {
        expect(Object.values(Permission)).toEqual([
            'create_user',
            'read_users',
            'update_user',
            'delete_user',
            'read_teams',
            'manage_teams',
            'read_maraudes',
            'manage_maraudes',
            'read_beneficiaries',
            'manage_beneficiaries'
        ]);
    });
});