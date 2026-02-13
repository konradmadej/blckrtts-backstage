import { screen } from '@testing-library/react';
import { renderInTestApp } from '@backstage/test-utils';
import { EntityProvider } from '@backstage/plugin-catalog-react';
import { Entity } from '@backstage/catalog-model';
import { ProvisioningBanner } from './ProvisioningBanner';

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

describe('ProvisioningBanner', () => {
  it('renders info alert when lifecycle is pending', async () => {
    const entity = makeEntity({ lifecycle: 'pending' });
    await renderInTestApp(
      <EntityProvider entity={entity}>
        <ProvisioningBanner />
      </EntityProvider>,
    );
    expect(
      screen.getByText(/infrastructure is being provisioned/i),
    ).toBeInTheDocument();
  });

  it('renders error alert when lifecycle is failed', async () => {
    const entity = makeEntity({ lifecycle: 'failed' });
    await renderInTestApp(
      <EntityProvider entity={entity}>
        <ProvisioningBanner />
      </EntityProvider>,
    );
    expect(
      screen.getByText(/infrastructure provisioning failed/i),
    ).toBeInTheDocument();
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
        <ProvisioningBanner />
      </EntityProvider>,
    );
    const link = screen.getByText('View workflow run');
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute(
      'href',
      'https://github.com/konradmadej/terraform-projects/actions/runs/12345',
    );
  });

  it('renders failed workflow link with failed-run-id', async () => {
    const entity = makeEntity({
      lifecycle: 'failed',
      annotations: {
        'github.com/project-slug': 'konradmadej/terraform-projects',
        'terraform.io/failed-run-id': '99999',
      },
    });
    await renderInTestApp(
      <EntityProvider entity={entity}>
        <ProvisioningBanner />
      </EntityProvider>,
    );
    const link = screen.getByText('View workflow run');
    expect(link).toHaveAttribute(
      'href',
      'https://github.com/konradmadej/terraform-projects/actions/runs/99999',
    );
  });

  it('does not render workflow link when annotations are missing', async () => {
    const entity = makeEntity({ lifecycle: 'pending' });
    await renderInTestApp(
      <EntityProvider entity={entity}>
        <ProvisioningBanner />
      </EntityProvider>,
    );
    expect(screen.queryByText('View workflow run')).not.toBeInTheDocument();
  });
});
