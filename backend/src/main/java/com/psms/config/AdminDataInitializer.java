package com.psms.config;

import com.psms.entity.User;
import com.psms.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seeds the initial admin user in MySQL on first startup using environment variables
 * when the users table is empty.
 */
@Component
public class AdminDataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminDataInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String initialAdminEmail;
    private final String initialAdminPassword;
    private final String initialAdminName;

    public AdminDataInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.initial-email:}") String initialAdminEmail,
            @Value("${app.admin.initial-password:}") String initialAdminPassword,
            @Value("${app.admin.initial-name:System Administrator}") String initialAdminName) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.initialAdminEmail = initialAdminEmail;
        this.initialAdminPassword = initialAdminPassword;
        this.initialAdminName = initialAdminName;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }

        if (initialAdminEmail == null || initialAdminEmail.isBlank()
                || initialAdminPassword == null || initialAdminPassword.isBlank()) {
            log.warn("No users exist in database, and INITIAL_ADMIN_EMAIL / INITIAL_ADMIN_PASSWORD are not set. Skipping initial admin seeding.");
            return;
        }

        String normalizedEmail = initialAdminEmail.trim().toLowerCase();
        String fullName = (initialAdminName == null || initialAdminName.isBlank())
                ? "System Administrator"
                : initialAdminName.trim();

        User admin = new User(
                fullName,
                normalizedEmail,
                passwordEncoder.encode(initialAdminPassword),
                "ROLE_ADMIN"
        );
        admin.setJobTitle("System Administrator");
        userRepository.save(admin);

        log.info("Initial admin account created for email: {}", normalizedEmail);
    }
}
