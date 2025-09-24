defmodule Server.Repo.Migrations.CreateComments do
  use Ecto.Migration

  def change do
    execute "CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";", ""

    create table(:comments, primary_key: false) do
      add :id, :uuid, primary_key: true
      add :post_id, :text, null: false
      add :author, :text, null: false
      add :body, :text, null: false
      add :inserted_at, :utc_datetime_usec, null: false, default: fragment("now()")
    end

    create index(:comments, [:post_id])
    create index(:comments, [:inserted_at])
  end
end

