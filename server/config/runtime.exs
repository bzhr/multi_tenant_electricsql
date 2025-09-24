import Config

if System.get_env("PHX_SERVER") do
  config :server, ServerWeb.Endpoint, server: true
end

database_url =
  System.get_env("DATABASE_URL") ||
    "postgres://postgres:postgres@localhost:5432/electric_dev"

config :server, Server.Repo, url: database_url, pool_size: 10

# Bind on all interfaces for Docker; override with PORT/PHX_HOST
host = System.get_env("PHX_HOST", "localhost")
port = String.to_integer(System.get_env("PORT", "4000"))

config :server, ServerWeb.Endpoint,
  url: [host: host, port: port],
  http: [ip: {0, 0, 0, 0}, port: port]
