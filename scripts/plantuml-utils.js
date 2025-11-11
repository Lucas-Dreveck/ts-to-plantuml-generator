/**
 * Shared utilities for PlantUML generation scripts
 * These utilities handle common operations like relationship extraction,
 * file reading, and validation across both individual and combined scripts.
 */

const fs = require('node:fs');

/**
 * Cache for file contents to avoid redundant reads
 */
const fileCache = new Map();

/**
 * Read file with caching and error handling
 * @param {string} filePath - Absolute path to the file
 * @param {boolean} useCache - Whether to use cached content
 * @returns {string|null} File content or null if error
 */
function readFileWithCache(filePath, useCache = true) {
  if (useCache && fileCache.has(filePath)) {
    return fileCache.get(filePath);
  }

  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    if (useCache) {
      fileCache.set(filePath, content);
    }
    return content;
  } catch (error) {
    console.error(`Error reading file ${filePath}:`, error.message);
    return null;
  }
}

/**
 * Clear the file cache
 */
function clearCache() {
  fileCache.clear();
}

/**
 * Extract class name from TypeScript file content
 * @param {string} content - File content
 * @returns {string|null} Class name or null if not found
 */
function extractClassName(content) {
  // Match: export class ClassName or export abstract class ClassName
  const classMatch = content.match(/export\s+(?:abstract\s+)?class\s+(\w+)/);
  return classMatch ? classMatch[1] : null;
}

/**
 * Extract TypeORM relationship decorators from file content
 * Handles various decorator formats including those with options and multi-line
 * @param {string} content - File content
 * @param {string} className - Name of the class being analyzed
 * @returns {Array} Array of relationship objects
 */
function extractRelationshipsFromContent(content, className) {
  const relationships = [];

  // Simplified regex patterns that handle multi-line decorators
  // Using 's' flag to match across newlines and simpler patterns
  const patterns = [
    {
      type: 'many-to-one',
      // Match @ManyToOne(() => ClassName, ...) - captures up to closing paren
      regex: /@ManyToOne\s*\(\s*\(\)\s*=>\s*(\w+)[\s\S]*?\)/g,
      arrow: '}o--',
      leftCard: '*',
      rightCard: '1',
    },
    {
      type: 'one-to-one',
      regex: /@OneToOne\s*\(\s*\(\)\s*=>\s*(\w+)[\s\S]*?\)/g,
      arrow: '--',
      leftCard: '1',
      rightCard: '1',
    },
    {
      type: 'many-to-many',
      regex: /@ManyToMany\s*\(\s*\(\)\s*=>\s*(\w+)[\s\S]*?\)/g,
      arrow: '}o--o{',
      leftCard: '*',
      rightCard: '*',
    },
  ];

  for (const pattern of patterns) {
    let match;
    // Reset lastIndex for global regex
    pattern.regex.lastIndex = 0;
    while ((match = pattern.regex.exec(content)) !== null) {
      const targetClass = match[1];
      relationships.push({
        from: className,
        to: targetClass,
        type: pattern.type,
        arrow: pattern.arrow,
        leftCard: pattern.leftCard,
        rightCard: pattern.rightCard,
      });
    }
  }

  return relationships;
}

/**
 * Check if a relationship has @JoinColumn (indicates owning side)
 * @param {string} content - File content
 * @param {string} targetClass - Target class name
 * @returns {boolean} True if @JoinColumn is present
 */
function hasJoinColumn(content, targetClass) {
  // Look for @JoinColumn near the relationship with targetClass
  const relationshipBlock = new RegExp(
    `@(?:ManyToOne|OneToOne)\\(\\s*\\(\\)\\s*=>\\s*${targetClass}[^@]*@JoinColumn`,
    's',
  );
  return relationshipBlock.test(content);
}

/**
 * Validate entity file for common issues
 * @param {string} filePath - Path to entity file
 * @param {string} content - File content
 * @returns {Array} Array of warning messages
 */
