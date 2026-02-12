# 04 - AUTHENTICATION & SECURITY

> **Ref**: IDEA.MD Section 3 & 5
> **Stack**: Spring Security 6.x + JWT (jjwt 0.12.x)
> **Strategy**: Stateless JWT authentication, role-based access control

---

## Section 1: Security Architecture

```
Request Flow:
┌──────────┐     ┌─────────────────┐     ┌──────────────┐     ┌────────────┐
│  Client  │────▶│ JwtAuthFilter   │────▶│ SecurityChain│────▶│ Controller │
│          │     │ (OncePerReq)    │     │ (Auth Check) │     │            │
└──────────┘     └────────┬────────┘     └──────────────┘     └────────────┘
                          │
                ┌─────────▼─────────┐
                │ JwtTokenProvider  │
                │ - validate token  │
                │ - extract claims  │
                └───────────────────┘
```

**Public endpoints** (no token required):
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/register`
- `GET /api/v1/subjects` (public catalog)
- `GET /swagger-ui/**`, `/v3/api-docs/**`

**Authenticated endpoints** (valid JWT required):
- `GET /api/v1/user/**`
- `GET /api/v1/exams/**`
- `POST /api/v1/exams/*/start`
- `POST /api/v1/sessions/**`
- `GET /api/v1/analytics/**`

**Admin-only endpoints** (JWT + role=ADMIN):
- `POST/PUT/DELETE /api/v1/admin/**`

---

## Section 2: JWT Token Provider

**File**: `src/main/java/com/tsamaster/modules/auth/security/JwtTokenProvider.java`

```java
package com.tsamaster.modules.auth.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Component
public class JwtTokenProvider {

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    @Value("${app.jwt.expiration-ms}")
    private long jwtExpirationMs;

    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
    }

    public String generateToken(Long userId, String username, String role) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtExpirationMs);

        return Jwts.builder()
                .subject(userId.toString())
                .claim("username", username)
                .claim("role", role)
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(getSigningKey())
                .compact();
    }

    public Long getUserIdFromToken(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
        return Long.parseLong(claims.getSubject());
    }

    public String getRoleFromToken(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
        return claims.get("role", String.class);
    }

    public boolean validateToken(String token) {
        try {
            Jwts.parser().verifyWith(getSigningKey()).build().parseSignedClaims(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }
}
```

---

## Section 3: JWT Authentication Filter

**File**: `src/main/java/com/tsamaster/modules/auth/security/JwtAuthenticationFilter.java`

```java
package com.tsamaster.modules.auth.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider tokenProvider;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                     HttpServletResponse response,
                                     FilterChain filterChain) throws ServletException, IOException {
        String token = extractTokenFromHeader(request);

        if (StringUtils.hasText(token) && tokenProvider.validateToken(token)) {
            Long userId = tokenProvider.getUserIdFromToken(token);
            String role = tokenProvider.getRoleFromToken(token);

            var authorities = List.of(new SimpleGrantedAuthority("ROLE_" + role));
            var authentication = new UsernamePasswordAuthenticationToken(userId, null, authorities);
            SecurityContextHolder.getContext().setAuthentication(authentication);
        }

        filterChain.doFilter(request, response);
    }

    private String extractTokenFromHeader(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}
```

---

## Section 4: Security Configuration

**File**: `src/main/java/com/tsamaster/config/SecurityConfig.java`

```java
package com.tsamaster.config;

import com.tsamaster.modules.auth.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .authorizeHttpRequests(auth -> auth
                // Public endpoints
                .requestMatchers("/api/v1/auth/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/subjects/**").permitAll()
                .requestMatchers("/swagger-ui/**", "/v3/api-docs/**").permitAll()
                .requestMatchers("/actuator/health").permitAll()

                // Admin endpoints
                .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")

                // All other endpoints require authentication
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }
}
```

---

## Section 5: Auth Service Implementation

**File**: `src/main/java/com/tsamaster/modules/auth/service/AuthService.java`

```java
package com.tsamaster.modules.auth.service;

import com.tsamaster.modules.auth.dto.*;
import com.tsamaster.modules.auth.security.JwtTokenProvider;
import com.tsamaster.modules.common.exception.BusinessException;
import com.tsamaster.modules.user.entity.User;
import com.tsamaster.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    @Transactional
    public RegisterResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BusinessException("Username already exists");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BusinessException("Email already exists");
        }

        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .build();

        user = userRepository.save(user);

        return RegisterResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .build();
    }

    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsernameOrEmail())
                .or(() -> userRepository.findByEmail(request.getUsernameOrEmail()))
                .orElseThrow(() -> new BusinessException("Invalid credentials"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BusinessException("Invalid credentials");
        }

        if (!user.getIsActive()) {
            throw new BusinessException("Account is disabled");
        }

        String token = tokenProvider.generateToken(
            user.getId(), user.getUsername(), user.getRole().name()
        );

        return LoginResponse.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .expiresIn(86400)
                .user(LoginResponse.UserInfo.builder()
                    .id(user.getId())
                    .username(user.getUsername())
                    .email(user.getEmail())
                    .role(user.getRole().name())
                    .subscriptionType(user.getSubscriptionType().name())
                    .build())
                .build();
    }
}
```

---

## Section 6: Auth DTOs

**File**: `src/main/java/com/tsamaster/modules/auth/dto/RegisterRequest.java`
```java
@Getter @Setter
public class RegisterRequest {
    @NotBlank @Size(min = 3, max = 50)
    @Pattern(regexp = "^[a-zA-Z0-9_]+$", message = "Username must be alphanumeric")
    private String username;

    @NotBlank @Email
    private String email;

    @NotBlank @Size(min = 8, max = 100)
    private String password;

    @Size(max = 100)
    private String fullName;
}
```

**File**: `src/main/java/com/tsamaster/modules/auth/dto/LoginRequest.java`
```java
@Getter @Setter
public class LoginRequest {
    @NotBlank
    private String usernameOrEmail;

    @NotBlank
    private String password;
}
```

**File**: `src/main/java/com/tsamaster/modules/auth/dto/LoginResponse.java`
```java
@Getter @Setter @Builder
public class LoginResponse {
    private String accessToken;
    private String tokenType;
    private long expiresIn;
    private UserInfo user;

    @Getter @Setter @Builder
    public static class UserInfo {
        private Long id;
        private String username;
        private String email;
        private String role;
        private String subscriptionType;
    }
}
```

**File**: `src/main/java/com/tsamaster/modules/auth/dto/RegisterResponse.java`
```java
@Getter @Setter @Builder
public class RegisterResponse {
    private Long id;
    private String username;
    private String email;
}
```

---

## Section 7: Auth Controller

**File**: `src/main/java/com/tsamaster/modules/auth/controller/AuthController.java`

```java
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<RegisterResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ApiResponse.ok("Registration successful", authService.register(request));
    }

    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ApiResponse.ok(authService.login(request));
    }
}
```

---

## Section 8: Utility - Get Current User

Create a helper to extract the authenticated user from SecurityContext:

**File**: `src/main/java/com/tsamaster/modules/auth/security/SecurityUtils.java`

```java
package com.tsamaster.modules.auth.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {}

    /**
     * Get the current authenticated user's ID from SecurityContext.
     * Returns null if not authenticated.
     */
    public static Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof Long userId) {
            return userId;
        }
        return null;
    }

    /**
     * Check if the current user has ADMIN role.
     */
    public static boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }
}
```

---

## Section 9: CORS Configuration

**File**: `src/main/java/com/tsamaster/config/CorsConfig.java`

```java
@Configuration
public class CorsConfig implements WebMvcConfigurer {

