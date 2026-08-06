package com.startpath.inventory.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "members", uniqueConstraints = @UniqueConstraint(columnNames = {"provider", "provider_id"}))
public class Member {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false) private String provider;
    @Column(name = "provider_id", nullable = false) private String providerId;
    @Column(nullable = false) private String email;
    @Column(name = "created_at", nullable = false) private Instant createdAt = Instant.now();
    protected Member() {}
    public Member(String provider, String providerId, String email) { this.provider = provider; this.providerId = providerId; this.email = email; }
    public Long getId() { return id; }
    public String getProvider() { return provider; }
    public String getProviderId() { return providerId; }
    public String getEmail() { return email; }
}
