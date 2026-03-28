@description('The location for all resources.')
param location string = 'East US'

@description('The name of the resource group.')
param resourceGroupName string = 'fullstack-rg'

@description('The name of the App Service Plan.')
param appServicePlanName string = 'fullstack-asp'

@description('The name of the backend App Service.')
param backendAppName string = 'fullstack-backend'

@description('The name of the frontend Static Web App.')
param frontendAppName string = 'fullstack-frontend'

@description('The repository URL for the Static Web App.')
param repositoryUrl string = 'https://github.com/yourusername/yourrepo'

@description('The branch for the Static Web App.')
param branch string = 'main'

@description('The app location in the repository.')
param appLocation string = '/client'

@description('The API location in the repository (leave empty if API is separate).')
param apiLocation string = ''

@description('The output location for the build.')
param outputLocation string = '/build'

// Resource Group
resource resourceGroup 'Microsoft.Resources/resourceGroups@2025-04-01' = {
  name: resourceGroupName
  location: location
  tags: {
    Environment: 'Development'
    Project: 'FullStackApp'
  }
}

// App Service Plan
resource appServicePlan 'Microsoft.Web/serverfarms@2024-11-01' = {
  name: appServicePlanName
  location: location
  sku: {
    name: 'B1'
    tier: 'Basic'
  }
  properties: {
    reserved: true  // Linux plan
  }
  dependsOn: [
    resourceGroup
  ]
}

// Backend App Service
resource backendAppService 'Microsoft.Web/sites@2024-11-01' = {
  name: backendAppName
  location: location
  properties: {
    serverFarmId: appServicePlan.id
    httpsOnly: true
    siteConfig: {
      linuxFxVersion: 'NODE|18-lts'
      appSettings: [
        {
          name: 'NODE_ENV'
          value: 'production'
        }
      ]
    }
  }
  dependsOn: [
    appServicePlan
  ]
}

// Frontend Static Web App
resource frontendStaticWebApp 'Microsoft.Web/staticSites@2024-11-01' = {
  name: frontendAppName
  location: location
  sku: {
    name: 'Free'
    tier: 'Free'
  }
  properties: {
    repositoryUrl: repositoryUrl
    branch: branch
    buildProperties: {
      appLocation: appLocation
      apiLocation: apiLocation
      outputLocation: outputLocation
    }
    templateProperties: {
      isPrivate: false
    }
  }
  dependsOn: [
    resourceGroup
  ]
}

// Outputs
output backendUrl string = backendAppService.properties.defaultHostname
output frontendUrl string = frontendStaticWebApp.properties.defaultHostname