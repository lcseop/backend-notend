create table cover_letters (
    id bigserial primary key,
    profile_id bigint not null unique references profiles(id) on delete cascade,
    title varchar(100) not null,
    updated_at timestamptz not null
);

create table cover_letter_sections (
    id bigserial primary key,
    cover_letter_id bigint not null references cover_letters(id) on delete cascade,
    prompt varchar(200) not null,
    content text not null,
    sort_order integer not null,
    unique(cover_letter_id, sort_order)
);

create index idx_cover_letter_sections_cover_letter on cover_letter_sections(cover_letter_id);
