# Script de despliegue en Azure Container Apps (Capa gratuita / bajo costo)
# Requisitos: Azure CLI (`az login` ejecutado previamente)

$RESOURCE_GROUP = "rg-interseguro-reto"
$LOCATION = "eastus"
$ACR_NAME = "acrinterseguroreto$((Get-Random -Minimum 1000 -Maximum 9999))"
$ENV_NAME = "cae-interseguro-reto"

Write-Host "1. Creando Resource Group y Azure Container Registry..."
az group create --name $RESOURCE_GROUP --location $LOCATION
az acr create --resource-group $RESOURCE_GROUP --name $ACR_NAME --sku Basic --admin-enabled true

Write-Host "2. Construyendo y subiendo imágenes a ACR..."
az acr build --registry $ACR_NAME --image endorse-backend:v1 ./01-traductor-endosos/backend
az acr build --registry $ACR_NAME --image endorse-frontend:v1 ./01-traductor-endosos/frontend
az acr build --registry $ACR_NAME --image routes-backend:v1 ./02-rutas-optimas/backend
az acr build --registry $ACR_NAME --image routes-frontend:v1 ./02-rutas-optimas/frontend

Write-Host "3. Creando entorno de Azure Container Apps..."
az containerapp env create --name $ENV_NAME --resource-group $RESOURCE_GROUP --location $LOCATION

$ACR_PASS = az acr credential show --name $ACR_NAME --query "passwords[0].value" -o tsv

Write-Host "4. Desplegando servicios..."
az containerapp create --name endorse-backend --resource-group $RESOURCE_GROUP --environment $ENV_NAME `
  --image "$ACR_NAME.azurecr.io/endorse-backend:v1" --target-port 3000 --ingress external `
  --registry-server "$ACR_NAME.azurecr.io" --registry-username $ACR_NAME --registry-password $ACR_PASS

az containerapp create --name endorse-frontend --resource-group $RESOURCE_GROUP --environment $ENV_NAME `
  --image "$ACR_NAME.azurecr.io/endorse-frontend:v1" --target-port 80 --ingress external `
  --registry-server "$ACR_NAME.azurecr.io" --registry-username $ACR_NAME --registry-password $ACR_PASS

az containerapp create --name routes-backend --resource-group $RESOURCE_GROUP --environment $ENV_NAME `
  --image "$ACR_NAME.azurecr.io/routes-backend:v1" --target-port 8080 --ingress external `
  --registry-server "$ACR_NAME.azurecr.io" --registry-username $ACR_NAME --registry-password $ACR_PASS

az containerapp create --name routes-frontend --resource-group $RESOURCE_GROUP --environment $ENV_NAME `
  --image "$ACR_NAME.azurecr.io/routes-frontend:v1" --target-port 80 --ingress external `
  --registry-server "$ACR_NAME.azurecr.io" --registry-username $ACR_NAME --registry-password $ACR_PASS

Write-Host "¡Despliegue completado!"
