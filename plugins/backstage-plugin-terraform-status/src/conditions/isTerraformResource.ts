import { Entity } from '@backstage/catalog-model';

export function isTerraformResource(entity: Entity): boolean {
  return (
    entity.kind === 'Resource' && entity.spec?.type === 'azure-app-service'
  );
}
