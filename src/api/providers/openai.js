import OpenAI from "openai";
import Logger from "#root/src/utils/logger.js";

export async function* generate(provider, model, messages, llm_params = {}) {
  Logger.info("openai", `Starting OpenAI generation for model: ${model}`, {
    messagesCount: messages?.length || 0,
    baseURL: provider.baseURL,
    hasApiKey: !!provider.apiKey,
    stream: provider.stream,
    llm_params,
  });

  try {
    const client = new OpenAI({
      apiKey: provider.apiKey,
      baseURL: provider.baseURL,
    });

    const payload = {
      messages: messages,
      model: model,
      stream: provider.stream,
      ...provider.options,
      ...llm_params,
    };

    Logger.debug("openai", "Making request to OpenAI API", {
      model: payload.model,
      stream: payload.stream,
      messagesCount: payload.messages.length,
      hasOptions: !!provider.options,
    });

    const response = await client.chat.completions.create(payload);
    Logger.debug("openai", "Received response from OpenAI API");

    if (!payload.stream) {
      Logger.debug("openai", "Processing non-streaming response");
      const content = response.choices[0].message.content;
      Logger.info("openai", "Non-streaming response ready", {
        contentLength: content?.length || 0,
      });
      yield content;
    } else {
      Logger.debug("openai", "Processing streaming response");
      let chunkCount = 0;
      for await (const chunk of response) {
        chunkCount++;
        const content = chunk.choices[0].delta.content;
        if (content) {
          Logger.debug("openai", `Streaming chunk ${chunkCount}`, {
            contentLength: content.length,
          });
          yield content;
        }
      }
      Logger.info("openai", "Streaming response completed", {
        totalChunks: chunkCount,
      });
    }
  } catch (error) {
    Logger.error("openai", "OpenAI API error", {
      error: error.message,
      model,
      baseURL: provider.baseURL,
      stack: error.stack,
    });
    throw error;
  }
}

export async function models(provider) {
  Logger.info("openai", "Fetching models from OpenAI API", {
    baseURL: provider.baseURL,
    hasApiKey: !!provider.apiKey,
  });

  try {
    const client = new OpenAI({
      apiKey: provider.apiKey,
      baseURL: provider.baseURL,
    });

    Logger.debug("openai", "Making request to OpenAI models endpoint");
    let m = await client.models.list();

    Logger.debug("openai", `Received ${m.data?.length || 0} models from API`);

    m = m.data.map((model) => {
      Logger.debug("openai", `Processing model: ${model.id}`);
      return {
        name: model.id,
      };
    });

    Logger.info("openai", `Successfully processed ${m.length} OpenAI models`);
    return m;
  } catch (error) {
    Logger.error("openai", "Failed to fetch models from OpenAI API", {
      error: error.message,
      baseURL: provider.baseURL,
      stack: error.stack,
    });
    throw error;
  }
}
