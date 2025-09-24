import Config

config :server, ServerWeb.Endpoint,
  http: [port: String.to_integer(System.get_env("PORT", "4000"))],
  secret_key_base: System.get_env("SECRET_KEY_BASE") || "GENERATE_ME",
  server: true

