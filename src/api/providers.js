const ProvidersFilePath =
        process.env.PROVIDERS_FILE_PATH || "config/providers.json";

import {readFileSync} from "fs";
import Logger from "#root/src/utils/logger.js";

const getProviders = () => {
  Logger.debug("providers", `Loading providers from: ${ProvidersFilePath}`);
  try {
    const data = readFileSync(ProvidersFilePath, "utf8");
    let json = JSON.parse(data);
    let providers = json?.providers || {};

    const providerCount = Object.keys(providers).length;
    Logger.info("providers", `Successfully loaded ${providerCount} providers from config`);
    Logger.debug("providers", "Loaded providers", {providerNames: Object.keys(providers)});

    return providers;
  } catch (error) {
    Logger.error("providers", `Error loading providers from ${ProvidersFilePath}`, {
      error: error.message,
      code : error.code,
      stack: error.stack,
    });
    return [];
  }
};

let providers = getProviders();

export const getProvidersInfo = () => {
  Logger.debug("providers", "Building providers info mapping");
  const info = {};
  let totalModels = 0;

  for (const [provider, i] of Object.entries(providers)) {
    const providerModels = i.models || [];
    Logger.debug("providers", `Processing provider: ${provider}`, {
      modelCount: providerModels.length,
      type      : i.type,
    });

    for (let model of providerModels) {
      const modelId = model.model;
      const llmParams = model?.llm_params || {};

      info[modelId] = {
        provider,
        model     : modelId,
        llm_params: llmParams,
      };
      totalModels++;
    }
  }

  Logger.info(
    "providers",
    `Built providers info mapping with ${totalModels} total models`,
  );
  return info;
};

let providers_info = getProvidersInfo();

const setProviders = (newProviders) => {
  Logger.debug("providers", "Updating providers", {
    oldCount: Object.keys(providers).length,
    newCount: Object.keys(newProviders).length,
  });
  providers = newProviders;
};

const setProvidersInfo = (newProvidersInfo) => {
  Logger.debug("providers", "Updating providers info", {
    oldCount: Object.keys(providers_info).length,
    newCount: Object.keys(newProvidersInfo).length,
  });
  providers_info = newProvidersInfo;
};

export {providers, providers_info, setProviders, setProvidersInfo};
