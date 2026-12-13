/*
Create an interface extending JpaRepository, passing the SystemEntity entity class and primary key type as generic arguments
*/

package io.github.devarshi_ap.baseweight_api.catalog;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

interface SystemRepository extends JpaRepository<SystemEntity, Long> {
    // returns every system in packing order
    List<SystemEntity> findAllByOrderByPackingOrderAsc();
}
