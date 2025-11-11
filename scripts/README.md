# PlantUML Generation Scripts

This directory contains scripts for automatically generating UML diagrams from TypeScript entity files in your application.

> **Note:** These scripts were originally developed and tested for NestJS applications using TypeORM. While designed to be framework-agnostic and work with any TypeScript project structure, they may require adjustments for other frameworks or ORMs. If you encounter issues with non-NestJS projects, please report them or contribute improvements.

## Overview

The project uses two complementary scripts to generate PlantUML diagrams:

1. **`generate-plantuml.js`** - Generates individual `.puml` files for each module
2. **`generate-plantuml-combined.js`** - Generates a combined diagram with all modules together
3. **`plantuml-utils.js`** - Shared utilities for relationship extraction and validation

These scripts recursively scan your project structure, extract entity definitions (files ending with `.entity.ts`) and their TypeORM relationships, and generate professional UML class diagrams. The scripts are designed to be TypeScript-framework agnostic, working with any project structure that uses TypeORM decorators for entity relationships.

---

## generate-plantuml.js

### Purpose

This script generates individual PlantUML diagram files for each module in your application. Each module gets its own `.puml` file (e.g., `users.puml`, `courses.puml`) containing only the entities and relationships relevant to that module.

### How It Works

#### 1. **Module Discovery**

The script starts by scanning the modules directory:

```javascript
const MODULES_PATH = path.join(SERVER_ROOT, 'src', 'modules');
const ENTITY_FILE_PATTERN = '*.entity.ts';
```

Unlike traditional approaches that expect a specific folder structure (like `domain/entities`), this script **recursively searches** for any files matching the pattern `*.entity.ts` within each module directory:

```
src/modules/
  ├── users/
  │   ├── entities/
  │   │   └── user.entity.ts
  │   └── user-profile.entity.ts
  ├── courses/
  │   └── domain/
  │       └── entities/
  │           └── course.entity.ts
```

The `findEntityFiles()` function:
- Recursively traverses all subdirectories within each module
- Finds ALL files ending with `.entity.ts`
- Works regardless of folder structure (flat, nested, DDD-style, etc.)
- Returns detailed information about each entity file including its path

The `getModulesWithEntities()` function:
- Reads all directories in the `modules` folder
- Uses `findEntityFiles()` to locate entity files anywhere within each module
- Returns an array of modules with their entity files and metadata

#### 2. **PlantUML Generation**

For each module found, the script:

1. **Builds the tplant command:**
   ```javascript
   const entityPaths = entityFiles.map((f) => f.fullPath).join('" "');
   const command = `npx tplant -i "${entityPaths}" -o "${outputFile}"`;
   ```
   
   - `tplant` is a TypeScript to PlantUML converter
   - It reads TypeScript class definitions and generates PlantUML syntax
   - The script passes all entity file paths explicitly
   - The output file is named after the module (e.g., `users.puml`)

2. **Executes tplant:**
   - Runs the command via `execSync`
   - This creates a basic PlantUML file with class definitions (properties, methods, types)

#### 3. **Relationship Extraction**

The `extractRelationships()` function enhances the generated diagrams by parsing TypeORM decorators:

```javascript
// Example entity file:
@Entity()
export class User {
  @ManyToOne(() => Role)
  role: Role;

  @OneToMany(() => Enrollment, enrollment => enrollment.user)
  enrollments: Enrollment[];
}
```

The script uses regular expressions to find:

- **@ManyToOne relationships:**
  ```javascript
  const manyToOneRegex = /@ManyToOne\(\(\)\s*=>\s*(\w+)/g;
  ```
  - Captures the target class name (e.g., `Role`)
  - Creates a many-to-one arrow: `User "*" }o-- "1" Role`
  - Cardinality: `*` (many) to `1` (one)

- **@OneToOne relationships:**
  ```javascript
  const oneToOneRegex = /@OneToOne\(\(\)\s*=>\s*(\w+)/g;
  ```
  - Creates a simple connection: `User "1" -- "1" Profile`
  - Cardinality: `1` to `1`

