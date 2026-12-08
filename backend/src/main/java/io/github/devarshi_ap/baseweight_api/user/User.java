package io.github.devarshi_ap.baseweight_api.user;

import java.time.Instant;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;



@Entity 
@Table(name="users")
public class User {
    // fields: uuid id, varchar googleSub, varchar email, text name, varchar unit_pref, timestamptz created_at, timestamptz updated_at

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name="google_sub", nullable=false, unique=true, length=255)
    private String googleSub;

    @Column(name="email", nullable=false, length=255)
    private String email;

    @Column(name="name", nullable=false)
    private String name;

    @Column(name="unit_pref", nullable=false)
    private UnitPreference unitPref;

    @CreationTimestamp
    @Column(name="created_at", nullable=false, updatable=false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;


    // 1. Required no-argument constructor for JPA
    protected User() {
    }

    // 2. Constructor for creating new instances in your application
    public User(String googleSub, String email, String name, UnitPreference unitPref) {
        // id/createdAt/updatedAt are exempted from constructor because Hiberate populates it itself
        this.googleSub = googleSub;
        this.email = email;
        this.name = name;
        this.unitPref = unitPref;
    }

    // 3. Getters & Setters
    public UUID getId() { return this.id; }

    public String getGoogleSub() { return this.googleSub; } // no need for setter

    public String getEmail() { return this.email; }
    public void setEmail(String email) { this.email = email; }

    public String getName() { return this.name; }
    public void setName(String name) { this.name = name; }

    public UnitPreference getUnitPref() { return this.unitPref; }
    public void setUnitPref(UnitPreference unitPref) { this.unitPref = unitPref; }

    public Instant getCreatedAt() { return this.createdAt; }

    public Instant getUpdatedAt() { return this.updatedAt; }
}
