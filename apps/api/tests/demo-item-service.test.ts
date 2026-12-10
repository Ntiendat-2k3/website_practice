import { describe, expect, it, vi } from 'vitest';
import { DemoItemService } from '../src/modules/demo-items/application/demo-item-service.js';
import type { DemoItemRepository } from '../src/modules/demo-items/domain/demo-item-repository.js';

describe('DemoItemService', () => {
  it('scopes reads to the authenticated owner and maps absence to 404', async () => {
    const find = vi.fn().mockResolvedValue(null);
    const service = new DemoItemService({ find } as unknown as DemoItemRepository);
    await expect(service.find('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002')).rejects.toMatchObject({ status: 404 });
    expect(find).toHaveBeenCalledWith('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002');
  });
});
