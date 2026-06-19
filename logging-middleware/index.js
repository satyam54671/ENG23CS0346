const LOG_LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };

let currentLevel = "info";

function timestamp() {
  return new Date().toISOString();
}

function log(level, message, meta) {
  if (LOG_LEVELS[level] < LOG_LEVELS[currentLevel]) return;
  const entry = {
    timestamp: timestamp(),
    level,
    message,
    ...(meta ? { meta } : {}),
  };
  if (level === "error") {
    process.stderr.write(JSON.stringify(entry) + "\n");
  } else {
    process.stdout.write(JSON.stringify(entry) + "\n");
  }
}

const logger = {
  setLevel(level) {
    if (LOG_LEVELS[level] !== undefined) currentLevel = level;
  },
  debug: (msg, meta) => log("debug", msg, meta),
  info: (msg, meta) => log("info", msg, meta),
  warn: (msg, meta) => log("warn", msg, meta),
  error: (msg, meta) => log("error", msg, meta),
};

export default logger;
