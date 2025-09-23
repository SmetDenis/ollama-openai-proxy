const isDevelopment = process.env.NODE_ENV === "development";

class Logger {
  static formatMessage(level, module, message, data) {
    // const timestamp = new Date().toISOString();
    const moduleStr = module ? `[${module}]` : "";
    const dataStr = data ? ` ${JSON.stringify(data)}` : "";
    return `${level} ${moduleStr} ${message}${dataStr}`;
  }

  static info(module, message, data) {
    console.log(this.formatMessage("INFO", module, message, data));
  }

  static debug(module, message, data) {
    if (isDevelopment) {
      console.log(this.formatMessage("DEBUG", module, message, data));
    }
  }

  static warn(module, message, data) {
    console.warn(this.formatMessage("WARN", module, message, data));
  }

  static error(module, message, data) {
    console.error(this.formatMessage("ERROR", module, message, data));
  }

  static request(module, req, message) {
    if (isDevelopment) {
      const method = req.method;
      const url = req.url;
      const userAgent = req.get("User-Agent") || "unknown";
      console.log(
        this.formatMessage("REQUEST", module, `${method} ${url} - ${message}`, {
          userAgent,
        }),
      );
    }
  }

  static response(module, res, message, duration) {
    if (isDevelopment) {
      const statusCode = res.statusCode;
      const durationStr = duration ? `${duration}ms` : "";
      console.log(
        this.formatMessage(
          "RESPONSE",
          module,
          `${statusCode} - ${message} ${durationStr}`,
          null,
        ),
      );
    }
  }
}

export default Logger;
