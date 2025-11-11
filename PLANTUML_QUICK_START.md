# PlantUML Generation - Quick Start Guide

**Version:** 1.1  
**Last Updated:** November 10, 2025  
**For:** Developers who want to quickly understand and use the PlantUML generation system

> **Note:** These scripts are optimized for **NestJS + TypeORM** projects. They may require adjustments for other frameworks.

---

## What Does This Do?

Automatically generates UML class diagrams from your TypeScript entity files. When you modify your database entities, the diagrams update automatically.

**Input:** TypeScript entity files (`.entity.ts`)  
**Output:** PlantUML diagram files (`.puml`)

---

## Quick Setup

### 1. Install Dependencies

```bash
npm install -D tplant
```

### 2. Verify Your Project Structure

Your entities should end with `.entity.ts`:

```
src/modules/
  ├── users/
  │   └── user.entity.ts
  └── courses/
      └── course.entity.ts
```

### 3. Run the Scripts

```bash
# Generate all diagrams
node scripts/run-plantuml-generation.js

# Or use npm scripts (if configured)
npm run plantuml:gen:all
```

---

## What Gets Generated?

### Individual Module Diagrams

One `.puml` file per module:
- `docs/uml/users.puml`
- `docs/uml/courses.puml`
- etc.

### Combined Diagram

One file with all entities:
- `docs/uml/_combined.puml`

---

## How It Works

### 1. **Finds Entity Files**
- Recursively searches your modules for `*.entity.ts` files
- Works with any folder structure (flat, nested, DDD-style)

### 2. **Extracts Class Information**
- Uses `tplant` to convert TypeScript classes to PlantUML
- Captures properties, types, methods

### 3. **Extracts Relationships**
- Scans for TypeORM decorators:
  - `@ManyToOne(() => Class)` → Many-to-one relationship
  - `@OneToOne(() => Class)` → One-to-one relationship
  - `@ManyToMany(() => Class)` → Many-to-many relationship

### 4. **Generates Diagrams**
- Creates PlantUML text files
- Adds relationship arrows with proper cardinality

---

## Example

### Your Entity Code

```typescript
@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  email: string;

  @ManyToOne(() => Role)
  @JoinColumn({ name: 'roleId' })
  role: Role;
}
```

### Generated Diagram

```plantuml
@startuml
class User {
  +id: number
  +email: string
  +role: Role
}

class Role {
  +id: number
  +name: string
}

' Relationships
User "*" }o-- "1" Role
@enduml
```

### Visual Result

The diagram shows `User` connected to `Role` with a many-to-one arrow.

---

## Viewing Your Diagrams

### Option 1: VS Code Extension
1. Install "PlantUML" extension
2. Open any `.puml` file
3. Press `Alt+D` to preview

### Option 2: Online
1. Go to http://www.plantuml.com/plantuml/uml/
2. Paste your `.puml` file content
3. View the rendered diagram

### Option 3: Command Line
```bash
# Install PlantUML
brew install plantuml  # macOS
apt-get install plantuml  # Linux

# Generate PNG
plantuml docs/uml/users.puml
```

---

## Configuration

All settings are at the top of each script:

```javascript
// Where your modules are located
const MODULES_PATH = path.join(SERVER_ROOT, 'src', 'modules');

// What files to look for
const ENTITY_FILE_PATTERN = /\.entity\.ts$/;

// Where to save diagrams
const OUTPUT_DIR = path.join(__dirname, '..', 'docs', 'uml');
```

### Common Customizations

**Different entity pattern:**
```javascript
const ENTITY_FILE_PATTERN = /\.model\.ts$/;  // For .model.ts files
```

**Different modules location:**
```javascript
const MODULES_PATH = path.join(SERVER_ROOT, 'src', 'app', 'modules');
```

**Different output folder:**
```javascript
const OUTPUT_DIR = path.join(__dirname, '..', 'documentation', 'diagrams');
```

---

## Automation

### On Git Commit (Recommended)

Add to your `package.json`:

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

### On File Save

```json
{
  "scripts": {
    "plantuml:watch": "nodemon --watch 'src/**/*.entity.ts' --exec 'npm run plantuml:gen:all'"
  }
}
```

Run `npm run plantuml:watch` and diagrams update whenever you save an entity file.

---

## The Three Scripts

### 1. `generate-plantuml.js`
- Generates one diagram per module
- Good for focusing on specific modules

### 2. `generate-plantuml-combined.js`
- Generates one diagram with all modules
- Good for seeing the big picture
- Shows cross-module relationships

