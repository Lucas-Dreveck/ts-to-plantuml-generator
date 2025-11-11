#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('node:fs');
const path = require('node:path');
const {
  extractRelationships,
  deduplicateRelationships,
  sortRelationships,
  clearCache,
} = require('./plantuml-utils');

/**
 * Generate a combined PlantUML diagram showing all modules together
 * This provides a bird's-eye view of the entire domain model
 */

// Configuration - ADJUST THESE PATHS FOR YOUR PROJECT
const PROJECT_ROOT = path.join(__dirname, '..', 'example-project');
const MODULES_PATH = path.join(PROJECT_ROOT, 'src', 'modules');
const OUTPUT_DIR = path.join(__dirname, '..', 'docs', 'uml');
const COMBINED_OUTPUT = path.join(OUTPUT_DIR, '_combined.puml');
const ENTITY_FILE_PATTERN = /\.entity\.ts$/; // Filter for .entity.ts files

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

/**
 * Recursively search for entity files matching the pattern in a directory
 */
function findEntityFiles(dir, baseDir = dir) {
  let entityFiles = [];

  if (!fs.existsSync(dir)) {
    return entityFiles;
  }

  const items = fs.readdirSync(dir, { withFileTypes: true });

  for (const item of items) {
    const fullPath = path.join(dir, item.name);

    if (item.isDirectory()) {
      // Recursively search subdirectories
      entityFiles = entityFiles.concat(findEntityFiles(fullPath, baseDir));
    } else if (item.isFile() && ENTITY_FILE_PATTERN.test(item.name)) {
      // Found an entity file matching the pattern
      entityFiles.push({
        name: item.name,
        fullPath: fullPath,
        relativePath: path.relative(baseDir, fullPath),
        dir: dir,
      });
    }
  }

  return entityFiles;
}

function getModulesWithEntities() {
  const modules = [];
  const moduleFolders = fs
    .readdirSync(MODULES_PATH, { withFileTypes: true })
    .filter((dirent) => dirent.isDirectory())
    .map((dirent) => dirent.name);

  for (const moduleName of moduleFolders) {
    const modulePath = path.join(MODULES_PATH, moduleName);
    const entityFiles = findEntityFiles(modulePath, modulePath);

    if (entityFiles.length > 0) {
      modules.push({
        name: moduleName,
        modulePath,
        entityFiles,
        files: entityFiles.map((f) => f.fullPath),
      });
    }
  }
  return modules;
}

function generateCombinedDiagram() {
  log('\n🔄 Generating combined PlantUML diagram...', colors.cyan);

  const modules = getModulesWithEntities();

  if (modules.length === 0) {
    log('⚠️  No modules with entities found!', colors.reset);
    return;
  }

  // Collect all entity file paths
  const totalEntityCount = modules.reduce(
    (sum, m) => sum + m.entityFiles.length,
    0,
  );

  try {
    // Use a pattern that matches all .entity.ts files in any subdirectory
    const modulesPattern = path.join(MODULES_PATH, '**/*.entity.ts');
    const command = `npx tplant -i "${modulesPattern}" -o "${COMBINED_OUTPUT}"`;

    execSync(command, { cwd: PROJECT_ROOT, stdio: 'pipe' });

    // Extract relationships from all modules using improved utility
    const allEntityFiles = modules.flatMap((m) => m.entityFiles);
    const relationships = extractRelationships(allEntityFiles, true, false);
    const uniqueRelationships = deduplicateRelationships(relationships);
    const sortedRelationships = sortRelationships(uniqueRelationships);

    // Add module annotations and relationships to the diagram
    if (fs.existsSync(COMBINED_OUTPUT)) {
      let content = fs.readFileSync(COMBINED_OUTPUT, 'utf-8');

      // Add header comment
      const header = `' Combined Domain Model\n' Generated: ${new Date().toISOString()}\n' Modules: ${modules.map((m) => m.name).join(', ')}\n\n`;
      content = content.replace('@startuml', '@startuml\n' + header);

      // Add relationships before @enduml
      if (sortedRelationships.length > 0) {
        content = content.replace(/@enduml\s*$/, '');
        content += "\n' Relationships\n";
        for (const rel of sortedRelationships) {
          // Professional UML notation with cardinality
          content += `${rel.from} "${rel.leftCard}" ${rel.arrow} "${rel.rightCard}" ${rel.to}\n`;
        }
        content += '@enduml\n';
      }

      fs.writeFileSync(COMBINED_OUTPUT, content);

      const stats = fs.statSync(COMBINED_OUTPUT);
      log(
        `✓ Combined diagram generated: _combined.puml (${stats.size} bytes)`,
        colors.green,
      );
      log(
        `  Includes ${modules.length} modules with ${totalEntityCount} entities`,
        colors.blue,
      );
      if (sortedRelationships.length > 0) {
        log(`  Added ${sortedRelationships.length} relationship(s)`, colors.blue);
      }
    }

    // Clear file cache after processing
    clearCache();
  } catch (error) {
    log(`✗ Failed to generate combined diagram: ${error.message}`, '\x1b[31m');
    process.exit(1);
  }
}

// Run
generateCombinedDiagram();
