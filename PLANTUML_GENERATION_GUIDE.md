# PlantUML Automatic Generation Guide

**Version:** 1.1  
**Date:** November 10, 2025  
**Audience:** Developers (all languages)  
**Purpose:** Understanding and implementing automated UML diagram generation from TypeScript entities  
**Primary Framework:** NestJS with TypeORM (adaptable to other frameworks)

> **Important Note:** These scripts were developed and optimized for **NestJS applications using TypeORM**. While designed with flexibility in mind to work with various TypeScript project structures, they may require adjustments for other frameworks or ORMs. If you're using a different framework (Express, Fastify, etc.) or ORM (Prisma, Sequelize, etc.), you may need to modify the relationship extraction patterns. Please report any issues or contribute improvements for broader framework support.

---

## Table of Contents

1. [Introduction](#introduction)
2. [What Problem Does This Solve?](#what-problem-does-this-solve)
3. [Prerequisites](#prerequisites)
4. [How It Works - High-Level Overview](#how-it-works---high-level-overview)
5. [Script Architecture](#script-architecture)
6. [Detailed Workflow](#detailed-workflow)
7. [Configuration and Customization](#configuration-and-customization)
8. [Usage Examples](#usage-examples)
9. [Adapting for Other Projects](#adapting-for-other-projects)
10. [Troubleshooting](#troubleshooting)
11. [Best Practices](#best-practices)

---

## Introduction

This documentation explains a system of automated scripts that generate UML class diagrams from TypeScript entity files. The system reads your code, analyzes the structure of your database entities and their relationships, and produces visual diagrams in PlantUML format.

### Key Benefits

- **Automated Documentation**: Diagrams update automatically when code changes
- **Always Current**: No manual diagram updates needed
- **Version Control**: Diagrams are text files that work with Git
- **Developer Friendly**: Runs as part of your development workflow
- **Framework Agnostic**: Works with any TypeScript project structure

---

## What Problem Does This Solve?

### The Traditional Problem

In software development, keeping documentation synchronized with code is challenging:

1. **Manual Diagrams Become Outdated**: Developers modify code but forget to update diagrams
2. **Time-Consuming**: Creating and maintaining UML diagrams manually takes significant time
3. **Inconsistency**: Different team members may document differently
4. **Lost Knowledge**: When relationships change, diagrams don't reflect reality

### The Solution

These scripts automatically:
- Scan your codebase for entity definitions
- Extract class structures (properties, types)
- Identify relationships between entities (one-to-one, one-to-many, many-to-many)
- Generate standardized UML diagrams
- Update diagrams whenever entity files change

---

## Prerequisites

### Required Software

1. **Node.js** (v14 or higher)
   - JavaScript runtime to execute the scripts
   - Check: `node --version`

2. **npm** (comes with Node.js)
   - Package manager
   - Check: `npm --version`

3. **tplant** (npm package)
   - Converts TypeScript to PlantUML
   - Install: `npm install -D tplant`

### Project Requirements

1. **TypeScript Project**: Your entities must be written in TypeScript
2. **Entity Naming Convention**: Entity files must end with `.entity.ts`
3. **ORM Decorators**: Uses TypeORM decorators for relationships (@ManyToOne, @OneToOne, @ManyToMany)

### Optional (for viewing diagrams)

- **PlantUML VS Code Extension**: View diagrams directly in editor
- **PlantUML CLI**: Generate PNG/SVG from command line
- **Online Viewer**: http://www.plantuml.com/plantuml/uml/

---

## How It Works - High-Level Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Your TypeScript Code                      │
│  (Entity files with .entity.ts extension)                   │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────┐
│              Script 1: generate-plantuml.js                  │
│  • Scans each module folder                                  │
│  • Finds all .entity.ts files recursively                    │
│  • Generates individual .puml file per module                │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────┐
│         Script 2: generate-plantuml-combined.js              │
│  • Collects all entity files from all modules                │
│  • Generates one comprehensive diagram                       │
│  • Shows cross-module relationships                          │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────┐
│                    Output: .puml Files                       │
│  • docs/uml/users.puml                                       │
│  • docs/uml/courses.puml                                     │
│  • docs/uml/_combined.puml                                   │
└─────────────────────────────────────────────────────────────┘
```

---

## Script Architecture

### File Structure

```
project-root/
├── apps/
│   └── server/
│       └── src/
│           └── modules/
│               ├── users/
│               │   ├── user.entity.ts
│               │   └── user-profile.entity.ts
│               └── courses/
│                   └── course.entity.ts
├── scripts/
│   ├── generate-plantuml.js           # Individual diagrams
│   ├── generate-plantuml-combined.js  # Combined diagram
│   └── run-plantuml-generation.js     # Runs both scripts
└── docs/
    └── uml/
        ├── users.puml         # Generated
        ├── courses.puml       # Generated
        └── _combined.puml     # Generated
```

### Scripts Overview

| Script | Purpose | Output |
|--------|---------|--------|
| `generate-plantuml.js` | Creates separate diagram per module | Multiple .puml files |
| `generate-plantuml-combined.js` | Creates single diagram with all modules | One _combined.puml file |
| `run-plantuml-generation.js` | Executes both scripts in sequence | All diagrams |
| `plantuml-utils.js` | **NEW** Shared utilities for both scripts | N/A (utility module) |

### Recent Improvements (v1.1)

The scripts have been refactored to include:

1. **Shared Utilities Module** (`plantuml-utils.js`)
   - Eliminates code duplication
   - Provides consistent relationship extraction
   - Centralizes validation logic

2. **Enhanced Relationship Extraction**
   - Now handles decorators with options: `@ManyToOne(() => User, { eager: true })`
   - Supports multi-line decorators
   - Better handling of whitespace variations

3. **File Caching**
   - Caches file contents to avoid redundant reads
   - Improves performance significantly for large projects

4. **Smart Deduplication**
   - Intelligently handles bidirectional relationships
   - Prevents duplicate arrows between classes
   - Considers relationship types in deduplication

5. **Validation & Error Handling**
   - Validates entity files for common issues
   - Graceful error handling for malformed files
   - Optional warning messages for debugging

6. **Consistent Output**
   - Relationships are now sorted alphabetically
   - Produces consistent results across runs
   - Better for version control diffs

---

## Detailed Workflow

### Phase 1: Module Discovery

**What happens:**
1. Script starts at the configured modules directory (e.g., `src/modules`)
2. Lists all subdirectories (each is considered a "module")
3. For each module, recursively searches for files matching the pattern `.entity.ts`

**Example:**

```javascript
// Configuration
const MODULES_PATH = 'src/modules';
const ENTITY_FILE_PATTERN = /\.entity\.ts$/;

// Discovers:
// src/modules/users/user.entity.ts ✓
// src/modules/users/dto/user.dto.ts ✗ (not an entity)
// src/modules/courses/entities/course.entity.ts ✓
```

**Key Concept - Recursive Search:**

The script doesn't expect entities in specific folders. It searches the entire module tree:

```
users/
  ├── user.entity.ts              ← Found!
  └── domain/
      └── entities/
          └── profile.entity.ts   ← Found!
```

Both files are discovered regardless of folder depth.

### Phase 2: PlantUML Generation (Base Diagram)

**What happens:**
1. Script collects all entity file paths for a module
2. Executes the `tplant` tool with these files
3. `tplant` parses TypeScript code and generates basic PlantUML syntax

**Example Input (user.entity.ts):**

```typescript
export class User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}
```

**Example Output (users.puml - base):**

```plantuml
@startuml
class User {
  +id: string
  +email: string
  +name: string
  +createdAt: Date
}
@enduml
```

**Technical Detail:**

The script builds a command-line instruction:
```bash
npx tplant -i "path/to/user.entity.ts" "path/to/profile.entity.ts" -o "users.puml"
```

- `-i`: Input files
- `-o`: Output file

### Phase 3: Relationship Extraction

**What happens:**
1. Script reads each entity file as text
2. Uses pattern matching (regex) to find relationship decorators
3. Extracts the target class name from each relationship
4. Builds a list of relationships with their types

**Supported Relationships:**

| Decorator | Relationship Type | Meaning |
|-----------|------------------|---------|
| `@ManyToOne(() => Role)` | Many-to-One | Many users belong to one role |
| `@OneToOne(() => Profile)` | One-to-One | One user has one profile |
| `@ManyToMany(() => Course)` | Many-to-Many | Many users can enroll in many courses |

**Example Code Analysis:**

```typescript
export class User {
  @ManyToOne(() => Role)
  role: Role;

  @OneToOne(() => Profile)
  profile: Profile;

  @ManyToMany(() => Course)
  courses: Course[];
}
```

**Extracted Information:**

```javascript
relationships = [
  { from: "User", to: "Role", type: "many-to-one" },
  { from: "User", to: "Profile", type: "one-to-one" },
  { from: "User", to: "Course", type: "many-to-many" }
]
```

**Technical Detail - Pattern Matching:**

The script uses regular expressions to find decorators:

```javascript
// Pattern: @ManyToOne(() => ClassName)
const regex = /@ManyToOne\(\(\)\s*=>\s*(\w+)/g;
```

Breaking it down:
- `@ManyToOne` - Find this exact text
- `\(\(\)` - Match opening parentheses "(("
- `\s*=>\s*` - Match arrow function "=>" with optional spaces
- `(\w+)` - **Capture** the class name (e.g., "Role")
- `/g` - Find all occurrences in the file

### Phase 4: Adding Relationships to Diagram

**What happens:**
1. Script reads the generated .puml file
2. Removes the closing tag (`@enduml`)
3. Adds a "Relationships" section with proper UML arrows
4. Removes duplicate relationships
5. Adds the closing tag back

**UML Arrow Notation:**

```plantuml
' Many-to-One relationship
User "*" }o-- "1" Role

' One-to-One relationship
User "1" -- "1" Profile

' Many-to-Many relationship
User "*" }o--o{ "*" Course
```

**Reading the notation:**
- `"*"` = many (zero or more)
- `"1"` = exactly one
- `}o--` = many-to-one arrow
- `--` = simple association
- `}o--o{` = many-to-many arrow

**Final Output Example:**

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

class Profile {
  +id: string
  +bio: string
}

' Relationships
User "*" }o-- "1" Role
User "1" -- "1" Profile
@enduml
```

### Phase 5: Combined Diagram Generation

**What happens:**
1. Script collects all entity files from all modules
2. Uses a wildcard pattern to generate one big diagram
3. Extracts all relationships across all modules
4. Deduplicates relationships (prevents double arrows)
5. Adds metadata (timestamp, module list)

**Example Combined Output:**

```plantuml
@startuml
' Combined Domain Model
' Generated: 2025-11-10T14:30:00.000Z
' Modules: users, courses, enrollments

class User { ... }
class Course { ... }
class Enrollment { ... }

' Relationships
User "*" }o-- "1" Role
Enrollment "*" }o-- "1" User
Enrollment "*" }o-- "1" Course
@enduml
```

**Deduplication Logic:**

If both sides of a relationship exist:
```typescript
// In User.entity.ts
@ManyToOne(() => Role)
role: Role;

// In Role.entity.ts
@OneToMany(() => User)
users: User[];
```

The script only adds ONE arrow: `User "*" }o-- "1" Role`

---

## Configuration and Customization

### Basic Configuration

All configurable values are at the top of each script:

```javascript
// Location of your modules
const MODULES_PATH = path.join(SERVER_ROOT, 'src', 'modules');

// Pattern to identify entity files
const ENTITY_FILE_PATTERN = /\.entity\.ts$/;

// Where to save generated diagrams
const OUTPUT_DIR = path.join(__dirname, '..', 'docs', 'uml');
```

### Customization Examples

#### Example 1: Different Entity Pattern

If your project uses `.model.ts` instead of `.entity.ts`:

```javascript
// Change this line:
const ENTITY_FILE_PATTERN = /\.entity\.ts$/;

// To this:
const ENTITY_FILE_PATTERN = /\.model\.ts$/;
```

#### Example 2: Different Module Location

If your modules are in `src/app/modules`:

```javascript
// Change this line:
const MODULES_PATH = path.join(SERVER_ROOT, 'src', 'modules');

// To this:
const MODULES_PATH = path.join(SERVER_ROOT, 'src', 'app', 'modules');
```

#### Example 3: Different Output Location

If you want diagrams in `documentation/uml`:

```javascript
// Change this line:
const OUTPUT_DIR = path.join(__dirname, '..', 'docs', 'uml');

// To this:
const OUTPUT_DIR = path.join(__dirname, '..', 'documentation', 'uml');
```

#### Example 4: Multiple Entity Patterns

If you have both `.entity.ts` and `.model.ts`:

```javascript
// Change this line:
const ENTITY_FILE_PATTERN = /\.entity\.ts$/;

// To this (matches either pattern):
const ENTITY_FILE_PATTERN = /\.(entity|model)\.ts$/;
```

---

## Usage Examples

### Running the Scripts

#### Option 1: Run Both Scripts

```bash
node scripts/run-plantuml-generation.js
```

This executes both individual and combined generation in sequence.

#### Option 2: Run Individual Script Only

```bash
node scripts/generate-plantuml.js
```

Generates only per-module diagrams.

#### Option 3: Run Combined Script Only

```bash
node scripts/generate-plantuml-combined.js
```

Generates only the combined diagram.

#### Option 4: Through npm Scripts

Add to your `package.json`:

```json
{
  "scripts": {
    "plantuml:gen": "node scripts/generate-plantuml.js",
    "plantuml:gen:combined": "node scripts/generate-plantuml-combined.js",
    "plantuml:gen:all": "npm run plantuml:gen && npm run plantuml:gen:combined"
  }
}
```

Then run:
```bash
npm run plantuml:gen:all
```

### Automated Execution

#### On Git Commit (using lint-staged)

Install `lint-staged`:
```bash
npm install -D lint-staged
```

Configure in `package.json`:
```json
{
  "lint-staged": {
    "**/*.entity.ts": [
      "node scripts/run-plantuml-generation.js",
      "git add docs/uml/"
    ]
  }
}
```

Now diagrams regenerate automatically when you commit entity changes.

#### On File Watch (using nodemon)

Install `nodemon`:
```bash
npm install -D nodemon
```

Add script:
```json
{
  "scripts": {
    "plantuml:watch": "nodemon --watch 'src/**/*.entity.ts' --exec 'npm run plantuml:gen:all'"
  }
}
```

Run:
```bash
npm run plantuml:watch
```

Diagrams regenerate whenever you save an entity file.

### Viewing Generated Diagrams

#### Method 1: VS Code Extension

1. Install "PlantUML" extension by jebbs
2. Open any `.puml` file
3. Press `Alt+D` to preview
4. Press `Ctrl+Shift+E` to export as PNG/SVG

#### Method 2: Online Viewer

1. Open http://www.plantuml.com/plantuml/uml/
2. Copy-paste the contents of your `.puml` file
3. View the rendered diagram
4. Download as PNG/SVG

#### Method 3: Command Line

Install PlantUML CLI:
```bash
# On macOS
brew install plantuml

# On Ubuntu/Debian
sudo apt-get install plantuml

# Using npm
npm install -g node-plantuml
```

Generate images:
```bash
# Single file
plantuml docs/uml/users.puml

# All files
plantuml docs/uml/*.puml

# Specify output format
plantuml -tsvg docs/uml/users.puml
```

---

## Adapting for Other Projects

### Adapting for a Different Language Framework

While these scripts are written for TypeScript, the concept applies to any language:

#### Python (Django/SQLAlchemy)

**Entity Pattern:**
```python
# File: models.py
class User(Base):
    id = Column(Integer, primary_key=True)
    role_id = Column(Integer, ForeignKey('roles.id'))
    role = relationship("Role", back_populates="users")
```

**Adaptation Strategy:**
1. Change file pattern to `models.py`
2. Replace `tplant` with a Python AST parser
3. Look for SQLAlchemy `relationship()` declarations
4. Extract foreign key relationships

#### Java (Spring/Hibernate)

**Entity Pattern:**
```java
@Entity
public class User {
    @ManyToOne
    @JoinColumn(name = "role_id")
    private Role role;
}
```

**Adaptation Strategy:**
1. Change file pattern to `.java` with `@Entity` annotation
2. Use Java reflection or AST parser
3. Look for JPA annotations (@ManyToOne, @OneToMany)
4. Extract relationship information

#### C# (Entity Framework)

**Entity Pattern:**
```csharp
public class User {
    public int RoleId { get; set; }
    public Role Role { get; set; }
}
```

**Adaptation Strategy:**
1. Change file pattern to `.cs` files
2. Use Roslyn (C# compiler API) or similar
3. Look for navigation properties
4. Extract foreign key conventions

### Adapting for Different Project Structures

#### Flat Structure (all entities in one folder)

```
src/
  └── entities/
      ├── user.entity.ts
      ├── role.entity.ts
      └── course.entity.ts
```

**Modification:**
```javascript
// Instead of scanning modules
const ENTITIES_PATH = path.join(SERVER_ROOT, 'src', 'entities');

// Treat all entities as one "module"
const modules = [{
  name: 'all-entities',
  entityFiles: findEntityFiles(ENTITIES_PATH)
}];
```

#### Monorepo Structure (multiple projects)

```
packages/
  ├── api/
  │   └── src/entities/
  ├── admin/
  │   └── src/entities/
  └── worker/
      └── src/entities/
```

**Modification:**
```javascript
// Scan multiple root directories
const ROOTS = ['packages/api', 'packages/admin', 'packages/worker'];

for (const root of ROOTS) {
  const modulesPath = path.join(root, 'src', 'entities');
  // Process each...
}
```

---

## Troubleshooting

### Common Issues and Solutions

#### Issue 1: "No modules found"

**Symptom:**
```
⚠️  No modules with entities found!
Searched in: /path/to/src/modules
```

**Possible Causes:**
1. Wrong `MODULES_PATH` configuration
2. Entity files don't match the pattern
3. No entity files exist yet

**Solutions:**
```javascript
// 1. Verify the path
console.log('Searching in:', MODULES_PATH);
console.log('Directory exists:', fs.existsSync(MODULES_PATH));

// 2. Check your entity file names
// Must end with .entity.ts (or your custom pattern)

// 3. Create a test entity to verify
```

#### Issue 2: "tplant command not found"

**Symptom:**
```
Error: Command failed: npx tplant
```

**Solution:**
```bash
# Install tplant as dev dependency
npm install -D tplant

# Or globally
npm install -g tplant

# Verify installation
npx tplant --version
```

#### Issue 3: Missing Relationships in Diagram

**Symptom:**
Classes appear but arrows are missing.

**Possible Causes:**
1. Decorators not using arrow function syntax
2. Target class name doesn't match actual class
3. Circular imports causing parsing issues

**Solutions:**
```typescript
// ✗ Wrong - string literal
@ManyToOne('Role')
role: Role;

// ✓ Correct - arrow function
@ManyToOne(() => Role)
role: Role;

// ✗ Wrong - mismatched names
@ManyToOne(() => UserRole)  // expects "UserRole"
role: Role;                  // actual class is "Role"

// ✓ Correct - matching names
@ManyToOne(() => Role)
role: Role;
```

#### Issue 4: Invalid Regular Expression Error

**Symptom:**
```
SyntaxError: Invalid regular expression: /*.entity.ts/
```

**Cause:**
Pattern is a string instead of regex.

**Solution:**
```javascript
// ✗ Wrong
const ENTITY_FILE_PATTERN = '*.entity.ts';

// ✓ Correct
const ENTITY_FILE_PATTERN = /\.entity\.ts$/;
```

#### Issue 5: Entities in Nested Folders Not Found

**Symptom:**
Only entities in the root of each module are found.

**Cause:**
Recursive search not working properly.

**Solution:**
Verify the `findEntityFiles` function is being called recursively:
```javascript
if (item.isDirectory()) {
  // Must call itself recursively
  entityFiles = entityFiles.concat(findEntityFiles(fullPath, baseDir));
}
```

---

## Best Practices

### 1. Naming Conventions

**Entity Files:**
```
✓ user.entity.ts
✓ user-profile.entity.ts
✓ course-enrollment.entity.ts

✗ user.ts (missing .entity)
✗ user.model.ts (unless you configure for .model)
✗ UserEntity.ts (inconsistent casing)
```

**Module Folders:**
```
✓ users/
✓ course-management/
✓ authentication/

✗ Users/ (inconsistent casing)
✗ user_management/ (use kebab-case)
```

### 2. Version Control

**Include in Git:**
```gitignore
# Include generated diagrams for review
docs/uml/*.puml
```

**Benefits:**
- Team can review diagram changes in PRs
- Historical record of model evolution
- No need to regenerate for new developers

### 3. Documentation Integration

**Link from README:**
```markdown
## Database Schema

View our entity relationships:
- [Users Module](docs/uml/users.puml)
- [Courses Module](docs/uml/courses.puml)
- [Complete Domain Model](docs/uml/_combined.puml)
```

### 4. CI/CD Integration

**Add to CI Pipeline:**
```yaml
# .github/workflows/ci.yml
- name: Generate UML Diagrams
  run: npm run plantuml:gen:all

- name: Check for changes
  run: |
    if [[ $(git status --porcelain) ]]; then
      echo "Diagrams are out of date!"
      exit 1
    fi
```

This ensures diagrams are always up-to-date.

### 5. Performance Optimization

**For Large Projects:**

Cache entity file discovery:
```javascript
// Add caching
let cachedEntityFiles = null;

function getModulesWithEntities(useCache = false) {
  if (useCache && cachedEntityFiles) {
    return cachedEntityFiles;
  }

  const modules = /* ...discovery logic... */;
  cachedEntityFiles = modules;
  return modules;
}
```

### 6. Error Handling

**Add Validation:**
```javascript
function validateEntityFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');

  // Check for required decorator
  if (!content.includes('@Entity')) {
    console.warn(`Warning: ${filePath} missing @Entity decorator`);
  }

  // Check for proper exports
  if (!content.includes('export class')) {
    console.warn(`Warning: ${filePath} doesn't export a class`);
  }
}
```

---

## Conclusion

These scripts provide a robust, automated solution for keeping your database schema documentation up-to-date. The system is:

- **Flexible**: Works with various project structures
- **Maintainable**: Simple JavaScript/Node.js code
- **Extensible**: Easy to customize for your needs
- **Reliable**: Generates consistent, standard UML diagrams

### Key Takeaways

1. Entity files must follow naming convention (`.entity.ts`)
2. Scripts recursively search for entities (no rigid folder structure)
3. Relationships are extracted from ORM decorators
4. Two scripts: individual per module, and combined overview
5. Output is PlantUML text format (version-control friendly)
6. Easily adaptable to other languages/frameworks

### Next Steps

1. Install dependencies: `npm install -D tplant`
2. Configure paths in script files
3. Run scripts: `node scripts/run-plantuml-generation.js`
4. View diagrams with PlantUML viewer
5. Integrate into your development workflow
6. Customize as needed for your project

---

## Additional Resources

### PlantUML Documentation
- Official Website: https://plantuml.com
- Language Reference: https://plantuml.com/class-diagram
- Online Editor: http://www.plantuml.com/plantuml/uml/

### TypeORM Documentation
- Relationships Guide: https://typeorm.io/relations
- Entity Decorators: https://typeorm.io/entities

### Tool Documentation
- tplant GitHub: https://github.com/bafolts/tplant
- Node.js File System: https://nodejs.org/api/fs.html
- Regular Expressions: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions

---

**Document Version:** 1.0
**Last Updated:** November 10, 2025
**Maintained By:** Development Team
**Questions?** Open an issue in the project repository
