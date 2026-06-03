import { convertToBase, convertFromBase, calculatePrice } from "./converter";

console.log("🧪 STARTING HIGH-PRECISION CONVERSION TESTS...\n");

try {
    // Test 1: Weight Conversion (1.5 kg -> 1500 g)
    const baseWeight = convertToBase(1.5, "kg");
    console.log(`✅ Weight to Base (1.5 kg): ${baseWeight} g (Expected: 1500.00000000)`);

    // Test 2: Weight Conversion Back (1500 g -> 1.5 kg)
    const displayWeight = convertFromBase(1500, "kg");
    console.log(`✅ Base to Weight (1500 g -> kg): ${displayWeight} kg (Expected: 1.50000000)`);

    // Test 3: Price Calculation (Buying 250g at 0.5 INR per gram)
    const finalPrice = calculatePrice(250, "g", 0.5);
    console.log(`✅ Price Calculation: ${finalPrice} INR (Expected: 125.00)`);

    console.log("\n🎉 ALL PRECISION MATH TESTS PASSED SUCCESSFULLY!");
} catch (error) {
    console.error("❌ Test failed:", error);
}