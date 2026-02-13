import { Entity } from '@backstage/catalog-model';
import { isTerraformPending } from './isTerraformPending';

function makeEntity(lifecycle?: string): Entity {
  return {
    apiVersion: 'backstage.io/v1alpha1',
    kind: 'Resource',
    metadata: { name: 'test' },
    spec: lifecycle !== undefined ? { lifecycle } : {},
  };
}

describe('isTerraformPending', () => {
  it('returns true when lifecycle is pending', () => {
    expect(isTerraformPending(makeEntity('pending'))).toBe(true);
  });

  it('returns false when lifecycle is production', () => {
    expect(isTerraformPending(makeEntity('production'))).toBe(false);
  });

  it('returns false when lifecycle is failed', () => {
    expect(isTerraformPending(makeEntity('failed'))).toBe(false);
  });

  it('returns false when lifecycle is missing', () => {
    expect(isTerraformPending(makeEntity())).toBe(false);
  });

  it('returns false when spec is undefined', () => {
    const entity: Entity = {
      apiVersion: 'backstage.io/v1alpha1',
      kind: 'Resource',
      metadata: { name: 'test' },
    };
    expect(isTerraformPending(entity)).toBe(false);
  });
});
