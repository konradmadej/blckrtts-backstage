import { Entity } from '@backstage/catalog-model';
import { isTerraformResource } from './isTerraformResource';

function makeEntity(kind: string, type?: string): Entity {
  return {
    apiVersion: 'backstage.io/v1alpha1',
    kind,
    metadata: { name: 'test' },
    spec: type !== undefined ? { type } : {},
  };
}

describe('isTerraformResource', () => {
  it('returns true for Resource with azure-app-service type', () => {
    expect(isTerraformResource(makeEntity('Resource', 'azure-app-service'))).toBe(true);
  });

  it('returns false for wrong kind', () => {
    expect(isTerraformResource(makeEntity('Component', 'azure-app-service'))).toBe(false);
  });

  it('returns false for wrong type', () => {
    expect(isTerraformResource(makeEntity('Resource', 'database'))).toBe(false);
  });

  it('returns false when type is missing', () => {
    expect(isTerraformResource(makeEntity('Resource'))).toBe(false);
  });

  it('returns false when spec is undefined', () => {
    const entity: Entity = {
      apiVersion: 'backstage.io/v1alpha1',
      kind: 'Resource',
      metadata: { name: 'test' },
    };
    expect(isTerraformResource(entity)).toBe(false);
  });
});
