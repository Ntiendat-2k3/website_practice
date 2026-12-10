import type { AlgorithmDetail, AlgorithmInput, AlgorithmListQuery, AlgorithmSummary } from '@starter/shared';

export interface AlgorithmRepository {
  list(query: AlgorithmListQuery): Promise<AlgorithmSummary[]>;
  find(id: string): Promise<AlgorithmDetail | null>;
  create(ownerId: string, input: AlgorithmInput): Promise<AlgorithmDetail>;
  update(id: string, input: AlgorithmInput): Promise<AlgorithmDetail | null>;
  delete(id: string): Promise<boolean>;
}
