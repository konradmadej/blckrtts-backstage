import { Entity } from '@backstage/catalog-model';
import { isTerraformFailed } from './isTerraformFailed';

function makeEntity(lifecycle?: string): Entity {
  return {
    apiVersion: 'backstage.io/v1alpha1',
    kind: 'Resource',
    metadata: { name: 'test' },
    spec: lifecycle !== undefined ? { lifecycle } : {},
  };
}

describe('isTerraformFailed', () => {
  it('returns true when lifecycle is failed', () => {
    expect(isTerraformFailed(makeEntity('failed'))).toBe(true);
  });

  it('returns false when lifecycle is pending', () => {
    expect(isTerraformFailed(makeEntity('pending'))).toBe(false);
  });

  it('returns false when lifecycle is production', () => {
    expect(isTerraformFailed(makeEntity('production'))).toBe(false);
  });

  it('returns false when lifecycle is missing', () => {
    expect(isTerraformFailed(makeEntity())).toBe(false);
  });

  it('returns false when spec is undefined', () => {
    const entity: Entity = {
      apiVersion: 'backstage.io/v1alpha1',
      kind: 'Resource',
      metadata: { name: 'test' },
    };
    expect(isTerraformFailed(entity)).toBe(false);
  });
});
