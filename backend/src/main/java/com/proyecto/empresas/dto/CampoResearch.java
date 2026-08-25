package com.proyecto.empresas.dto;

/**
 * Un dato investigado con su procedencia — "valor"/"fuente"/"confianza" quedan en null si Claude
 * no lo encontró explícitamente en ninguna fuente (regla anti-alucinación del research, ver
 * EmpresaResearchEjecutor). "confianza" es "alta" | "media" | null, nunca inventado a partir de
 * "sin dato".
 */
public record CampoResearch(String valor, String fuente, String confianza) {
}
