# Full-Stack Node.js Application Infrastructure

This directory contains the Infrastructure as Code (IaC) templates for deploying a full-stack Node.js application to Azure using Bicep.

## Architecture

The infrastructure includes:
- **Resource Group**: Container for all resources
- **App Service Plan**: Hosting plan for the backend (Linux, Basic tier)
- **App Service**: Hosts the Express.js backend API
- **Static Web App**: Hosts the React frontend

## Prerequisites

- Azure CLI installed and authenticated (`az login`)
- Bicep CLI installed (`az bicep install`)
- GitHub repository with your application code

## Deployment Steps

1. **Update Parameters**:
   Edit `parameters.json` to customize:
   - Resource names (follow Azure naming conventions)
   - Repository URL (point to your GitHub repo)
   - Branch and build locations

2. **Deploy Infrastructure**:
   ```bash
   az group create --name <resource-group-name> --location <location>
   az deployment group create \
     --resource-group <resource-group-name> \
     --template-file main.bicep \
     --parameters parameters.json
   ```

3. **Configure Static Web App**:
   After deployment, link your GitHub repository:
   ```bash
   az staticwebapp environment set \
     --name <static-web-app-name> \
     --resource-group <resource-group-name> \
     --environment-name production \
     --branch main
   ```

4. **Deploy Application Code**:
   - **Backend**: Use Azure App Service deployment methods (Git, ZIP, etc.)
   - **Frontend**: Automatically deployed via GitHub Actions from the Static Web App

## Security Considerations

- HTTPS is enabled by default
- Use managed identities for authentication
- Configure CORS in the backend for frontend communication
- Store secrets in Azure Key Vault

## Outputs

After deployment, the template outputs:
- `backendUrl`: URL of the backend App Service
- `frontendUrl`: URL of the frontend Static Web App

## Cleanup

To remove all resources:
```bash
az group delete --name <resource-group-name> --yes --no-wait
```

## Customization

- Modify SKU in `main.bicep` for different pricing tiers
- Add more resources (databases, storage, etc.) as needed
- Configure custom domains and SSL certificates