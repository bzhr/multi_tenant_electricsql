defmodule Server.Application do
  @moduledoc false
  use Application

  @impl true
  def start(_type, _args) do
    children = [
      Server.Repo,
      {Phoenix.PubSub, name: Server.PubSub},
      {Finch, name: Server.Finch},
      ServerWeb.Endpoint
    ]

    opts = [strategy: :one_for_one, name: Server.Supervisor]

    Supervisor.start_link(children, opts)
  end

  @impl true
  def config_change(changed, _new, removed) do
    ServerWeb.Endpoint.config_change(changed, removed)
    :ok
  end
end
