create table members (
    id bigserial primary key, provider varchar(40) not null, provider_id varchar(255) not null,
    email varchar(255) not null, created_at timestamptz not null, unique(provider, provider_id)
);
create table profiles (
    id bigserial primary key, member_id bigint not null unique references members(id) on delete cascade,
    name varchar(30) not null, character_key varchar(30) not null, grade integer not null,
    goals varchar(500), updated_at timestamptz not null
);
create table inventory_items (
    id bigserial primary key, profile_id bigint not null references profiles(id) on delete cascade,
    type varchar(30) not null, title varchar(40) not null, icon varchar(60) not null,
    enhancement integer not null, content text not null, slot_order integer not null,
    unique(profile_id, slot_order)
);
create index idx_inventory_profile on inventory_items(profile_id);
