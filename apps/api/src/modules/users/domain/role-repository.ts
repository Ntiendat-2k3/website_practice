export interface RoleRepository {
  setTeacher(actorId: string, userId: string, enabled: boolean): Promise<boolean>;
}
