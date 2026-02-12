import { Entity } from '@backstage/catalog-model';

export function isTerraformFailed(entity: Entity): boolean {
  return entity.spec?.lifecycle === 'failed';
}
