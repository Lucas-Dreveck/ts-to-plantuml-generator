# TypeScript PlantUML Generator

🎓 **Academic Project** - Developed as part of Biopark University coursework

Automatically generate professional UML class diagrams from TypeScript entity files with intelligent relationship detection for TypeORM decorators.

## 🌟 Features

- ✅ **Automatic Entity Discovery** - Recursively finds all `.entity.ts` files
- ✅ **TypeORM Relationship Detection** - Extracts `@ManyToOne`, `@OneToOne`, `@ManyToMany`
- ✅ **Multi-line Decorator Support** - Handles decorators with callbacks and options
- ✅ **Smart Deduplication** - Prevents duplicate bidirectional relationships
- ✅ **File Caching** - Optimized performance for large projects
- ✅ **Validation** - Warns about common decorator mistakes
- ✅ **Individual & Combined Diagrams** - Per-module and complete overview
- ✅ **Version Control Friendly** - Text-based PlantUML format

## 📋 Requirements

- **Node.js** ≥ 18.0.0
- **npm** or **yarn**
- TypeScript project with `.entity.ts` files
- (Optional) PlantUML viewer for rendering diagrams

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Try the Example

```bash
npm run example
```

This will generate diagrams from the example entities in `example-project/`.

### 3. Use in Your Project

Copy the `scripts/` folder to your TypeScript project:

```bash
cp -r scripts/ /path/to/your/project/
cd /path/to/your/project/
npm install -D tplant
```

Configure the paths in each script (top of the file):

```javascript
// In generate-plantuml.js and generate-plantuml-combined.js
const MODULES_PATH = path.join(__dirname, 'src', 'modules'); // Your modules location
const OUTPUT_DIR = path.join(__dirname, 'docs', 'uml');      // Output directory
const ENTITY_FILE_PATTERN = /\.entity\.ts$/;                 // File pattern
```

Then run:

```bash
node scripts/run-plantuml-generation.js
```

## 📚 Documentation

This repository includes three levels of documentation:

1. **[Quick Start Guide](./PLANTUML_QUICK_START.md)** - Get up and running in minutes
2. **[Comprehensive Guide](./PLANTUML_GENERATION_GUIDE.md)** - Deep dive with examples for Python, Java, C# developers
3. **[Technical Documentation](./scripts/README.md)** - Implementation details and architecture

## 🎯 Example

### Your TypeScript Entity

```typescript
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Department } from './department.entity';

@Entity()
export class Employee {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  email: string;

  @ManyToOne(() => Department, (department) => department.employees)
  @JoinColumn({ name: 'departmentId' })
  department: Department;
}
```

### Generated PlantUML Diagram

```plantuml
@startuml
class Employee {
  +id: number
  +name: string
  +email: string
  +department: Department
}

class Department {
  +id: number
  +name: string
  +employees: Employee[]
}

' Relationships
Employee "*" }o-- "1" Department
@enduml
```

### Visual Result

The diagram shows `Employee` connected to `Department` with a many-to-one relationship arrow.

## 📁 Project Structure

```
plantuml-generator-repository/
├── scripts/
│   ├── generate-plantuml.js           # Individual module diagrams
│   ├── generate-plantuml-combined.js  # Combined diagram
│   ├── plantuml-utils.js              # Shared utilities
│   ├── run-plantuml-generation.js     # Main runner
│   └── README.md                       # Technical docs
├── example-project/
│   ├── src/
│   │   └── modules/
│   │       ├── users/
│   │       ├── departments/
│   │       ├── projects/
│   │       └── tasks/
│   └── package.json
├── docs/
│   └── uml/                            # Generated diagrams
├── PLANTUML_QUICK_START.md             # Quick guide
├── PLANTUML_GENERATION_GUIDE.md        # Comprehensive guide
├── package.json
└── README.md
```

## 🛠️ Configuration Options

All scripts have configuration constants at the top:

| Option | Default | Description |
|--------|---------|-------------|
| `MODULES_PATH` | `src/modules` | Where your entity files are located |
| `OUTPUT_DIR` | `docs/uml` | Where to save generated diagrams |
| `ENTITY_FILE_PATTERN` | `/\.entity\.ts$/` | Regex pattern to match entity files |

