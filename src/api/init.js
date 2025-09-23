import { providers, setProvidersInfo } from "#root/src/api/providers.js";
import { getProvidersInfo } from "#root/src/api/providers.js";
import { getModels } from "#root/src/api/core.js";
import Logger from "#root/src/utils/logger.js";

export async function initProviders() {
  Logger.info("init", "Starting providers initialization");

  const providerNames = Object.keys(providers);
  Logger.debug("init", `Found ${providerNames.length} providers`, {
    providerNames,
  });

  for (const [providerName, provider] of Object.entries(providers)) {
    if (!provider) {
      Logger.warn("init", `Skipping null provider: ${providerName}`);
      continue;
    }

    Logger.debug("init", `Initializing provider: ${providerName}`, {
      type: provider.type,
      hasApiKey: !!provider.apiKey,
      autoFetchModels: provider.autoFetchModels,
      existingModelsCount: provider.models?.length || 0,
    });

    provider.models = provider.models || [];
    if (provider.models.length === 0 || provider.autoFetchModels) {
      Logger.info("init", `Fetching models for provider: ${providerName}`);
      try {
        provider.models = await getModels(provider);
        Logger.info(
          "init",
          `Successfully fetched ${provider.models.length} models for ${providerName}`,
        );
      } catch (error) {
        Logger.error("init", `Failed to fetch models for ${providerName}`, {
          error: error.message,
          stack: error.stack,
        });
        provider.models = [];
      }
    } else {
      Logger.debug(
        "init",
        `Using existing ${provider.models.length} models for ${providerName}`,
      );
    }
  }

  // fetch providers info
  Logger.debug("init", "Building providers info mapping");
  const providersInfo = getProvidersInfo();
  setProvidersInfo(providersInfo);

  const totalModels = Object.keys(providersInfo).length;
  Logger.info(
    "init",
    `Providers initialization completed. Total models available: ${totalModels}`,
  );
  Logger.debug("init", "Available model keys", {
    modelKeys: Object.keys(providersInfo),
  });
}
