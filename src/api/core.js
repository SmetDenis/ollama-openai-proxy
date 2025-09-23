import {
  generate as openai,
  models as openai_models,
} from "#root/src/api/providers/openai.js";
import {
  generate as gemini,
  models as gemini_models,
} from "#root/src/api/providers/gemini.js";
import { providers, providers_info } from "#root/src/api/providers.js";
import Logger from "#root/src/utils/logger.js";

export function generateResponse(modelString, messages) {
  Logger.debug("core", "Generating response", {
    modelString,
    messagesCount: messages?.length || 0,
  });

  const { provider: providerString, model, llm_params } = providers_info[modelString];
  const provider = providers[providerString];
  const providerType = (provider?.type || "openai").toLowerCase();

  Logger.info(
    "core",
    `Using provider: ${providerString} (${providerType}) for model: ${model}`,
    { llm_params }
  );

  switch (providerType) {
    case "openai":
      Logger.debug("core", "Delegating to OpenAI provider");
      return openai(provider, model, messages, llm_params);
    case "gemini":
      Logger.debug("core", "Delegating to Gemini provider");
      return gemini(provider, model, messages, llm_params);
    default:
      Logger.error("core", `Unknown provider type: ${providerType}`, {
        providerString,
        model,
        availableTypes: ["openai", "gemini"],
      });
      throw new Error(`Unknown provider type: ${providerType}`);
  }
}

export async function getModels(provider) {
  const providerType = (provider?.type || "openai").toLowerCase();
  Logger.debug("core", `Fetching models for provider type: ${providerType}`, {
    baseURL: provider?.baseURL,
    hasApiKey: !!provider?.apiKey,
  });

  try {
    let models;
    switch (providerType) {
      case "openai":
        Logger.debug("core", "Fetching models from OpenAI provider");
        models = await openai_models(provider);
        break;
      case "gemini":
        Logger.debug("core", "Fetching models from Gemini provider");
        models = await gemini_models(provider);
        break;
      default:
        Logger.error("core", `Unknown provider type: ${providerType}`, {
          availableTypes: ["openai", "gemini"],
        });
        throw new Error(`Unknown provider type: ${providerType}`);
    }

    Logger.info(
      "core",
      `Successfully fetched ${models?.length || 0} models for ${providerType} provider`,
    );
    return models;
  } catch (error) {
    Logger.error(
      "core",
      `Failed to fetch models for ${providerType} provider`,
      {
        error: error.message,
        stack: error.stack,
      },
    );
    throw error;
  }
}
