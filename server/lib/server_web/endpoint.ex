defmodule ServerWeb.Endpoint do
  use Phoenix.Endpoint, otp_app: :server

  plug Plug.RequestId
  plug Plug.Telemetry, event_prefix: [:phoenix, :endpoint]

  if code_reloading? do
    plug Phoenix.CodeReloader
  end

  plug CORSPlug, origin: ["http://localhost:5173"],
    methods: ["GET", "POST", "OPTIONS"],
    headers: ["content-type"],
    max_age: 86400

  plug Plug.Parsers,
    parsers: [:urlencoded, :multipart, :json],
    pass: ["*/*"],
    json_decoder: Jason

  plug Plug.MethodOverride
  plug Plug.Head

  plug ServerWeb.Router
end
