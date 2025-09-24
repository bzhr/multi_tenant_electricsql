import Config

config :server, Server.Repo,
  database: "electric_dev",
  username: "postgres",
  password: "postgres",
  hostname: System.get_env("PGHOST", "localhost"),
  port: String.to_integer(System.get_env("PGPORT", "5432")),
  pool_size: 10

config :server, ecto_repos: [Server.Repo]

config :server, ServerWeb.Endpoint,
  url: [host: "localhost"],
  http: [ip: {127, 0, 0, 1}, port: 4000],
  secret_key_base: "a_very_long_dev_secret_key_change_me",
  render_errors: [formats: [json: ServerWeb.ErrorJSON], layout: false],
  pubsub_server: Server.PubSub

config :phoenix, :json_library, Jason

import_config "#{config_env()}.exs"
