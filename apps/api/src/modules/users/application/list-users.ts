import type { UserRepository } from '../domain/user-repository.js';

export class ListUsers {
  constructor(private readonly repository: UserRepository) {}
  execute() { return this.repository.list(); }
}
