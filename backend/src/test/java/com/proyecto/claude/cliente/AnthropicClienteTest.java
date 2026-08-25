package com.proyecto.claude.cliente;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.proyecto.config.PropiedadesAnthropic;
import org.junit.jupiter.api.Test;
import org.springframework.web.client.RestClient;
import com.proyecto.claude.excepcion.ClaudeNoConfiguradoExcepcion;

/**
 * Sin ANTHROPIC_API_KEY en este entorno no se puede probar la llamada real a la API (ver
 * PROGRESO.md) — este test cubre la lógica que sí es verificable sin red: el fail-fast cuando
 * falta la API key, y la extracción de JSON cuando Claude lo envuelve en un bloque markdown.
 */
class AnthropicClienteTest {

    @Test
    void generarTexto_sinApiKeyConfigurada_lanzaClaudeNoConfiguradoExcepcion() {
        PropiedadesAnthropic propiedadesSinKey = new PropiedadesAnthropic("", "claude-sonnet-5", 1024);
        AnthropicCliente cliente = new AnthropicCliente(RestClient.builder(), propiedadesSinKey, new ObjectMapper());

        assertThatThrownBy(() -> cliente.generarTexto("sistema", "usuario"))
                .isInstanceOf(ClaudeNoConfiguradoExcepcion.class);
    }

    @Test
    void extraerJson_conTextoPlano_loDevuelveTalCual() {
        String json = "{\"estado\":\"ok\"}";

        assertThat(AnthropicCliente.extraerJson(json)).isEqualTo(json);
    }

    @Test
    void extraerJson_envueltoEnBloqueMarkdown_loLimpia() {
        String envuelto = "```json\n{\"estado\":\"ok\"}\n```";

        assertThat(AnthropicCliente.extraerJson(envuelto)).isEqualTo("{\"estado\":\"ok\"}");
    }

    @Test
    void extraerJson_conEspaciosAlrededor_losRecorta() {
        String conEspacios = "  \n{\"estado\":\"ok\"}\n  ";

        assertThat(AnthropicCliente.extraerJson(conEspacios)).isEqualTo("{\"estado\":\"ok\"}");
    }
}
