# Terraform Status Plugin — Integration Guide

## Installation

Add the plugin as a dependency in your Backstage app's `packages/app/package.json`:

```json
"@internal/backstage-plugin-terraform-status": "link:../../backstage-plugins/backstage-plugin-terraform-status"
```

Then run `yarn install` from the app root.

## Wiring into EntityPage.tsx

Add the following imports to `packages/app/src/components/catalog/EntityPage.tsx`:

```tsx
import {
  ProvisioningBanner,
  ProvisioningStatusCard,
  TerraformOutputsCard,
  isTerraformPending,
  isTerraformFailed,
  isTerraformResource,
} from '@internal/backstage-plugin-terraform-status';
```

### Resource entity page

In your `resourcePage` (or wherever you define the layout for `kind: Resource`), add the components:

```tsx
const resourcePage = (
  <EntityLayout>
    <EntityLayout.Route path="/" title="Overview">
      <Grid container spacing={3}>

        {/* Provisioning banner — visible only when pending or failed */}
        <EntitySwitch>
          <EntitySwitch.Case
            if={e => isTerraformPending(e) || isTerraformFailed(e)}
          >
            <Grid item xs={12}>
              <ProvisioningBanner />
            </Grid>
          </EntitySwitch.Case>
        </EntitySwitch>

        {/* Provisioning status stepper — visible only when pending or failed */}
        <EntitySwitch>
          <EntitySwitch.Case
            if={e => isTerraformPending(e) || isTerraformFailed(e)}
          >
            <Grid item md={6} xs={12}>
              <ProvisioningStatusCard />
            </Grid>
          </EntitySwitch.Case>
        </EntitySwitch>

        {/* Terraform outputs table — always rendered, self-hides if no annotations */}
        <EntitySwitch>
          <EntitySwitch.Case if={isTerraformResource}>
            <Grid item md={6} xs={12}>
              <TerraformOutputsCard />
            </Grid>
          </EntitySwitch.Case>
        </EntitySwitch>

        {/* ...other cards... */}
      </Grid>
    </EntityLayout.Route>
  </EntityLayout>
);
```

## How it works

1. The Backstage template creates an entity with `spec.lifecycle: pending`
2. While pending, the **ProvisioningBanner** (info alert) and **ProvisioningStatusCard** (stepper) are visible
3. After Terraform apply succeeds, the GHA workflow commits `lifecycle: production` + output annotations
4. Backstage catalog refreshes, the banner and stepper disappear, and the **TerraformOutputsCard** shows provisioned resource details
5. If Terraform apply fails, the lifecycle becomes `failed` — the banner turns red and the stepper shows an error at the apply step

## Annotations used

| Annotation | Set by | Purpose |
|---|---|---|
| `terraform.io/last-applied` | Success workflow | ISO timestamp of last successful apply |
| `terraform.io/apply-run-id` | Success workflow | GitHub Actions run ID |
| `terraform.io/last-failed` | Failure workflow | ISO timestamp of last failed apply |
| `terraform.io/failed-run-id` | Failure workflow | GitHub Actions run ID of failed run |
| `azure.com/app-service-hostname` | Success workflow | App Service hostname |
| `azure.com/app-service-name` | Success workflow | App Service name |
| `azure.com/resource-group` | Success workflow | Azure resource group name |
| `azure.com/key-vault-uri` | Success workflow | Key Vault URI |
| `github.com/project-slug` | Template (existing) | Used to build workflow run links |

## Runner prerequisites

The self-hosted GitHub Actions runner must have:
- `yq` v4+ (for YAML manipulation)
- `jq` (for JSON parsing)
