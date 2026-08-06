package com.startpath.inventory.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "cover_letters")
public class CoverLetter {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @OneToOne(optional = false, fetch = FetchType.LAZY) @JoinColumn(name = "profile_id", unique = true) private Profile profile;
    @Column(nullable = false, length = 100) private String title = "자기소개서";
    @Column(nullable = false) private Instant updatedAt = Instant.now();
    @OneToMany(mappedBy = "coverLetter", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sortOrder asc") private List<CoverLetterSection> sections = new ArrayList<>();

    protected CoverLetter() {}

    public CoverLetter(Profile profile) { this.profile = profile; }

    public void update(String title, List<CoverLetterSection> replacements) {
        this.title = title;
        sections.clear();
        replacements.forEach(section -> {
            section.attach(this);
            sections.add(section);
        });
        updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public Instant getUpdatedAt() { return updatedAt; }
    public List<CoverLetterSection> getSections() { return sections; }
}
