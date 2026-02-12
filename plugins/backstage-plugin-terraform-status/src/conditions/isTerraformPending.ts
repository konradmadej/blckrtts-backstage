import { Entity } from '@backstage/catalog-model';

export function isTerraformPending(entity: Entity): boolean {
  return entity.spec?.lifecycle === 'pending';
}
