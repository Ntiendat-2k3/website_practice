import type { UserSummary } from '@starter/shared';
export interface UserRepository { list(): Promise<UserSummary[]> }
