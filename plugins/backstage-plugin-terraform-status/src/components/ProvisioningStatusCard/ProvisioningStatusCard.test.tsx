import { screen } from '@testing-library/react';
import { renderInTestApp } from '@backstage/test-utils';
import { EntityProvider } from '@backstage/plugin-catalog-react';
import { Entity } from '@backstage/catalog-model';
import { ProvisioningStatusCard } from './ProvisioningStatusCard';

function makeEntity(overrides: {
  lifecycle?: string;
  annotations?: Record<string, string>;
}): Entity {
  return {
    apiVersion: 'backstage.io/v1alpha1',
    kind: 'Resource',
    metadata: {
      name: 'test-resource',
      annotations: overrides.annotations ?? {},
    },
    spec: {
      type: 'azure-app-service',
      lifecycle: overrides.lifecycle ?? 'pending',
    },
  };
}

describe('ProvisioningStatusCard', () => {
  it('renders all 5 step labels', async () => {
    const entity = makeEntity({ lifecycle: 'pending' });
    await renderInTestApp(
      <EntityProvider entity={entity}>
        <ProvisioningStatusCard />
      </EntityProvider>,
    );
    expect(screen.getByText(/PR Created/)).toBeInTheDocument();
    expect(screen.getByText(/Validating/)).toBeInTheDocument();
    expect(screen.getByText(/Merging/)).toBeInTheDocument();
    expect(screen.getByText(/Applying Terraform/)).toBeInTheDocument();
    expect(screen.getByText(/Provisioned/)).toBeInTheDocument();
  });

  it('shows Failed text at step 4 when lifecycle is failed', async () => {
    const entity = makeEntity({ lifecycle: 'failed' });
    await renderInTestApp(
      <EntityProvider entity={entity}>
        <ProvisioningStatusCard />
      </EntityProvider>,
    );
    expect(
      screen.getByText(/Applying Terraform — Failed/),
    ).toBeInTheDocument();
  });

  it('does not show Failed text when lifecycle is pending', async () => {
    const entity = makeEntity({ lifecycle: 'pending' });
    await renderInTestApp(
      <EntityProvider entity={entity}>
        <ProvisioningStatusCard />
      </EntityProvider>,
    );
    expect(
      screen.queryByText(/— Failed/),
    ).not.toBeInTheDocument();
  });

  it('renders workflow link when annotations are present', async () => {
    const entity = makeEntity({
      lifecycle: 'pending',
      annotations: {
        'github.com/project-slug': 'konradmadej/terraform-projects',
        'terraform.io/apply-run-id': '12345',
      },
    });
    await renderInTestApp(
      <EntityProvider entity={entity}>
        <ProvisioningStatusCard />
      </EntityProvider>,
    );
    expect(
      screen.getByText('View GitHub Actions run'),
    ).toBeInTheDocument();
  });

  it('does not render workflow link when annotations are missing', async () => {
    const entity = makeEntity({ lifecycle: 'pending' });
    await renderInTestApp(
      <EntityProvider entity={entity}>
        <ProvisioningStatusCard />
      </EntityProvider>,
    );
    expect(
      screen.queryByText('View GitHub Actions run'),
    ).not.toBeInTheDocument();
  });
});