- **@ManyToMany relationships:**
  ```javascript
  const manyToManyRegex = /@ManyToMany\(\(\)\s*=>\s*(\w+)/g;
  ```
  - Creates a many-to-many arrow: `User "*" }o--o{ "*" Course`
  - Cardinality: `*` to `*`

**Note:** `@OneToMany` relationships are naturally handled by their corresponding `@ManyToOne` on the other side, so the script doesn't process them separately to avoid duplicate arrows.

#### 4. **Adding Relationships to PlantUML**

The `addRelationshipsToPlantUML()` function:

1. Reads the generated `.puml` file
2. Removes the closing `@enduml` tag
3. Adds a relationships section:
   ```plantuml
   ' Relationships
   User "*" }o-- "1" Role
   User "*" }o--o{ "*" Course
   ```
4. Deduplicates relationships to avoid double arrows
5. Adds the closing tag back

#### 5. **Cleanup**

The `cleanupOldFiles()` function:
- Removes `.puml` files for modules that no longer exist
- Preserves `_combined.puml` and legacy files
- Keeps the output directory clean and current

### Output Example

For a `users` module with entities `User` and `Role`, the script generates `users.puml`:

```plantuml
@startuml
class User {
  +id: string
  +email: string
  +name: string
}

class Role {
  +id: string
  +name: string
}

' Relationships
User "*" }o-- "1" Role
@enduml
```

---

## plantuml-utils.js

### Purpose

This utility module provides shared functionality used by both generation scripts. It was created to:
- Eliminate code duplication
- Provide consistent relationship extraction
- Add error handling and validation
- Improve performance with file caching
- Enable better deduplication of relationships

### Key Features

#### 1. **File Caching**
```javascript
readFileWithCache(filePath, useCache = true)
```
- Caches file contents to avoid redundant disk reads
- Improves performance when processing multiple modules
- Can be disabled if fresh reads are needed

#### 2. **Improved Relationship Extraction**
```javascript
extractRelationships(entityFiles, useCache, showWarnings)
```
- Handles decorators with options: `@ManyToOne(() => User, { eager: true })`
- Supports abstract classes
- Validates entity files for common issues
- Provides detailed error messages

#### 3. **Smart Deduplication**
```javascript
deduplicateRelationships(relationships)
```
- Prevents duplicate arrows between classes
- Handles bidirectional relationships intelligently
- Considers relationship type in deduplication logic

#### 4. **Validation**
```javascript
validateEntityFile(filePath, content)
```
- Checks for missing `@Entity` decorator
- Detects malformed relationship decorators
- Warns about common mistakes (string literals instead of arrow functions)

#### 5. **Consistent Output**
```javascript
sortRelationships(relationships)
```
- Sorts relationships alphabetically
- Ensures consistent diagram output across runs
- Makes version control diffs more meaningful

### Improvements Over Original Code

**Before:**
- Simple regex that only matched `@ManyToOne(() => Class)`
- No error handling
- Basic deduplication (only checked exact duplicates)
- Files read multiple times

**After:**
- Enhanced regex: `@ManyToOne(() => Class, { options })`
- Graceful error handling with warnings
- Intelligent deduplication considering bidirectional relationships
- File caching for better performance
- Validation warnings for common issues

---

## generate-plantuml-combined.js

### Purpose

This script generates a single comprehensive diagram (`_combined.puml`) that shows all entities from all modules together, providing a bird's-eye view of the entire domain model and cross-module relationships.

### How It Works

#### 1. **Module Collection**

Similar to the individual script, but collects ALL entity files from ALL modules:

```javascript
modules.push({
  name: moduleName,
  modulePath,
  entityFiles,
  files: entityFiles.map(f => f.fullPath)
});
```

The `findEntityFiles()` function recursively searches each module for `.entity.ts` files, regardless of their location within the module structure.

#### 2. **Combined PlantUML Generation**