    @Value("${app.cors.allowed-origins}")
    private String allowedOrigins;

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(allowedOrigins.split(","))
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true)
                .maxAge(3600);
    }
}
```

---

## Section 10: Agent Implementation Steps

1. Add `jjwt` dependencies to `pom.xml`:
   ```xml
   <dependency>
       <groupId>io.jsonwebtoken</groupId>
       <artifactId>jjwt-api</artifactId>
       <version>0.12.5</version>
   </dependency>
   <dependency>
       <groupId>io.jsonwebtoken</groupId>
       <artifactId>jjwt-impl</artifactId>
       <version>0.12.5</version>
       <scope>runtime</scope>
   </dependency>
   <dependency>
       <groupId>io.jsonwebtoken</groupId>
       <artifactId>jjwt-jackson</artifactId>
       <version>0.12.5</version>
       <scope>runtime</scope>
   </dependency>
   ```
2. Create `JwtTokenProvider.java`.
3. Create `JwtAuthenticationFilter.java`.
4. Create `SecurityConfig.java`.
5. Create `CorsConfig.java`.
6. Create `SecurityUtils.java`.
7. Create all Auth DTOs.
8. Create `AuthService.java`.
9. Create `AuthController.java`.
10. Test: POST to `/api/v1/auth/register` then `/api/v1/auth/login`.
11. Test: Use returned token in `Authorization: Bearer <token>` header for protected endpoints.
12. Write unit test for `AuthService` (mock repository, verify BCrypt, verify JWT generation).
