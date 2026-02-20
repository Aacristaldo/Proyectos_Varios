<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/db.php';

function ingresos_create(array $p): int {
  $sql = "INSERT INTO ingresos
    (nombre, apellido, cedula, telefono, empresa, contacto_interno, motivo, observaciones,
     area, porteria, aprueba, epi_casco, epi_chaleco, epi_zapatos, epi_indumentaria,
     tipo, fecha_hora)
    VALUES
    (:nombre, :apellido, :cedula, :telefono, :empresa, :contacto_interno, :motivo, :observaciones,
     :area, :porteria, :aprueba, :epi_casco, :epi_chaleco, :epi_zapatos, :epi_indumentaria,
     :tipo, :fecha_hora)";

  $stmt = db()->prepare($sql);
  $stmt->execute([
    ':nombre' => $p['nombre'],
    ':apellido' => $p['apellido'],
    ':cedula' => $p['cedula'],
    ':telefono' => $p['telefono'] ?? null,
    ':empresa' => $p['empresa'] ?? null,
    ':contacto_interno' => $p['contacto_interno'] ?? null,
    ':motivo' => $p['motivo'] ?? null,
    ':observaciones' => $p['observaciones'] ?? null,
    ':area' => $p['area'] ?? null,
    ':porteria' => $p['porteria'] ?? null,
    ':aprueba' => $p['aprueba'] ?? null,
    ':epi_casco' => !empty($p['epi_casco']) ? 1 : 0,
    ':epi_chaleco' => !empty($p['epi_chaleco']) ? 1 : 0,
    ':epi_zapatos' => !empty($p['epi_zapatos']) ? 1 : 0,
    ':epi_indumentaria' => !empty($p['epi_indumentaria']) ? 1 : 0,
    ':tipo' => $p['tipo'], // 'Entrada' o 'Salida'
    ':fecha_hora' => $p['fecha_hora'], // 'YYYY-MM-DD HH:MM:SS' o ISO
  ]);

  return (int)db()->lastInsertId();
}

function ingresos_list_en_planta(array $filters = []): array {
  $where = "WHERE estado = 'EN_PLANTA'";
  $params = [];

  if (!empty($filters['empresa'])) {
    $where .= " AND empresa = :empresa";
    $params[':empresa'] = $filters['empresa'];
  }
  if (!empty($filters['area'])) {
    $where .= " AND area = :area";
    $params[':area'] = $filters['area'];
  }

  $sql = "SELECT id, nombre, apellido, empresa, area, porteria, estado,
                 DATE_FORMAT(fecha_hora, '%H:%i') as hora_entrada
          FROM ingresos
          $where
          ORDER BY fecha_hora DESC
          LIMIT 200";

  $stmt = db()->prepare($sql);
  $stmt->execute($params);
  return $stmt->fetchAll();
}
