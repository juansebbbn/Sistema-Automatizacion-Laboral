-- Pedido del usuario (26/08/2026): sacar el research automático con IA del módulo "Empresas" —
-- nunca llegó a probarse contra la API real en este entorno — y los campos de identidad legal/
-- financiera (razón social como término formal, CUIT, facturación estimada) que no hacen falta
-- para un tracker liviano estilo Excel, igual al resto de los trackers (contactos, candidaturas,
-- contenido). "razón social" pasa a llamarse simplemente "nombre", mismo criterio que el campo
-- "empresa" de tracker_contactos/candidaturas (texto libre, sin pretensión de dato legal).
drop table if exists empresas_research_snapshots;

alter table empresas rename column razon_social to nombre;
alter table empresas drop column cuit;
alter table empresas drop column facturacion_estimada;
alter table empresas drop column fecha_ultimo_research;
