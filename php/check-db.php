<?php

header('Content-Type: application/json');

$host = 'localhost';
$database = 'buddihijivis_cafe';
$username = 'root';
$password = '';
$drivers = PDO::getAvailableDrivers();

$result = [
    'php_version' => PHP_VERSION,
    'pdo_drivers' => $drivers,
    'has_mysql_driver' => in_array('mysql', $drivers, true),
    'database' => $database,
];

if (!$result['has_mysql_driver']) {
    http_response_code(500);
    $result['success'] = false;
    $result['message'] = 'PHP MySQL PDO driver is not enabled.';
    echo json_encode($result, JSON_PRETTY_PRINT);
    exit;
}

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$database;charset=utf8mb4",
        $username,
        $password,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );

    $result['success'] = true;
    $result['message'] = 'Database connection works.';
} catch (PDOException $exception) {
    http_response_code(500);
    $result['success'] = false;
    $result['message'] = $exception->getMessage();
}

echo json_encode($result, JSON_PRETTY_PRINT);