### Customization Examples

**For `.model.ts` files:**
```javascript
const ENTITY_FILE_PATTERN = /\.model\.ts$/;
```

**Different modules location:**
```javascript
const MODULES_PATH = path.join(__dirname, 'src', 'domain', 'models');
```

**Custom output directory:**
```javascript
const OUTPUT_DIR = path.join(__dirname, 'documentation', 'diagrams');
```

## 📊 Viewing Your Diagrams

### Option 1: VS Code Extension (Recommended)

1. Install the [PlantUML extension](https://marketplace.visualstudio.com/items?itemName=jebbs.plantuml)
2. Open any `.puml` file
3. Press `Alt+D` to preview

### Option 2: Online Viewer

Visit [PlantUML Web Server](http://www.plantuml.com/plantuml/uml/) and paste your diagram content.

### Option 3: Command Line

```bash
# Install PlantUML
brew install plantuml  # macOS
apt-get install plantuml  # Linux

# Generate PNG
plantuml docs/uml/users.puml

# Generate SVG
plantuml -tsvg docs/uml/users.puml
```

## 🔄 Automation

### Git Hooks (Recommended)

Install `lint-staged` and `husky`:

```bash
npm install -D lint-staged husky
```

Add to `package.json`:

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

Now diagrams regenerate automatically on every commit!

### Watch Mode

```json
{
  "scripts": {
    "plantuml:watch": "nodemon --watch 'src/**/*.entity.ts' --exec 'npm run generate'"
  }
}
```

Run `npm run plantuml:watch` to regenerate on every file save.

## 🧪 Example Project

The repository includes a complete working example with:

- ✅ **4 modules** (Users, Departments, Projects, Tasks)
- ✅ **Multiple relationship types** (ManyToOne, OneToOne, ManyToMany)
- ✅ **Complex scenarios** (self-referencing, bidirectional relationships)
- ✅ **Real-world patterns** (audit fields, soft deletes)

Run the example:

```bash
cd example-project
npm install
npm run generate
```

Check `docs/uml/` for the generated diagrams!

## ⚠️ Important Notes

- **Primary Framework:** These scripts are optimized for **NestJS + TypeORM**
- **Other Frameworks:** May require adjustments for Prisma, Sequelize, or other ORMs
- **Decorator Format:** Must use arrow functions: `@ManyToOne(() => Class)` not `@ManyToOne('Class')`
- **File Pattern:** Only processes files matching the configured pattern (default: `.entity.ts`)

## 🐛 Troubleshooting

### "No modules found"

Check that `MODULES_PATH` points to the correct directory and entity files match the pattern.

### "tplant command not found"

```bash
npm install -D tplant
```

### Missing relationships in diagram

Verify decorators use arrow functions:
```typescript
@ManyToOne(() => User)  // ✅ Correct
@ManyToOne('User')      // ❌ Won't detect
```

### Multi-line decorators not working

**Fixed in v1.1!** Now supports:
```typescript
@ManyToOne(() => Course, (course) => course.classes)
@JoinColumn({ name: 'courseId' })
course: Course;
```

## 🤝 Contributing

This is an academic project, but contributions are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT License - feel free to use in your own projects!

## 👨‍🎓 Academic Context

**Institution:** Biopark University  
**Course:** Software Engineering  
**Semester:** 6th  
**Group:** Grupo 5

This tool was developed to automate documentation in our academic projects and is being shared to help other students and developers.

## 🔗 Related Projects

- [tplant](https://github.com/bafolts/tplant) - TypeScript to PlantUML converter
- [PlantUML](https://plantuml.com/) - Text-based UML diagram tool
- [TypeORM](https://typeorm.io/) - TypeScript ORM

## 📞 Support

- 📖 Read the [Quick Start Guide](./PLANTUML_QUICK_START.md)
- 📚 Check the [Comprehensive Guide](./PLANTUML_GENERATION_GUIDE.md)
- 🔧 Review the [Technical Documentation](./scripts/README.md)
- 🐛 Open an issue on GitHub

---

**Made with ❤️ for the developer community**

