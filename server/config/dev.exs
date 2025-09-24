import Config

config :server, ServerWeb.Endpoint,
  debug_errors: true,
  code_reloader: true,
  check_origin: false

config :logger, level: :debug
