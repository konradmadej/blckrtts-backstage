import { screen } from '@testing-library/react';
import { renderInTestApp } from '@backstage/test-utils';
import { EntityProvider } from '@backstage/plugin-catalog-react';
import { Entity } from '@backstage/catalog-model';
import { TerraformOutputsCard } from './TerraformOutputsCard';

function makeEntity(annotations: Record<string, string> = {}): Entity {
  return {
    apiVersion: 'backstage.io/v1alpha1',
    kind: 'Resource',
    metadata: {
      name: 'test-resource',
      annotations,
    },
    spec: {
      type: 'azure-app-service',
      lifecycle: 'production',
    },
  };
}

describe('TerraformOutputsCard', () => {
  it('renders nothing when no annotations are present', async () => {
    const { container } = await renderInTestApp(
      <EntityProvider entity={makeEntity()}>
        <TerraformOutputsCard />
      </EntityProvider>,
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders table with all output rows when all annotations present', async () => {
    const entity = makeEntity({
      'azure.com/app-service-hostname': 'myapp.azurewebsites.net',
      'azure.com/app-service-name': 'myapp',
      'azure.com/resource-group': 'rg-myapp-dev',
      'azure.com/key-vault-uri': 'https://kv-myapp-dev.vault.azure.net',
      'terraform.io/last-applied': '2026-02-13T12:00:00Z',
    });
    await renderInTestApp(
      <EntityProvider entity={entity}>
        <TerraformOutputsCard />
      </EntityProvider>,
    );
    expect(screen.getByText('App Service Hostname')).toBeInTheDocument();
    expect(screen.getByText('myapp.azurewebsites.net')).toBeInTheDocument();
    expect(screen.getByText('App Service Name')).toBeInTheDocument();
    expect(screen.getByText('myapp')).toBeInTheDocument();
    expect(screen.getByText('Resource Group')).toBeInTheDocument();
    expect(screen.getByText('rg-myapp-dev')).toBeInTheDocument();
    expect(screen.getByText('Key Vault URI')).toBeInTheDocument();
    expect(screen.getByText('Last Applied')).toBeInTheDocument();
    expect(screen.getByText('2026-02-13T12:00:00Z')).toBeInTheDocument();
  });

  it('renders hostname as a clickable link', async () => {
    const entity = makeEntity({
      'azure.com/app-service-hostname': 'myapp.azurewebsites.net',
    });
    await renderInTestApp(
      <EntityProvider entity={entity}>
        <TerraformOutputsCard />
      </EntityProvider>,
    );
    const link = screen.getByText('myapp.azurewebsites.net');
    expect(link.closest('a')).toHaveAttribute(
      'href',
      'https://myapp.azurewebsites.net',
    );
  });

  it('does not prepend https when value already starts with http', async () => {
    const entity = makeEntity({
      'azure.com/key-vault-uri': 'https://kv-myapp.vault.azure.net',
    });
    await renderInTestApp(
      <EntityProvider entity={entity}>
        <TerraformOutputsCard />
      </EntityProvider>,
    );
    const link = screen.getByText('https://kv-myapp.vault.azure.net');
    expect(link.closest('a')).toHaveAttribute(
      'href',
      'https://kv-myapp.vault.azure.net',
    );
  });

  it('only renders rows for annotations that exist', async () => {
    const entity = makeEntity({
      'azure.com/app-service-name': 'myapp',
    });
    await renderInTestApp(
      <EntityProvider entity={entity}>
        <TerraformOutputsCard />
      </EntityProvider>,
    );
    expect(screen.getByText('App Service Name')).toBeInTheDocument();
    expect(screen.queryByText('App Service Hostname')).not.toBeInTheDocument();
    expect(screen.queryByText('Resource Group')).not.toBeInTheDocument();
    expect(screen.queryByText('Key Vault URI')).not.toBeInTheDocument();
    expect(screen.queryByText('Last Applied')).not.toBeInTheDocument();
  });
});
