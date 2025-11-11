#!/usr/bin/env node

/**
 * Cross-platform script to run PlantUML generation
 * This script runs both individual and combined PlantUML diagram generation
 */

const { execSync } = require('node:child_process');
const path = require('node:path');

// Get the scripts directory
const scriptsDir = __dirname;

try {
  console.log('🚀 Starting PlantUML generation...\n');
  console.log('Generating individual PlantUML diagrams...');

  // Run the individual PlantUML generation script
  execSync('node generate-plantuml.js', {
    cwd: scriptsDir,
    stdio: 'inherit',
    encoding: 'utf-8',
  });

  console.log('\nGenerating combined PlantUML diagram...');

  // Run the combined PlantUML generation script
  execSync('node generate-plantuml-combined.js', {
    cwd: scriptsDir,
    stdio: 'inherit',
    encoding: 'utf-8',
  });

  console.log('\n✅ PlantUML diagrams generated successfully!');
  process.exit(0);
} catch (error) {
  console.error('\n❌ Error generating PlantUML diagrams:', error.message);
  process.exit(1);
}
