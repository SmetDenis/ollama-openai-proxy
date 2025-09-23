import { GoogleGenAI } from "@google/genai";
import Logger from "#root/src/utils/logger.js";

export async function* generate(provider, model, messages, llm_params = {}) {
  Logger.info("gemini", `Starting Gemini generation for model: ${model}`, {
    messagesCount: messages?.length || 0,
    hasApiKey: !!provider.apiKey,
    hasOptions: !!provider.options,
    llm_params,
  });

  try {
    const client = new GoogleGenAI({
      apiKey: provider.apiKey,
      // baseUrl is ignored for Gemini
    });

    Logger.debug("gemini", "Converting messages to Gemini format");
    const contents = toContents(messages);

    const requestConfig = {
      model: model,
      config: {
        ...(provider?.options || {}),
        ...llm_params,
      },
      contents: contents,
    };

    Logger.debug("gemini", "Making request to Gemini API", {
      model: requestConfig.model,
      contentsCount: contents.length,
      hasConfig: !!provider.options,
    });

    const response = await client.models.generateContentStream(requestConfig);
    Logger.debug("gemini", "Received streaming response from Gemini API");

    let chunkCount = 0;
    for await (const chunk of response) {
      if (chunk?.text) {
        chunkCount++;
        Logger.debug("gemini", `Streaming chunk ${chunkCount}`, {
          textLength: chunk.text.length,
        });
        yield chunk.text;
      }
    }

    Logger.info("gemini", "Streaming response completed", {
      totalChunks: chunkCount,
    });
  } catch (error) {
    Logger.error("gemini", "Gemini API error", {
      error: error.message,
      model,
      stack: error.stack,
    });
    throw error;
  }
}

function toRole(role) {
  Logger.debug("gemini", `Converting role: ${role}`);
  switch (role) {
    case "user":
    case "system":
      return "user";
    case "assistant":
    case "model":
      return "model";
    default:
      Logger.warn("gemini", `Unknown role type: ${role}, defaulting to 'user'`);
      return "user";
  }
}

function toContents(messages) {
  Logger.debug(
    "gemini",
    `Converting ${messages.length} messages to Gemini format`,
  );
  return messages.map((message, index) => {
    Logger.debug("gemini", `Converting message ${index + 1}`, {
      originalRole: message.role,
      contentLength: message.content?.length || 0,
    });
    const convertedRole = toRole(message.role);
    const converted = {
      role: convertedRole,
      parts: [{ text: message.content }],
    };
    Logger.debug("gemini", `Converted message ${index + 1}`, {
      convertedRole,
      hasContent: !!message.content,
    });
    return converted;
  });
}

export async function models(provider) {
  Logger.info("gemini", "Fetching models from Gemini API", {
    hasApiKey: !!provider.apiKey,
  });

  try {
    const client = new GoogleGenAI({
      apiKey: provider.apiKey,
      // baseUrl is ignored for Gemini
    });

    Logger.debug("gemini", "Making request to Gemini models endpoint");
    let pager = await client.models.list(); // type: Pager<Model>

    let models = [];
    let modelCount = 0;
    for await (const model of pager) {
      modelCount++;
      Logger.debug("gemini", `Processing model ${modelCount}: ${model.name}`);
      models.push({
        name: model.name,
      });
    }

    Logger.info(
      "gemini",
      `Successfully processed ${models.length} Gemini models`,
    );
    return models;
  } catch (error) {
    Logger.error("gemini", "Failed to fetch models from Gemini API", {
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
}
