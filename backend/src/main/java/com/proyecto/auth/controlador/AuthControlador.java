package com.proyecto.auth.controlador;

import com.proyecto.auth.dto.LoginRequest;
import com.proyecto.auth.dto.LoginResponse;
import com.proyecto.auth.dto.RegistroRequest;
import com.proyecto.auth.dto.UsuarioActualResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.proyecto.auth.servicio.JwtServicio;
import com.proyecto.auth.repositorio.UsuarioRepository;
import com.proyecto.auth.servicio.ContextoUsuarioActual;
import com.proyecto.auth.excepcion.EmailYaRegistradoExcepcion;
import com.proyecto.auth.modelo.Usuario;

/**
 * Autenticación de la app (CAMBIOS.md, pedido 19/08/2026: la app pasó a ser multi-usuario —
 * cualquiera puede registrarse, sin invitación ni aprobación manual, ya que no hay datos
 * compartidos entre usuarios que proteger de un alta abierta).
 */
@RestController
@RequestMapping("/api/auth")
@Tag(name = "Autenticación")
public class AuthControlador {

    private final AuthenticationManager authenticationManager;
    private final JwtServicio jwtServicio;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final ContextoUsuarioActual contextoUsuarioActual;

    public AuthControlador(AuthenticationManager authenticationManager, JwtServicio jwtServicio,
                            UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder,
                            ContextoUsuarioActual contextoUsuarioActual) {
        this.authenticationManager = authenticationManager;
        this.jwtServicio = jwtServicio;
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.contextoUsuarioActual = contextoUsuarioActual;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.email(), request.password()));
        } catch (BadCredentialsException excepcion) {
            return ResponseEntity.status(401).build();
        }

        String token = jwtServicio.generarToken(request.email());
        return ResponseEntity.ok(new LoginResponse(token));
    }

    /** Registra un usuario nuevo y devuelve un JWT (auto-login), igual que /login, para no obligar a un segundo paso. */
    @PostMapping("/registro")
    public ResponseEntity<LoginResponse> registro(@Valid @RequestBody RegistroRequest request) {
        if (usuarioRepository.findByEmail(request.email()).isPresent()) {
            throw new EmailYaRegistradoExcepcion("Ya existe una cuenta con el email " + request.email() + ".");
        }

        Usuario usuario = new Usuario(request.email(), passwordEncoder.encode(request.password()));
        usuarioRepository.save(usuario);

        String token = jwtServicio.generarToken(usuario.getEmail());
        return ResponseEntity.ok(new LoginResponse(token));
    }

    /** Datos de la cuenta del usuario autenticado, para la página "Mi cuenta" del frontend. */
    @GetMapping("/yo")
    public UsuarioActualResponse yo() {
        Usuario usuario = contextoUsuarioActual.usuarioActual();
        return new UsuarioActualResponse(usuario.getEmail(), usuario.getCreadoEn());
    }
}