### 3. `plantuml-utils.js` (NEW in v1.1)
- Shared utility functions
- Handles relationship extraction
- Provides caching and validation
- Used by both generation scripts

---

## Understanding Relationships

### UML Arrow Notation

```plantuml
' Many users belong to one role
User "*" }o-- "1" Role

' One user has one profile
User "1" -- "1" Profile

' Many students enroll in many courses
Student "*" }o--o{ "*" Course
```

### How They're Detected

The scripts scan your entity files for TypeORM decorators:

```typescript
// This creates: User "*" }o-- "1" Role
@ManyToOne(() => Role)
role: Role;

// This creates: User "1" -- "1" Profile
@OneToOne(() => Profile)
profile: Profile;

// This creates: User "*" }o--o{ "*" Course
@ManyToMany(() => Course)
courses: Course[];
```

---

## Troubleshooting

### "No modules found"
- Check `MODULES_PATH` points to correct location
- Ensure entity files end with `.entity.ts`

### "tplant command not found"
```bash
npm install -D tplant
```

### Missing relationships in diagram
- Verify decorators use arrow functions: `@ManyToOne(() => Class)`
- Not string literals: `@ManyToOne('Class')` ❌

### Relationships not showing for multi-line decorators
This is now supported in v1.1! Works with:
```typescript
@ManyToOne(() => Course, (course) => course.classes)
@JoinColumn({ name: 'courseId' })
course: Course;
```

---

## Key Features (v1.1 Improvements)

✅ **File Caching** - Faster performance on large projects  
✅ **Enhanced Regex** - Handles decorators with options and callbacks  
✅ **Smart Deduplication** - Prevents duplicate arrows  
✅ **Validation** - Warns about common mistakes  
✅ **Consistent Output** - Sorted relationships for better version control  
✅ **Shared Utilities** - Cleaner, more maintainable code

---

## NPM Scripts Setup

Add these to your `package.json`:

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

---

## Project Structure Requirements

### ✅ Flexible - Works With:
```
modules/
  └── users/
      └── user.entity.ts            ← Works!

modules/
  └── users/
      └── domain/
          └── entities/
              └── user.entity.ts    ← Works!

modules/
  └── users/
      ├── user.entity.ts            ← Works!
      └── sub-folder/
          └── profile.entity.ts     ← Works!
```

### ❌ Requirements:
1. Files must end with `.entity.ts`
2. Files must export a class with `@Entity()` decorator
3. Relationships must use arrow functions in decorators

---

## When to Regenerate Diagrams

**Automatically:**
- After committing entity changes (if using lint-staged)
- After saving entity files (if using watch mode)

**Manually:**
- After adding new entities
- After modifying relationships
- After changing entity properties

---

## Best Practices

### 1. Version Control
```gitignore
# Include diagrams in Git
docs/uml/*.puml
```
Benefits: Team can review diagram changes in PRs

### 2. CI/CD Integration
```yaml
# Check diagrams are up-to-date
- name: Generate diagrams
  run: npm run plantuml:gen:all
- name: Check for changes
  run: git diff --exit-code docs/uml/
```

### 3. Documentation Links
Link from your README:
```markdown
## Database Schema
- [Users Module](docs/uml/users.puml)
- [Full Domain Model](docs/uml/_combined.puml)
```

---

## Next Steps

1. ✅ Run the scripts to generate your first diagrams
2. ✅ Install a PlantUML viewer to see the results
3. ✅ Set up automation (lint-staged or watch mode)
4. ✅ Commit the generated diagrams to Git

---

## Need More Details?

- **Technical Deep Dive:** See `PLANTUML_GENERATION_GUIDE.md`
- **Developer Documentation:** See `README.md`
- **Code Issues:** Check the inline comments in the scripts

---

## Quick Reference Card

| Task | Command |
|------|---------|
| Generate all diagrams | `npm run plantuml:gen:all` |
| Generate per-module only | `npm run plantuml:gen` |
| Generate combined only | `npm run plantuml:gen:combined` |
| View in VS Code | `Alt+D` on `.puml` file |
| Export to PNG | `plantuml file.puml` |

| File Pattern | Purpose |
|--------------|---------|
| `*.entity.ts` | Entity files to scan |
| `docs/uml/*.puml` | Generated diagrams |
| `_combined.puml` | All modules together |

| Decorator | Arrow | Meaning |
|-----------|-------|---------|
| `@ManyToOne` | `}o--` | Many to one |
| `@OneToOne` | `--` | One to one |
| `@ManyToMany` | `}o--o{` | Many to many |

---

**Questions?** Check the full guide or open an issue in the repository.
