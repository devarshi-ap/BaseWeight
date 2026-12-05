/*
Inject the repository into this @Service class using constructor injection to perform database operations
*/

package io.github.devarshi_ap.baseweight_api.user;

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

    /*
    getByGoogleSub(String googleSub), which returns the User or throws if none exists, e.g. when a session still references a deleted account.
    Mark it @Transactional(readOnly = true). That tells Spring and Hibernate no writes will happen, which skips dirty checking and documents the intent. */

    @Transactional(readOnly=true)
    public User getByGoogleSub(String googleSub) {
        return userRepository.findByGoogleSub(googleSub)
            .orElseThrow(() -> new UserNotFoundException(googleSub));
    }
}
