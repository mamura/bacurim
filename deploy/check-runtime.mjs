const failures = [];
function origin(name, https = true) {
  try {
    const url = new URL(process.env[name] ?? "");
    if (
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      (https && url.protocol !== "https:")
    )
      failures.push(name);
  } catch {
    failures.push(name);
  }
}
origin("APP_URL");
origin("NEXT_PUBLIC_API_ORIGIN");
origin("API_BASE_URL", false);
if (process.env.NEXT_PUBLIC_API_ORIGIN !== process.env.BUILD_API_ORIGIN)
  failures.push("BUILD_API_ORIGIN");
if (process.env.API_MOCKS_ENABLED === "true")
  failures.push("API_MOCKS_ENABLED");
if (!process.env.RELEASE_VERSION) failures.push("RELEASE_VERSION");
if (failures.length) {
  process.stderr.write(
    "Invalid release configuration: " +
      [...new Set(failures)].join(", ") +
      "\n",
  );
  process.exit(1);
}