Instead of processing modules individually, it uses a glob pattern to capture all entities at once:

```javascript
const modulesPattern = path.join(MODULES_PATH, '**/*.entity.ts');
const command = `npx tplant -i "${modulesPattern}" -o "${COMBINED_OUTPUT}"`;
```

This pattern (`**/*.entity.ts`) tells tplant to:
- Look in the modules directory
- **Recursively** search all subdirectories at any depth
- Include ALL files ending with `.entity.ts`

This makes the script flexible and works with any project structure.

#### 3. **Cross-Module Relationship Extraction**

The `extractAllRelationships()` function:

1. Iterates through ALL modules and ALL entity files
2. Extracts relationships using the same regex patterns
3. Creates a comprehensive list of relationships across the entire application
4. Captures cross-module dependencies (e.g., `User` → `Course` from different modules)

**Deduplication is crucial here:**
```javascript
const key = `${rel.from}-${rel.to}-${rel.type}`;
const reverseKey = `${rel.to}-${rel.from}`;
if (!seen.has(key) && !seen.has(reverseKey)) {
  // Add relationship
}
```

This prevents:
- Duplicate arrows between the same classes
- Bidirectional relationships creating two arrows
- Redundant relationship declarations

#### 4. **Enhanced Output**

The script adds metadata to the combined diagram:

```plantuml
@startuml
' Combined Domain Model
' Generated: 2025-11-10T10:30:00.000Z
' Modules: users, courses, classes, shifts, calculation-parameters

[... all classes ...]

' Relationships
[... all relationships ...]
@enduml
```

### Output Example

The combined diagram might look like:

```plantuml
@startuml
' Combined Domain Model
' Generated: 2025-11-10T10:30:00.000Z
' Modules: users, courses, classes

class User {
  +id: string
  +email: string
}

class Course {
  +id: string
  +name: string
}

class Enrollment {
  +id: string
  +enrolledAt: Date
}

' Relationships
User "*" }o-- "1" Role
User "1" -- "*" Enrollment
Enrollment "*" }o-- "1" Course
Course "*" }o-- "1" Instructor
@enduml
```

---

## Key Concepts

### Entity File Pattern

The scripts specifically look for files ending with `.entity.ts`. This is a common TypeScript/TypeORM naming convention that clearly identifies entity files representing database tables/collections. Examples:
- `user.entity.ts`
- `course.entity.ts`
- `user-profile.entity.ts`

This pattern-based approach makes the scripts:
- **Framework-agnostic**: Works with any TypeScript project structure
- **Flexible**: No rigid folder structure required
- **Precise**: Only processes actual entity files, ignoring DTOs, services, etc.

### Recursive Search

The `findEntityFiles()` function recursively traverses directories:

```javascript
if (item.isDirectory()) {
  entityFiles = entityFiles.concat(findEntityFiles(fullPath, baseDir));
} else if (item.isFile() && item.name.endsWith('.entity.ts')) {
  entityFiles.push({ /* file info */ });
}
```

This allows the scripts to work with various project structures:
- **Flat structure**: `users/user.entity.ts`
- **Nested structure**: `users/domain/entities/user.entity.ts`
- **Mixed structure**: Some modules flat, others nested
- **Multiple entity folders**: `users/entities/` and `users/profiles/`

### tplant Tool

`tplant` is an npm package that converts TypeScript classes to PlantUML syntax. It:
- Parses TypeScript AST (Abstract Syntax Tree)
- Extracts class names, properties, and methods
- Converts them to PlantUML class diagram syntax
- Handles TypeScript types and visibility modifiers
- Generates the base diagram structure

### Regular Expression Patterns

The scripts use regex to extract TypeORM decorators:

```javascript
/@ManyToOne\(\(\)\s*=>\s*(\w+)/g
```

Breaking this down:
- `@ManyToOne` - Matches the decorator name
- `\(\(\)` - Matches the opening parentheses `((`
- `\s*=>\s*` - Matches the arrow function with optional whitespace
- `(\w+)` - **Capturing group** for the class name (e.g., `Role`, `User`)
- `/g` - Global flag to find all matches in the file

