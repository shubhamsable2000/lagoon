
/**
 * Extract numbered steps from text content
 */
export function extractStepsFromText(text: string): string[] {
  const steps: string[] = [];
  
  // Try to find numbered steps (1. Step, 2. Step, etc.)
  const numberedStepPattern = /\d+\.\s+([^\n.]+(?:\.[^\n\d]+)*)/g;
  let match;
  while ((match = numberedStepPattern.exec(text)) !== null) {
    steps.push(match[0].trim());
  }
  
  // If no numbered steps found, try to find bullet points
  if (steps.length === 0) {
    const bulletStepPattern = /[•\-\*]\s+([^\n.]+(?:\.[^\n\d•\-\*]+)*)/g;
    while ((match = bulletStepPattern.exec(text)) !== null) {
      steps.push(match[0].trim());
    }
  }
  
  // If still no steps found, break by paragraphs and use those
  if (steps.length === 0) {
    // Split by double newlines or single newlines
    const paragraphs = text.split(/\n\n|\n/).filter(p => p.trim().length > 0);
    
    // Filter out disclaimers, references sections, etc.
    const filteredParagraphs = paragraphs.filter(p => {
      const lowerP = p.toLowerCase();
      return !lowerP.includes("disclaimer") && 
             !lowerP.includes("references") &&
             !lowerP.includes("learn more") &&
             !lowerP.startsWith("*") &&
             p.length > 20;  // Minimum length to be considered a real paragraph
    });
    
    // Convert paragraphs to steps
    for (let i = 0; i < filteredParagraphs.length; i++) {
      steps.push(`${i+1}. ${filteredParagraphs[i].trim()}`);
    }
  }
  
  return steps;
}
