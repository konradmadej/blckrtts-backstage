terraform {
  backend "azurerm" {
    resource_group_name  = "rg-terraform-state"
    storage_account_name = "__STORAGE_ACCOUNT_NAME__"
    container_name       = "tfstate"
    key                  = "environments/${{ values.environment }}/${{ values.projectName }}/terraform.tfstate"
  }
}
