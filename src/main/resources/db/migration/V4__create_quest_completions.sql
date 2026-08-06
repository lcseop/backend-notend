create table quest_completions (
    id bigserial primary key,
    profile_id bigint not null references profiles(id) on delete cascade,
    quest_type varchar(30) not null,
    proof_sha256 varchar(64) not null unique,
    reward_experience integer not null,
    ocr_score double precision not null,
    visual_score double precision not null,
    completed_at timestamptz not null,
    unique(profile_id, quest_type)
);

create index idx_quest_completions_profile on quest_completions(profile_id);
