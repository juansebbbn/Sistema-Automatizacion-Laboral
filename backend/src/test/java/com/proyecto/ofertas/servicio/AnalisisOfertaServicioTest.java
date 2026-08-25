package com.proyecto.ofertas.servicio;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import com.proyecto.claude.cliente.AnthropicCliente;
import com.proyecto.ofertas.dto.AnalisisOfertaClaude;
import com.proyecto.ofertas.dto.AnalizarOfertaSolicitud;
import com.proyecto.onboarding.servicio.PerfilMarcaPersonalServicio;
import com.proyecto.onboarding.dto.PerfilMarcaPersonalRespuesta;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.client.RestClient;

@ExtendWith(MockitoExtension.class)
class AnalisisOfertaServicioTest {

    @Mock
    private PerfilMarcaPersonalServicio perfilServicio;

    @Mock
    private AnthropicCliente anthropicCliente;

    private static PerfilMarcaPersonalRespuesta perfilDePrueba() {
        return new PerfilMarcaPersonalRespuesta(
                UUID.randomUUID(), "Buscar empleo activamente", "Backend Engineer",
                List.of("Fintech"), "remoto", "Buenos Aires", List.of("AR"), List.of("latam"),
                null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, 0,
                OffsetDateTime.now());
    }

    private AnalisisOfertaServicio servicioConCliente() {
        return new AnalisisOfertaServicio(perfilServicio, anthropicCliente, RestClient.builder());
    }

    @Test
    void analizar_conTextoPegado_loUsaDirectoSinFetch() {
        when(perfilServicio.obtener()).thenReturn(perfilDePrueba());
        when(anthropicCliente.generarJson(anyString(), anyString(), eq(AnalisisOfertaClaude.class)))
                .thenReturn(new AnalisisOfertaClaude(80, "mensaje", "email_directo", "rrhh@empresa.com", "escribile directo"));

        var respuesta = servicioConCliente().analizar(new AnalizarOfertaSolicitud("texto pegado de la oferta", null));

        assertThat(respuesta.scoreCompatibilidad()).isEqualTo(80);
        assertThat(respuesta.tipoContacto()).isEqualTo("email_directo");
    }

    @Test
    void analizar_conLinkDeLinkedin_rechazaSinLlamarAClaude() {
        assertThatThrownBy(() -> servicioConCliente().analizar(
                new AnalizarOfertaSolicitud(null, "https://www.linkedin.com/jobs/view/12345")))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("LinkedIn");

        org.mockito.Mockito.verifyNoInteractions(anthropicCliente);
    }

    @Test
    void analizar_sinTextoNiUrl_lanzaExcepcion() {
        assertThatThrownBy(() -> servicioConCliente().analizar(new AnalizarOfertaSolicitud(null, null)))
                .isInstanceOf(IllegalArgumentException.class);
    }
}
