<?php
// Presupuesto de la calculadora -> correo a Jaime (Jorge, 11 y 13-dic-2026: «que le llegue a Jaime solo»).
//
// La calculadora (components/Calculadora.tsx) lo llama al pulsar «Enviar presupuesto a Afondo» o el
// botón de WhatsApp. Manda el desglose con el nombre, teléfono y dirección del cliente a DESTINO y guarda
// una copia en 'datos-afondo/presupuestos.jsonl' (directorio hermano del web: sobrevive al deploy y no
// se ve desde internet; ver listado.php).

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');

const DESTINO       = 'afondolimpiezadecampanas@gmail.com';
const REMITENTE     = 'web@afondolimpiezadecampanas.com';
const MAX_CUERPO    = 20000;
const MAX_LINEAS    = 20;
const MAX_POR_HORA  = 20;   // por IP: corta a un robot sin molestar a nadie de verdad

function salir(int $estado, array $cuerpo): void
{
    http_response_code($estado);
    echo json_encode($cuerpo, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function texto(mixed $v, int $max): string
{
    if (!is_string($v) || strpos($v, "\0") !== false || !preg_match('//u', $v)) return '';
    $v = trim(preg_replace('/[\r\n\t]+/u', ' ', $v));
    return mb_substr($v, 0, $max, 'UTF-8');
}

function euros(float $v): string
{
    return number_format($v, 2, ',', '.') . ' €';
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') salir(405, ['ok' => false, 'error' => 'metodo']);

$crudo = file_get_contents('php://input', false, null, 0, MAX_CUERPO + 1);
if ($crudo === false || strlen($crudo) > MAX_CUERPO) salir(413, ['ok' => false, 'error' => 'tamano']);
$d = json_decode($crudo, true);
if (!is_array($d)) salir(400, ['ok' => false, 'error' => 'json']);

$ref = texto($d['ref'] ?? '', 40);
if (!preg_match('/^AFO-\d{6}-\d{4}$/', $ref)) salir(400, ['ok' => false, 'error' => 'ref']);
$via       = ($d['via'] ?? '') === 'whatsapp' ? 'whatsapp' : 'boton';
$nombre    = texto($d['nombre'] ?? '', 120);
$telefono  = texto($d['telefono'] ?? '', 30);
$direccion = texto($d['direccion'] ?? '', 200);
$localidad = texto($d['localidad'] ?? '', 120);
$total     = $d['total'] ?? null;
if (!is_int($total) && !is_float($total)) salir(400, ['ok' => false, 'error' => 'total']);
if ($via === 'boton' && ($nombre === '' || strlen(preg_replace('/\D/', '', $telefono)) < 9)) {
    salir(400, ['ok' => false, 'error' => 'contacto']);
}

$lineas = [];
foreach (array_slice(is_array($d['lineas'] ?? null) ? $d['lineas'] : [], 0, MAX_LINEAS) as $l) {
    if (!is_array($l)) continue;
    $c = texto($l['concepto'] ?? '', 160);
    $e = $l['eur'] ?? null;
    if ($c === '' || (!is_int($e) && !is_float($e))) continue;
    $lineas[] = [$c, (float) $e];
}
if (!$lineas) salir(400, ['ok' => false, 'error' => 'lineas']);

// Límite por IP (en el directorio de datos, fuera del web)
$dir = dirname(__DIR__) . '/datos-afondo';
if (!is_dir($dir)) @mkdir($dir, 0750, true);
$ip = $_SERVER['REMOTE_ADDR'] ?? '';
$marca = $dir . '/presupuesto-ip-' . hash('sha256', $ip) . '.txt';
$ahora = time();
$antes = is_file($marca) ? array_filter(array_map('intval', file($marca) ?: []), fn ($t) => $t > $ahora - 3600) : [];
if (count($antes) >= MAX_POR_HORA) salir(429, ['ok' => false, 'error' => 'demasiados']);
$antes[] = $ahora;
@file_put_contents($marca, implode("\n", $antes), LOCK_EX);

// El mismo presupuesto (misma ref y mismos datos) no se manda dos veces
$huella = hash('sha256', json_encode([$ref, $nombre, $telefono, $direccion, $localidad, $lineas, $total]));
$registro = $dir . '/presupuestos.jsonl';
if (is_file($registro) && strpos((string) @file_get_contents($registro), $huella) !== false) {
    salir(200, ['ok' => true, 'repetido' => true]);
}

$cuerpo  = "Presupuesto de la calculadora de la web: $ref\n";
$cuerpo .= $via === 'whatsapp' ? "(el cliente ha pulsado WhatsApp: puede que te escriba también por ahí)\n\n" : "(el cliente pide que le llaméis)\n\n";
$cuerpo .= "CLIENTE\n";
$cuerpo .= "  Nombre:    " . ($nombre ?: 'no lo ha puesto') . "\n";
$cuerpo .= "  Teléfono:  " . ($telefono ?: 'no lo ha puesto') . "\n";
$cuerpo .= "  Dirección: " . ($direccion ?: 'no la ha puesto') . "\n";
$cuerpo .= "  Localidad: " . ($localidad ?: 'sin indicar') . "\n\n";
$cuerpo .= "DESGLOSE (sin IVA)\n";
foreach ($lineas as [$c, $e]) $cuerpo .= "  - $c: " . euros($e) . "\n";
$cuerpo .= "\nTOTAL ESTIMADO: " . euros((float) $total) . " + IVA\n\n";
$cuerpo .= "Es orientativo: revísalo en el sitio antes de cerrarlo con el cliente.\n";

$asunto = 'Presupuesto web ' . $ref . ' · ' . ($nombre ?: 'sin nombre') . ' · ' . euros((float) $total);
$cabeceras = implode("\r\n", [
    'From: Web Afondo <' . REMITENTE . '>',
    'Reply-To: ' . REMITENTE,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
]);
$enviado = mail(DESTINO, '=?UTF-8?B?' . base64_encode($asunto) . '?=', $cuerpo, $cabeceras, '-f' . REMITENTE);

@file_put_contents($registro, json_encode([
    'fecha' => gmdate('c'), 'huella' => $enviado ? $huella : null, 'ref' => $ref, 'via' => $via, 'enviado' => $enviado,
    'nombre' => $nombre, 'telefono' => $telefono, 'direccion' => $direccion, 'localidad' => $localidad,
    'lineas' => $lineas, 'total' => $total,
], JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX);

salir($enviado ? 200 : 502, ['ok' => $enviado]);
