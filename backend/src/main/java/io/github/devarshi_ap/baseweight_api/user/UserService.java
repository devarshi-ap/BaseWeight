/*
Inject the repository into this @Service class using constructor injection to perform database operations
*/

package io.github.devarshi_ap.baseweight_api.user;

import java.util.Optional;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service 
public class UserService {
    private final UserRepository userRepository;

    // constructor injection
    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional
    public User signInOrRegister(String googleSub, String email, String name) {
        return userRepository.findByGoogleSub(googleSub)
            .map(existing -> { // sign in (update email/name in case change happens)
                existing.setEmail(email);
                existing.setName(name);
                return userRepository.save(existing);
            })
            .orElseGet(() -> userRepository.save( // register
                new User(googleSub, email, name, UnitPreference.IMPERIAL) // default unit is IMPERIAL
            ));
    }

    @Transactional(readOnly=true)
    public User getByGoogleSub(String googleSub) {
        return userRepository.findByGoogleSub(googleSub)
            .orElseThrow(() -> new UserNotFoundException(googleSub));
    }

    @Transactional
    public User updateUnitPreference(String googleSub, UnitPreference unitPref) {
        User user = getByGoogleSub(googleSub); // load user
        user.setUnitPref(unitPref);
        return user;
    }
}
