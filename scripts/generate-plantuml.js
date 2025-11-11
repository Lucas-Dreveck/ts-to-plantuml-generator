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
 * Script to generate PlantUML files for all modules in the project
 * Each module gets its own .puml file named after the module
 */

// Configuration - ADJUST THESE PATHS FOR YOUR PROJECT
const PROJECT_ROOT = path.join(__dirname, '..', 'example-project');
const MODULES_PATH = path.join(PROJECT_ROOT, 'src', 'modules');
const OUTPUT_DIR = path.join(__dirname, '..', 'docs', 'uml');
const ENTITY_FILE_PATTERN = /\.entity\.ts$/; // Filter for .entity.ts files

// ANSI color codes for better terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
};

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

function logSuccess(message) {
  log(`✓ ${message}`, colors.green);
}

function logInfo(message) {
  log(`ℹ ${message}`, colors.blue);
}

function logWarning(message) {
  log(`⚠ ${message}`, colors.yellow);
}

function logError(message) {
  log(`✗ ${message}`, colors.red);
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

/**
 * Get all module directories that have entity files
 * Groups entity files by their immediate parent directory (module)
 */
function getModulesWithEntities() {
  const modules = [];

  if (!fs.existsSync(MODULES_PATH)) {
    logError(`Modules path does not exist: ${MODULES_PATH}`);
    return modules;
  }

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
        modulePath: modulePath,
        entityFiles: entityFiles,
        // For backward compatibility with tplant command
        allEntityPaths: entityFiles.map((f) => f.fullPath),
      });
    }
  }

  return modules;
}

/**
 * Add relationships to PlantUML file
 */
function addRelationshipsToPlantUML(outputFile, relationships) {
  if (relationships.length === 0) return;

  let content = fs.readFileSync(outputFile, 'utf-8');

  // Remove the closing @enduml tag
  content = content.replace(/@enduml\s*$/, '');

  // Add relationships section
  content += "\n' Relationships\n";

  // Deduplicate and sort relationships for consistent output
  const uniqueRelationships = deduplicateRelationships(relationships);
  const sortedRelationships = sortRelationships(uniqueRelationships);

  for (const rel of sortedRelationships) {
    // Professional UML notation: Class "cardinality" arrow "cardinality" TargetClass
    content += `${rel.from} "${rel.leftCard}" ${rel.arrow} "${rel.rightCard}" ${rel.to}\n`;
  }

  // Add closing tag
  content += '@enduml\n';

  fs.writeFileSync(outputFile, content, 'utf-8');
}

/**
 * Generate PlantUML file for a specific module
 */
function generatePlantUMLForModule(module) {
  const { name, entityFiles } = module;
  const outputFile = path.join(OUTPUT_DIR, `${name}.puml`);

  try {
    // Build the tplant command with all entity file paths
    const entityPaths = entityFiles.map((f) => f.fullPath).join('" "');
    const command = `npx tplant -i "${entityPaths}" -o "${outputFile}"`;

    logInfo(`Generating PlantUML for module: ${name}`);
    logInfo(`  Entities: ${entityFiles.map((f) => f.name).join(', ')}`);

    // Execute tplant
    execSync(command, {
      cwd: PROJECT_ROOT,
      stdio: 'pipe',
    });

    // Extract and add relationships with improved extraction
    const relationships = extractRelationships(entityFiles, true, false);
    if (relationships.length > 0) {
      addRelationshipsToPlantUML(outputFile, relationships);
      logInfo(`  Added ${relationships.length} relationship(s)`);
    }

    // Verify the file was created
    if (fs.existsSync(outputFile)) {
      const stats = fs.statSync(outputFile);
      logSuccess(`Generated ${name}.puml (${stats.size} bytes)`);
      return true;
    } else {
      logWarning(`File was not created for module: ${name}`);
      return false;
    }
  } catch (error) {
    logError(
      `Failed to generate PlantUML for module ${name}: ${error.message}`,
    );
    return false;
  }
}

/**
 * Clean up old PlantUML files that don't correspond to current modules
 */
function cleanupOldFiles(currentModules) {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    return;
  }

  const currentModuleNames = new Set(
    currentModules.map((m) => `${m.name}.puml`),
  );
  const existingFiles = fs
    .readdirSync(OUTPUT_DIR)
    .filter(
      (file) =>
        file.endsWith('.puml') &&
        file !== 'generated.puml' &&
        file !== '_combined.puml',
    ); // Keep legacy and combined files

  const filesToDelete = existingFiles.filter(
    (file) => !currentModuleNames.has(file),
  );

  if (filesToDelete.length > 0) {
    logInfo('Cleaning up old PlantUML files...');
    for (const file of filesToDelete) {
      const filePath = path.join(OUTPUT_DIR, file);
      fs.unlinkSync(filePath);
      logInfo(`  Removed: ${file}`);
    }
  }
}

/**
 * Main execution function
 */
function main() {
  log('\n' + '='.repeat(60), colors.cyan);
  log('PlantUML Generator for TypeScript Projects', colors.bright + colors.cyan);
  log('='.repeat(60) + '\n', colors.cyan);

  // Ensure output directory exists
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    logInfo(`Created output directory: ${OUTPUT_DIR}`);
  }

  // Get all modules with entities
  const modules = getModulesWithEntities();

  if (modules.length === 0) {
    logWarning('No modules with entity files found!');
    logInfo(`Searched in: ${MODULES_PATH}`);
    process.exit(0);
  }

  log(`\nFound ${modules.length} module(s) with entities:\n`, colors.bright);
  for (const module of modules) {
    log(
      `  • ${module.name} (${module.entityFiles.length} entities)`,
      colors.cyan,
    );
  }
  log('');

  // Clean up old files
  cleanupOldFiles(modules);

  // Generate PlantUML for each module
  let successCount = 0;
  let failureCount = 0;

  for (const module of modules) {
    const success = generatePlantUMLForModule(module);
    if (success) {
      successCount++;
    } else {
      failureCount++;
    }
  }

  // Summary
  log('\n' + '='.repeat(60), colors.cyan);
  log('Summary', colors.bright + colors.cyan);
  log('='.repeat(60), colors.cyan);
  logSuccess(`Successfully generated: ${successCount} file(s)`);
  if (failureCount > 0) {
    logError(`Failed: ${failureCount} file(s)`);
  }
  log(`Output directory: ${OUTPUT_DIR}\n`, colors.blue);

  // Clear file cache after processing
  clearCache();

  process.exit(failureCount > 0 ? 1 : 0);
}

// Run the script
main();
