<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$inputJSON = file_get_contents("php://input");
$input = json_decode($inputJSON, true);

$a = intval($input['a']);
$b = intval($input['b']);
$c = intval($input['c']);
$d = intval($input['d']);
$userNum = intval($input['userNumerator']);
$userDen = intval($input['userDenominator']);

$resultNumerator = $a * $d;
$resultDenominator = $b * $c;

$gcdResult = gcd(abs($resultNumerator), abs($resultDenominator));
$simplifiedNum = $resultNumerator / $gcdResult;
$simplifiedDen = $resultDenominator / $gcdResult;

$userGcd = gcd(abs($userNum), abs($userDen));
$userSimplifiedNum = $userNum / $userGcd;
$userSimplifiedDen = $userDen / $userGcd;

$isCorrect = ($userSimplifiedNum == $simplifiedNum && $userSimplifiedDen == $simplifiedDen);

$steps = array(
    array("title" => "Keep the first fraction", "detail" => "$a/$b stays the same"),
    array("title" => "Change ÷ to ×", "detail" => "Division becomes multiplication"),
    array("title" => "Flip the second fraction", "detail" => "$c/$d becomes $d/$c"),
    array("title" => "Multiply across", "detail" => "$a × $d = $resultNumerator and $b × $c = $resultDenominator"),
    array("title" => "Simplify the result", "detail" => "$resultNumerator/$resultDenominator = $simplifiedNum/$simplifiedDen")
);

echo json_encode(array(
    "correct" => $isCorrect,
    "correctNumerator" => $simplifiedNum,
    "correctDenominator" => $simplifiedDen,
    "steps" => $steps
));

function gcd($a, $b) {
    if ($b == 0) return $a;
    return gcd($b, $a % $b);
}
?>
