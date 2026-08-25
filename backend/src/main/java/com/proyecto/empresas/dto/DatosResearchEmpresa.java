package com.proyecto.empresas.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

/** Schema exacto que se le exige a Claude en el research — ver EmpresaResearchEjecutor.PROMPT_SISTEMA. */
@JsonIgnoreProperties(ignoreUnknown = true)
public record DatosResearchEmpresa(
        CampoResearch razonSocial,
        CampoResearch rubro,
        CampoResearch tamanioEstimado,
        CampoResearch ubicacion,
        CampoResearch facturacionEstimada,
        CampoResearch empleadosEstimado,
        CampoResearch sitioWeb,
        CampoResearch linkedinUrl,
        List<NoticiaResearch> noticiasRecientes,
        List<ContactoSugeridoResearch> contactosSugeridos
) {
}
