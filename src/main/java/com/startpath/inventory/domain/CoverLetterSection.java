package com.startpath.inventory.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "cover_letter_sections", uniqueConstraints = @UniqueConstraint(columnNames = {"cover_letter_id", "sort_order"}))
public class CoverLetterSection {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY) @JoinColumn(name = "cover_letter_id") private CoverLetter coverLetter;
    @Column(nullable = false, length = 200) private String prompt;
    @Column(nullable = false, columnDefinition = "text") private String content;
    @Column(name = "sort_order", nullable = false) private int sortOrder;

    protected CoverLetterSection() {}

    public CoverLetterSection(String prompt, String content, int sortOrder) {
        this.prompt = prompt;
        this.content = content;
        this.sortOrder = sortOrder;
    }

    public void attach(CoverLetter coverLetter) { this.coverLetter = coverLetter; }
    public Long getId() { return id; }
    public String getPrompt() { return prompt; }
    public String getContent() { return content; }
    public int getSortOrder() { return sortOrder; }
}
