module "app_service" {
  source = "git::https://github.com/konradmadej/blckrtts-terraform-modules.git//modules/app-service?ref=${{ values.moduleVersion }}"

  project_name    = "${{ values.projectName }}"
  environment     = "${{ values.environment }}"
  location        = "${{ values.location }}"
  runtime_stack   = "${{ values.runtimeStack }}"
  sku_name        = "${{ values.skuName }}"
  os_type         = "${{ values.osType }}"

  create_resource_group        = ${{ values.createResourceGroup }}
  {%- if not values.createResourceGroup %}
  existing_resource_group_name = "${{ values.existingResourceGroupName }}"
  {%- endif %}

  create_key_vault    = ${{ values.createKeyVault }}
  {%- if not values.createKeyVault %}
  existing_key_vault_id = "${{ values.existingKeyVaultId }}"
  {%- endif %}

  additional_tags = {
    managed_by  = "terraform"
    created_via = "backstage"
    owner       = "${{ values.owner }}"
  }
}

output "app_service_name" {
  value = module.app_service.app_service_name
}

output "app_service_hostname" {
  value = module.app_service.app_service_default_hostname
}

output "resource_group_name" {
  value = module.app_service.resource_group_name
}

output "key_vault_uri" {
  value = module.app_service.key_vault_uri
}