function validateEntityFile(filePath, content) {
  const warnings = [];

  // Check for @Entity decorator
  if (!content.includes('@Entity')) {
    warnings.push(`Missing @Entity decorator in ${filePath}`);
  }

  // Check for proper class export
  if (!content.match(/export\s+(?:abstract\s+)?class\s+\w+/)) {
    warnings.push(`No exported class found in ${filePath}`);
  }

  // Check for malformed relationship decorators (common mistake)
  const malformedDecorators = [
    /@ManyToOne\(['"`]/, // Using string literal instead of arrow function
    /@OneToOne\(['"`]/,
    /@ManyToMany\(['"`]/,
  ];

  for (const pattern of malformedDecorators) {
    if (pattern.test(content)) {
      warnings.push(
        `Malformed relationship decorator in ${filePath} - use arrow function: () => Class`,
      );
      break;
    }
  }

  return warnings;
}

/**
 * Extract all relationships from entity files
 * @param {Array} entityFiles - Array of entity file objects with fullPath property
 * @param {boolean} useCache - Whether to use file caching
 * @param {boolean} showWarnings - Whether to log validation warnings
 * @returns {Array} Array of relationship objects
 */
function extractRelationships(entityFiles, useCache = true, showWarnings = false) {
  const relationships = [];
  const warnings = [];

  for (const file of entityFiles) {
    const content = readFileWithCache(file.fullPath, useCache);
    
    if (!content) {
      warnings.push(`Could not read file: ${file.fullPath}`);
      continue;
    }

    // Validate file
    if (showWarnings) {
      const fileWarnings = validateEntityFile(file.fullPath, content);
      warnings.push(...fileWarnings);
    }

    // Extract class name
    const className = extractClassName(content);
    if (!className) {
      warnings.push(`Could not extract class name from: ${file.fullPath}`);
      continue;
    }

    // Extract relationships
    const fileRelationships = extractRelationshipsFromContent(content, className);
    relationships.push(...fileRelationships);
  }

  // Log warnings if requested
  if (showWarnings && warnings.length > 0) {
    console.log('\n⚠️  Validation Warnings:');
    for (const warning of warnings) {
      console.log(`  ${warning}`);
    }
    console.log('');
  }

  return relationships;
}

/**
 * Deduplicate relationships intelligently
 * Handles bidirectional relationships and prevents duplicate arrows
 * @param {Array} relationships - Array of relationship objects
 * @returns {Array} Deduplicated array of relationships
 */
function deduplicateRelationships(relationships) {
  const uniqueRelationships = [];
  const seen = new Set();

  for (const rel of relationships) {
    // Create unique keys for this relationship
    const forwardKey = `${rel.from}-${rel.to}-${rel.type}`;
    
    // For ManyToMany, also check reverse with same type
    const reverseKeyManyToMany = rel.type === 'many-to-many' 
      ? `${rel.to}-${rel.from}-many-to-many`
      : null;

    // Check if we've seen this relationship or its reverse
    if (seen.has(forwardKey)) {
      continue; // Skip exact duplicate
    }

    // For bidirectional relationships, only add once
    if (rel.type === 'many-to-many' && reverseKeyManyToMany && seen.has(reverseKeyManyToMany)) {
      continue; // Skip reverse of ManyToMany
    }

    // For ManyToOne, skip if we've seen the reverse
    // (OneToMany from the other side)
    if (rel.type === 'many-to-one') {
      const reverseOneToMany = `${rel.to}-${rel.from}-one-to-many`;
      if (seen.has(reverseOneToMany)) {
        continue;
      }
    }

    // Add this relationship
    seen.add(forwardKey);
    if (reverseKeyManyToMany) {
      seen.add(reverseKeyManyToMany);
    }
    uniqueRelationships.push(rel);
  }

  return uniqueRelationships;
}

/**
 * Sort relationships for consistent output
 * @param {Array} relationships - Array of relationship objects
 * @returns {Array} Sorted array of relationships
 */
function sortRelationships(relationships) {
  return relationships.sort((a, b) => {
    // Sort by from class, then to class, then type
    if (a.from !== b.from) {
      return a.from.localeCompare(b.from);
    }
    if (a.to !== b.to) {
      return a.to.localeCompare(b.to);
    }
    return a.type.localeCompare(b.type);
  });
}

module.exports = {
  readFileWithCache,
  clearCache,
  extractClassName,
  extractRelationshipsFromContent,
  hasJoinColumn,
  validateEntityFile,
  extractRelationships,
  deduplicateRelationships,
  sortRelationships,
};
