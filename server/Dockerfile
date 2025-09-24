# Multi-stage Dockerfile for Phoenix API

# Base Elixir + Erlang (official image)
FROM elixir:1.16-slim AS elixir-base
ENV LANG=C.UTF-8
ENV MIX_ENV=dev
WORKDIR /app
RUN mix do local.hex --force, local.rebar --force

# Dev target: runs mix phx.server with ElixirLS installed
FROM elixir:1.18.4 AS dev
ENV LANG=C.UTF-8
ENV MIX_ENV=dev
ENV PHX_SERVER=true
ENV PORT=4000
WORKDIR /app

# Install build tools and utilities
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        git \
        build-essential \
        bash \
        inotify-tools \
        postgresql-client \
        ca-certificates \
        openssl \
    && rm -rf /var/lib/apt/lists/*

# Install Hex and Rebar
RUN mix local.hex --force && \
    mix local.rebar --force

# Optionally, create a non-root user for editor usage
RUN useradd -ms /bin/bash vscode \
    && chown -R vscode:vscode /app
USER vscode

# Fetch deps and set up the app
COPY --chown=vscode:vscode mix.exs mix.lock ./
RUN mix deps.get
COPY --chown=vscode:vscode . .
EXPOSE 4000
CMD ["sh", "-lc", "mix deps.get && mix ecto.create && mix ecto.migrate && mix phx.server"]

# Build target for release
FROM elixir-base AS build
ENV MIX_ENV=prod
COPY mix.exs mix.lock ./
RUN mix deps.get --only prod
COPY . .
RUN mix compile
RUN mix assets.deploy || true
RUN mix release

# Minimal runtime image
FROM debian:bookworm-slim AS prod
ENV LANG=C.UTF-8
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV MIX_ENV=prod
ENV PHX_SERVER=true
ENV PORT=4000
COPY --from=build /app/_build/prod/rel/server ./
EXPOSE 4000
ENTRYPOINT ["/app/bin/server"]
CMD ["start"]
