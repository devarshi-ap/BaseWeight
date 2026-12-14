/*
Create an interface extending JpaRepository, passing the User entity class and primary key type as generic arguments
*/

package io.github.devarshi_ap.baseweight_api.user;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;


interface UserRepository extends JpaRepository<User, UUID>{
    Optional<User> findByGoogleSub(String googleSub);
}
