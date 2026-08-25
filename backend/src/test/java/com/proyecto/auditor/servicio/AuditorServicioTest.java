package com.proyecto.auditor.servicio;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.proyecto.auditor.dto.AuditoriaSolicitud;
import com.proyecto.auditor.dto.EvaluacionClaude;
import com.proyecto.auth.servicio.ContextoUsuarioActual;
import com.proyecto.claude.cliente.AnthropicCliente;
import com.proyecto.onboarding.excepcion.PerfilInexistenteExcepcion;
import com.proyecto.onboarding.servicio.PerfilMarcaPersonalServicio;
import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import java.time.OffsetDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import com.proyecto.auditor.repositorio.AuditoriaPerfilRepository;

@ExtendWith(MockitoExtension.class)
class AuditorServicioTest {

    @Mock
    private AuditoriaPerfilRepository repositorio;

    @Mock
    private PerfilMarcaPersonalServicio perfilServicio;

    @Mock
    private AnthropicCliente anthropicCliente;

    @Mock
    private ContextoUsuarioActual contextoUsuarioActual;

    @InjectMocks
    private AuditorServicio servicio;

    private static PerfilMarcaPersonalRespuesta perfilDePrueba() {
        return new PerfilMarcaPersonalRespuesta(
                java.util.UUID.randomUUID(), "Buscar empleo activamente", "Backend Engineer",
                List.of("Fintech"), "remoto", "Buenos Aires", List.of("AR"), List.of("latam"),
                "Ingeniero backend", List.of("Java"), "tecnico", null, "no hablar de política",
                null, null, null, null, null, null, null, null, null, null, null, 1, OffsetDateTime.now());
    }

    @Test
    void auditar_conPerfilExistente_persisteLaEvaluacionDeClaude() {
        when(perfilServicio.obtener()).thenReturn(perfilDePrueba());
        when(anthropicCliente.generarJson(anyString(), anyString(), eq(EvaluacionClaude.class)))
                .thenReturn(new EvaluacionClaude("ajuste_sugerido", "Full Stack Engineer | Java · Spring Boot", "Falta stack en el headline."));
        when(repositorio.save(any())).thenAnswer(invocacion -> invocacion.getArgument(0));

        var respuesta = servicio.auditar(new AuditoriaSolicitud("linkedin", "headline", "Crafting Scalable Backend Architectures"));

        assertThat(respuesta.estado()).isEqualTo("ajuste_sugerido");
        assertThat(respuesta.sugerencia()).contains("Java");
        verify(repositorio).save(any());
    }

    @Test
    void auditar_elPromptDeSistemaIncluyeLaLineaRojaDelPerfil() {
        when(perfilServicio.obtener()).thenReturn(perfilDePrueba());
        when(anthropicCliente.generarJson(anyString(), anyString(), eq(EvaluacionClaude.class)))
                .thenReturn(new EvaluacionClaude("ok", null, "Está bien así."));
        when(repositorio.save(any())).thenAnswer(invocacion -> invocacion.getArgument(0));

        servicio.auditar(new AuditoriaSolicitud("linkedin", "about", "texto actual"));

        var capturadorSistema = org.mockito.ArgumentCaptor.forClass(String.class);
        verify(anthropicCliente).generarJson(capturadorSistema.capture(), anyString(), eq(EvaluacionClaude.class));
        assertThat(capturadorSistema.getValue())
                .as("el prompt de sistema debe llevar el perfil de marca personal para que la sugerencia sea coherente")
                .contains("no hablar de política");
    }

    @Test
    void auditar_sinPerfilCreado_noLlamaAClaudeYPropagaLaExcepcion() {
        when(perfilServicio.obtener()).thenThrow(new PerfilInexistenteExcepcion("sin onboarding"));

        assertThatThrownBy(() -> servicio.auditar(new AuditoriaSolicitud("linkedin", "headline", "algo")))
                .isInstanceOf(PerfilInexistenteExcepcion.class);

        org.mockito.Mockito.verifyNoInteractions(anthropicCliente);
    }
}
