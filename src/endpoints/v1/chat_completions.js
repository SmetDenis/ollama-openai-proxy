// POST /api/chat
// https://github.com/ollama/ollama/blob/main/docs/api.md#generate-a-chat-completion

import { generateResponse } from "#root/src/api/core.js";
import { providers_info } from "#root/src/api/providers.js";
import { convertMessages } from "#root/src/api/messages.js";
import Logger from "#root/src/utils/logger.js";

export async function v1_chat_completions_endpoint(req, res) {
  const startTime = Date.now();
  Logger.request(
    "chat",
    req,
    "POST /api/chat - Chat completions endpoint called",
  );

  try {
    let reqBody = req.body;
    let messages = reqBody.messages,
      model = reqBody.model;

    Logger.debug("chat", "Chat request details", {
      model,
      messagesCount: messages?.length || 0,
      stream: reqBody.stream,
      hasMessages: !!messages,
    });

    // Validate request
    if (
      !model ||
      !messages ||
      !Array.isArray(messages) ||
      messages.length === 0
    ) {
      Logger.warn("chat", "Invalid chat request format", {
        hasModel: !!model,
        hasMessages: !!messages,
        messagesIsArray: Array.isArray(messages),
        messagesLength: messages?.length || 0,
      });
      return res.status(400).json({ error: "Invalid request format" });
    }

    if (!providers_info[model]) {
      Logger.warn("chat", `Model not found: ${model}`, {
        availableModels: Object.keys(providers_info).slice(0, 10),
      });
      return res.status(400).json({ error: "Model not found" });
    }

    Logger.info("chat", `Processing chat request for model: ${model}`, {
      messagesCount: messages.length,
    });

    // Convert messages to standard OpenAI format
    Logger.debug("chat", "Converting messages to OpenAI format");
    messages = convertMessages(messages);

    // Generate and return response
    Logger.debug("chat", "Generating response from provider");
    const response = await generateResponse(model, messages);
    const stream = reqBody.stream || true;

    Logger.info("chat", `Response generation started`, { stream });

    if (stream) {
      Logger.debug("chat", "Setting up streaming response");
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      let chunkCount = 0;
      for await (const chunk of response) {
        chunkCount++;
        Logger.debug("chat", `Streaming chunk ${chunkCount}`, {
          chunkLength: chunk?.length || 0,
        });

        const json = {
          model: model,
          created_at: Date.now().toString(),
          message: {
            role: "assistant",
            content: chunk,
          },
          done: false,
        };
        res.write(`${JSON.stringify(json)}\n\n`);
      }

      Logger.info("chat", `Streaming completed`, { totalChunks: chunkCount });

      const finalJson = {
        model: model,
        created_at: Date.now().toString(),
        message: {
          role: "assistant",
          content: "",
        },
        done: true,
        done_reason: "stop",
        ...fakeEvalData,
      };
      res.write(`${JSON.stringify(finalJson)}\n\n`);
      res.end();

      const duration = Date.now() - startTime;
      Logger.response("chat", res, "Streaming response completed", duration);
    } else {
      Logger.debug("chat", "Processing non-streaming response");
      const result = [];
      let chunkCount = 0;

      for await (const chunk of response) {
        chunkCount++;
        result.push(chunk);
        Logger.debug("chat", `Processing chunk ${chunkCount}`, {
          chunkLength: chunk?.length || 0,
        });
      }

      const fullResponse = result.join("");
      Logger.info("chat", `Non-streaming response ready`, {
        totalChunks: chunkCount,
        responseLength: fullResponse.length,
      });

      const json = {
        model: model,
        created_at: Date.now().toString(),
        message: {
          role: "assistant",
          content: fullResponse,
        },
        done: true,
        done_reason: "stop",
        ...fakeEvalData,
      };

      res.json(json);
      const duration = Date.now() - startTime;
      Logger.response("chat", res, "Non-streaming response sent", duration);
    }
  } catch (error) {
    const duration = Date.now() - startTime;
    Logger.error("chat", "Chat completion error", {
      error: error.message,
      stack: error.stack,
      model: req.body?.model,
      messagesCount: req.body?.messages?.length || 0,
    });

    console.log("Error:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: "Internal server error" });
      Logger.response("chat", res, "Error response sent", duration);
    } else {
      Logger.warn("chat", "Error occurred but headers already sent", {
        duration,
      });
    }
  }
}

const fakeEvalData = {
  total_duration: 8497226791,
  load_duration: 1747193958,
  prompt_eval_count: 24,
  prompt_eval_duration: 269219750,
  eval_count: 247,
  eval_duration: 6413802458,
};
