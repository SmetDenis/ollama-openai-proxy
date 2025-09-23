import Logger from "#root/src/utils/logger.js";

// Convert messages to OpenAI format
export function convertMessages(messages) {
  Logger.debug("messages", "Converting messages to OpenAI format", {
    inputCount: messages?.length || 0,
  });

  if (!Array.isArray(messages)) {
    Logger.warn("messages", "Messages is not an array", {
      messagesType: typeof messages,
    });
    return [];
  }

  const convertedMessages = messages.map((message, index) => {
    const converted = { role: message.role, content: message.content || "" };
    Logger.debug("messages", `Converting message ${index + 1}`, {
      role: message.role,
      hasContent: !!message.content,
      contentLength: message.content?.length || 0,
    });
    return converted;
  });

  Logger.info(
    "messages",
    `Successfully converted ${convertedMessages.length} messages`,
  );
  return convertedMessages;
}
