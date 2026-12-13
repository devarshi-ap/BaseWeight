// System Entity: Maps to the systems table

package io.github.devarshi_ap.baseweight_api.catalog;

import org.hibernate.annotations.Immutable;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity 
@Immutable
@Table (name="systems")
public class SystemEntity {
    // fields: bigint id, text name, int packing_order
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name="name", nullable=false)
    private String name;

    @Column(name="packing_order", nullable=false)
    private Integer packingOrder;

    // 1. Required no-argument constructor for JPA
    protected SystemEntity() {
    }

    // 2. public Constructor not needed since systems only come from seed migrations

    // 3. Getters (dont need to change name/packing_order so no Setters)
    public Long getId() { return this.id; }
    
    public String getName() { return this.name; }

    public Integer getPackingOrder() { return this.packingOrder; }
}
