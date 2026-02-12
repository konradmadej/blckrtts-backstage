import {
  createPlugin,
  createComponentExtension,
} from '@backstage/core-plugin-api';

export const terraformStatusPlugin = createPlugin({
  id: 'terraform-status',
});

export const ProvisioningBanner = terraformStatusPlugin.provide(
  createComponentExtension({
    name: 'ProvisioningBanner',
    component: {
      lazy: () =>
        import('./components/ProvisioningBanner').then(
          m => m.ProvisioningBanner,
        ),
    },
  }),
);

export const ProvisioningStatusCard = terraformStatusPlugin.provide(
  createComponentExtension({
    name: 'ProvisioningStatusCard',
    component: {
      lazy: () =>
        import('./components/ProvisioningStatusCard').then(
          m => m.ProvisioningStatusCard,
        ),
    },
  }),
);

export const TerraformOutputsCard = terraformStatusPlugin.provide(
  createComponentExtension({
    name: 'TerraformOutputsCard',
    component: {
      lazy: () =>
        import('./components/TerraformOutputsCard').then(
          m => m.TerraformOutputsCard,
        ),
    },
  }),
);
