defmodule ServerWeb.CommentsController do
  use Phoenix.Controller, formats: [:json]
  alias Server.Repo
  alias Server.Comments.Comment

  def create(conn, params) do
    with {:ok, attrs} <- cast_and_validate(params),
         {:ok, comment} <- Repo.insert(Comment.changeset(%Comment{}, attrs)) do
      json(conn, to_json(comment))
    else
      {:error, %Ecto.Changeset{} = cs} ->
        conn
        |> put_status(:unprocessable_entity)
        |> json(%{errors: Ecto.Changeset.traverse_errors(cs, fn {msg, _opts} -> msg end)})

      {:error, reason} ->
        conn |> put_status(:bad_request) |> json(%{error: inspect(reason)})
    end
  end

  def bulk(conn, %{"comments" => list}) when is_list(list) do
    case Repo.transaction(fn ->
           list
           |> Enum.map(&cast_and_validate!/1)
           |> Enum.map(&Repo.insert!(Comment.changeset(%Comment{}, &1)))
         end) do
      {:ok, inserted} -> json(conn, %{inserted: Enum.map(inserted, &to_json/1)})
      {:error, reason} -> conn |> put_status(:unprocessable_entity) |> json(%{error: inspect(reason)})
    end
  end

  def bulk(conn, _), do: conn |> put_status(:bad_request) |> json(%{error: "expected { comments: [...] }"})

  defp cast_and_validate(params) do
    with :ok <- ensure_fields(params, ~w[id post_id author body]a) do
      {:ok,
       %{
         id: parse_uuid(params["id"]) || Ecto.UUID.generate(),
         post_id: to_string(params["post_id"]),
         author: to_string(params["author"]),
         body: to_string(params["body"])
       }}
    end
  rescue
    e -> {:error, e}
  end

  defp cast_and_validate!(params) do
    {:ok, attrs} = cast_and_validate(params)
    attrs
  end

  defp ensure_fields(params, required) do
    missing =
      required
      |> Enum.map(&Atom.to_string/1)
      |> Enum.reject(&Map.has_key?(params, &1))

    if missing == [], do: :ok, else: raise(ArgumentError, message: "missing fields: #{Enum.join(missing, ", ")}")
  end

  defp parse_uuid(nil), do: nil
  defp parse_uuid(s) do
    case Ecto.UUID.cast(s) do
      {:ok, uuid} -> uuid
      :error -> raise ArgumentError, message: "invalid UUID"
    end
  end

  defp to_json(%Comment{} = c) do
    %{
      id: c.id,
      post_id: c.post_id,
      author: c.author,
      body: c.body,
      created_at: c.inserted_at
    }
  end
end
