import fs from 'fs';

export async function extractCandidateNameFromPDF(filePath: string): Promise<string | null> {
  console.log('PDF fallback extraction called for:', filePath);

  // For now, return null to let filename extraction handle it
  // We'll implement alternative PDF parsing later if needed
  console.log('PDF content extraction temporarily disabled - using filename fallback');
  return null;
}

function extractNameFromText(text: string): string | null {
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  // Look for name patterns in the first few lines (resume header)
  for (let i = 0; i < Math.min(10, lines.length); i++) {
    const line = lines[i];
    
    // Skip email addresses, phone numbers, and common resume words
    if (line.includes('@') || 
        line.match(/^\+?\d+[\d\s\-\(\)]+$/) || 
        line.toLowerCase().includes('resume') ||
        line.toLowerCase().includes('curriculum') ||
        line.toLowerCase().includes('vitae') ||
        line.toLowerCase().includes('cv') ||
        line.length < 4 || 
        line.length > 50) {
      continue;
    }
    
    // Look for lines that look like names (2-4 words, proper capitalization)
    const namePattern = /^[A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,3}$/;
    if (namePattern.test(line)) {
      // Additional validation - ensure it doesn't contain numbers or special chars
      if (!/\d|[^a-zA-Z\s]/.test(line)) {
        return line;
      }
    }
    
    // Look for "Name:" patterns
    const nameMatch = line.match(/^(?:name|candidate|applicant)[:\s]+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i);
    if (nameMatch) {
      return nameMatch[1];
    }
  }
  
  // If no clear name found, look for the first line with multiple capitalized words
  for (let i = 0; i < Math.min(5, lines.length); i++) {
    const line = lines[i];
    const words = line.split(/\s+/);
    
    if (words.length >= 2 && words.length <= 4) {
      const allWordsCapitalized = words.every(word => 
        word.length > 1 && 
        word[0] === word[0].toUpperCase() && 
        word.slice(1) === word.slice(1).toLowerCase() &&
        /^[A-Za-z]+$/.test(word)
      );
      
      if (allWordsCapitalized) {
        return line;
      }
    }
  }
  
  return null;
}
