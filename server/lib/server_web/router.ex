defmodule ServerWeb.Router do
  use Phoenix.Router

  pipeline :api do
    plug :accepts, ["json"]
  end

  # Accept any content type for streaming NDJSON proxy
  pipeline :stream do
    plug :accepts, ["*/*"]
  end

  scope "/api", ServerWeb do
    pipe_through :api

    post "/comments", CommentsController, :create
    post "/comments/bulk", CommentsController, :bulk
  end

  # Electric HTTP API is accessed directly by the client (no proxy)
end
