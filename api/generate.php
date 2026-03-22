<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

$level = isset($_GET['level']) ? $_GET['level'] : 'easy';

switch ($level) {
    case 'medium':
        $maxNum = 10;
        $allowImproper = false;
        break;
    case 'hard':
        $maxNum = 12;
        $allowImproper = true;
        break;
    default:
        $maxNum = 5;
        $allowImproper = false;
        break;
}

$a = rand(1, $maxNum);
$b = rand(1, $maxNum);
$c = rand(1, $maxNum);
$d = rand(1, $maxNum);

if ($allowImproper) {
    $a = rand(1, $maxNum * 2);
    $c = rand(1, $maxNum * 2);
}

echo json_encode(array('a' => $a, 'b' => $b, 'c' => $c, 'd' => $d));
?>
