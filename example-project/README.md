# Example Project - Employee Management System

This is a complete example TypeScript project demonstrating the PlantUML generator with a realistic domain model.

## Domain Model

The project implements an **Employee Management System** with the following entities:

### 📦 Modules

#### 1. **Users** (`users/`)
- System authentication and authorization
- Links to employees for system access
- Role-based permissions

#### 2. **Employees** (`employees/`)
- Core employee information
- Links to departments and user accounts
- Manages assigned tasks

#### 3. **Departments** (`departments/`)
- Organizational structure
- Contains multiple employees
- Budget and location management

#### 4. **Projects** (`projects/`)
- Project tracking
- Assigned team members and managers
- Status and budget management

#### 5. **Tasks** (`tasks/`)
- Individual work items
- Assigned to employees
- Belongs to projects
- Priority and status tracking

## Entity Relationships

The example demonstrates various relationship types:

- **One-to-Many**: Department ↔ Employees
- **Many-to-One**: Employees ↔ Department, Tasks ↔ Project, Tasks ↔ Employee
- **One-to-One**: User ↔ Employee
- **Many-to-Many**: Projects ↔ Team Members (Employees)

## Generating Diagrams

```bash
# From the example-project directory
npm install
npm run generate

# Or from the repository root
cd example-project
node ../scripts/run-plantuml-generation.js
```

## Expected Output

After running the generation scripts, check `../docs/uml/`:

- `departments.puml` - Department entity diagram
- `employees.puml` - Employee entity with all relationships
- `projects.puml` - Project management entities
- `tasks.puml` - Task tracking entities
- `users.puml` - User authentication entities
- `_combined.puml` - Complete domain model overview

## Adapting for Your Project

This example can serve as a template for your own projects:

1. **Copy the structure**: Use the same folder organization
2. **Modify entities**: Add/remove properties as needed
3. **Adjust relationships**: Change decorators to match your domain
4. **Update scripts**: Configure paths in the generation scripts

## Learning Resources

- 📖 [Quick Start Guide](../PLANTUML_QUICK_START.md) - Get started quickly
- 📚 [Comprehensive Guide](../PLANTUML_GENERATION_GUIDE.md) - Deep technical details
- 🔧 [Scripts README](../scripts/README.md) - Implementation documentation

---

**Note:** This is a demonstration project. Entity definitions follow TypeORM conventions and may not include all validation logic, DTOs, or business logic that a production system would require.