### UML Arrow Notation

The scripts use standard UML relationship notation:

| Relationship | Arrow | Meaning | Example |
|-------------|-------|---------|---------|
| ManyToOne | `}o--` | Many on the left, one on the right | Many users → one role |
| OneToOne | `--` | Simple association | One user → one profile |
| ManyToMany | `}o--o{` | Many on both sides | Many students ↔ many courses |

Cardinality is shown in quotes:
```plantuml
User "*" }o-- "1" Role
```
Reads as: "Many Users belong to one Role"

---

## Usage

These scripts are typically run automatically via:

1. **lint-staged** - When entity files are committed
2. **Manual execution** - `node scripts/generate-plantuml.js`
3. **run-plantuml-generation.js** - Runs both scripts in sequence

### Output Location

All generated `.puml` files are saved to:
```
docs/uml/
├── users.puml
├── courses.puml
├── classes.puml
├── shifts.puml
├── calculation-parameters.puml
└── _combined.puml
```

### Viewing Diagrams

To view the generated diagrams:

1. **VS Code:** Install the PlantUML extension
2. **Online:** Use [PlantUML Online Editor](http://www.plantuml.com/plantuml/uml/)
3. **CLI:** Use PlantUML jar to generate PNG/SVG files

---

## Flexibility & Framework Agnostic

These scripts are designed to be **TypeScript and TypeORM generalist** rather than tied to a specific framework or project structure:

### ✅ Works With:
- **Any folder structure**: Flat, nested, DDD-style, clean architecture, etc.
- **Any TypeScript project**: NestJS, Express, Fastify, standalone TypeScript, etc.
- **Mixed structures**: Different modules can have different internal organizations
- **Multiple entity locations**: Entities can be in various subdirectories

### 🎯 Only Requirements:
1. Entity files must end with `.entity.ts`
2. Entity files must export classes with TypeORM decorators
3. Modules must be organized under a parent directory

### 📦 Not Framework-Specific:
- No assumptions about DDD folder structure
- No requirements for specific module organization
- Works with monorepos or single projects
- Adaptable to any TypeScript coding style

---

## Troubleshooting

### No modules found
- Check that your modules are in the configured `MODULES_PATH`
- Ensure entity files use the `.entity.ts` extension

### Missing entities in diagrams
- Verify files end with `.entity.ts`
- Check that files export classes (not just types/interfaces)
- Ensure TypeScript syntax is valid

### Missing relationships
- Verify TypeORM decorators are properly formatted
- Check that decorators use arrow functions: `@ManyToOne(() => Class)`
- Ensure the target class name matches the actual class name

### tplant errors
- Ensure all TypeScript files are syntactically valid
- Check that all imports are resolvable (even if types are approximate)
- Verify you have `tplant` installed: `npm install -D tplant`

---

## Configuration

To adapt these scripts to your project:

1. **Change the modules path:**
   ```javascript
   const MODULES_PATH = path.join(__dirname, '..', 'path', 'to', 'your', 'modules');
   ```

2. **Change the entity pattern** (if using a different convention):
   ```javascript
   const ENTITY_FILE_PATTERN = '*.model.ts'; // or '*.domain.ts', etc.
   ```
   And update the search condition:
   ```javascript
   item.name.endsWith('.model.ts')
   ```

3. **Change the output directory:**
   ```javascript
   const OUTPUT_DIR = path.join(__dirname, '..', 'documentation', 'diagrams');
   ```

---

## Future Enhancements

Potential improvements:
- Add support for inheritance relationships (`extends`)
- Include method signatures in diagrams
- Add module grouping/packages in combined diagram
- Generate PNG/SVG output automatically
- Add configuration file for customization
- Support for other ORMs (Prisma, Sequelize, etc.)
- Extract relationship cardinality from decorator options
- Add support for embedded entities and value objects
