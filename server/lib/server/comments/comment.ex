defmodule Server.Comments.Comment do
  use Ecto.Schema
  import Ecto.Changeset

  @primary_key {:id, :binary_id, autogenerate: false}
  @derive {Jason.Encoder, only: [:id, :post_id, :author, :body, :inserted_at]}
  schema "comments" do
    field :post_id, :string
    field :author, :string
    field :body, :string
    timestamps(type: :utc_datetime_usec, inserted_at: :inserted_at, updated_at: false)
  end

  def changeset(comment, attrs) do
    comment
    |> cast(attrs, [:id, :post_id, :author, :body])
    |> validate_required([:id, :post_id, :author, :body])
  end
end

