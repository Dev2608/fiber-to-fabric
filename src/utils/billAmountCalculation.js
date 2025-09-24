function calculateFinalNetAmount(
    netAmount,
    sgstRate,
    cgstRate,
    igstRate,
    tcsRate,
    tdsRate
  ) {
    try {
      // Ensure all inputs are numbers
      netAmount = parseFloat(netAmount) || 0;
      sgstRate = parseFloat(sgstRate) || 0;
      cgstRate = parseFloat(cgstRate) || 0;
      igstRate = parseFloat(igstRate) || 0;
      tcsRate = parseFloat(tcsRate) || 0;
      tdsRate = parseFloat(tdsRate) || 0;
  
      // Validate inputs to avoid NaN issues
      if ([netAmount, sgstRate, cgstRate, igstRate, tcsRate, tdsRate].some(isNaN)) {
        throw new Error("Invalid input provided.");
      }
  
      // Step 1: Calculate tax amounts (SGST, CGST, IGST)
      const sgstAmount = netAmount * (sgstRate / 100);
      const cgstAmount = netAmount * (cgstRate / 100);
      const igstAmount = netAmount * (igstRate / 100);
  
      // Step 2: Calculate TCS and TDS amounts
      const tcsAmount = netAmount * (tcsRate / 100);
      const tdsAmount = netAmount * (tdsRate / 100);
  
      // Step 3: Calculate the final net amount (including taxes and TCS/TDS)
      const finalNetAmount = netAmount + sgstAmount + cgstAmount + igstAmount + tcsAmount - tdsAmount;
  
      // Step 4: Calculate the round-off value
      const roundedNetAmount = Math.round(finalNetAmount);
      const roundOffValue = (roundedNetAmount - finalNetAmount).toFixed(2); // Difference between rounded and actual amount
  
      // Return the results
      return {
        netAmount: netAmount.toFixed(2),
        sgstAmount: sgstAmount.toFixed(2),
        cgstAmount: cgstAmount.toFixed(2),
        igstAmount: igstAmount.toFixed(2),
        tcsAmount: tcsAmount.toFixed(2),
        tdsAmount: tdsAmount.toFixed(2),
        finalNetAmount: finalNetAmount.toFixed(2),
        roundedNetAmount: roundedNetAmount.toFixed(2),
        roundOffValue: roundOffValue,
      };
    } catch (error) {
      console.error("Error in calculateFinalNetAmount:", error.message);
      return {
        netAmount: "0.00",
        sgstAmount: "0.00",
        cgstAmount: "0.00",
        igstAmount: "0.00",
        tcsAmount: "0.00",
        tdsAmount: "0.00",
        finalNetAmount: "0.00",
        roundedNetAmount: "0.00",
        roundOffValue: "0.00",
      };
    }
  }
  
module.exports = { calculateFinalNetAmount };
  