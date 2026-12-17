import path from "node:path";

function sqliteIn(dir) {
  const trimmed = String(dir).replace(/[\\/]+$/, "");
  if (trimmed.startsWith("/")) return `${trimmed}/santa.sqlite`;
  return path.join(trimmed, "santa.sqlite");
}

export function placement(env, root) {
  const onRailway = Boolean(env.RAILWAY_ENVIRONMENT || env.RAILWAY_PROJECT_ID || env.RAILWAY_SERVICE_ID);
  const host = env.HOST || (onRailway ? "0.0.0.0" : "127.0.0.1");
  const port = Number(env.PORT || 8787);
  const volume = env.RAILWAY_VOLUME_MOUNT_PATH;
  let dbFile;
  if (env.SANTA_DB) dbFile = env.SANTA_DB;
  else if (volume) dbFile = sqliteIn(volume);
  else if (onRailway) dbFile = "/data/santa.sqlite";
  else dbFile = path.join(root, "data", "santa.sqlite");
  return {
    onRailway,
    host,
    port,
    dbFile,
    durable: !onRailway || Boolean(env.SANTA_DB || volume),
  };
}
