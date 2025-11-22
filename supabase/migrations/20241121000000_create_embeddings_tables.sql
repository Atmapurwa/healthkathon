-- Enable pgvector extension
create extension if not exists vector;

-- Create resources table
create table if not exists resources (
  id text primary key,
  content text not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create embeddings table
create table if not exists embeddings (
  id text primary key,
  resource_id text references resources(id) on delete cascade,
  content text not null,
  embedding vector(1536) not null
);

-- Create index for vector similarity search using HNSW
create index if not exists embeddings_embedding_idx 
  on embeddings 
  using hnsw (embedding vector_cosine_ops);

-- Create updated_at trigger for resources
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_resources_updated_at
  before update on resources
  for each row
  execute function update_updated_at_column();

-- Create function for vector similarity search
create or replace function match_embeddings(
  query_embedding vector(1536),
  match_threshold float default 0.5,
  match_count int default 4
)
returns table (
  id text,
  resource_id text,
  content text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    embeddings.id,
    embeddings.resource_id,
    embeddings.content,
    1 - (embeddings.embedding <=> query_embedding) as similarity
  from embeddings
  where 1 - (embeddings.embedding <=> query_embedding) > match_threshold
  order by embeddings.embedding <=> query_embedding
  limit match_count;
end;
$$;
