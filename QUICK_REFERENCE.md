# Quick Reference - Command Cheat Sheet

## 🚀 Essential Commands

### First Time Setup
```bash
# Navigate to repository
cd plantuml-generator-repository

# Install dependencies
npm install

# Run example to test
npm run generate
```

### Daily Usage
```bash
# Generate all diagrams (individual + combined)
npm run generate

# Generate only individual module diagrams
npm run generate:individual

# Generate only combined diagram
npm run generate:combined
```

## 📂 Important Files

| File | Purpose |
|------|---------|
| `README.md` | Start here - main documentation |
| `PLANTUML_QUICK_START.md` | 5-minute quick guide |
| `PLANTUML_GENERATION_GUIDE.md` | Complete technical guide |
| `scripts/README.md` | Implementation details |
| `example-project/README.md` | Example project docs |

## 🔧 Customization

### Change Entity Pattern
Edit in `scripts/generate-plantuml.js` and `scripts/generate-plantuml-combined.js`:
```javascript
const ENTITY_FILE_PATTERN = /\.entity\.ts$/;  // Change this
```

### Change Modules Path
```javascript
const MODULES_PATH = path.join(PROJECT_ROOT, 'src', 'modules');  // Change this
```

### Change Output Directory
```javascript
const OUTPUT_DIR = path.join(__dirname, '..', 'docs', 'uml');  // Change this
```

## 📊 Viewing Diagrams

### Method 1: VS Code (Recommended)
1. Install PlantUML extension
2. Open `.puml` file
3. Press `Alt+D`

### Method 2: Online
```
http://www.plantuml.com/plantuml/uml/
```

### Method 3: Command Line
```bash
plantuml docs/uml/users.puml
```

## 🐛 Troubleshooting

### "No modules found"
```bash
# Check paths in script
# Make sure entity files end with .entity.ts
```

### "tplant command not found"
```bash
npm install -D tplant
```

### Missing relationships
```typescript
// Use arrow functions (✅ Correct)
@ManyToOne(() => User)

// Don't use strings (❌ Wrong)
@ManyToOne('User')
```

## 📋 File Structure Quick Reference

```
plantuml-generator-repository/
├── scripts/              # Core scripts
├── example-project/      # Working example
├── docs/uml/             # Generated diagrams
├── *.md                  # Documentation
└── package.json          # Dependencies
```

## 🎯 Quick Tips

- **Always run from repository root**: `npm run generate`
- **Check output directory**: `ls -lh docs/uml/`
- **View logs**: Terminal output shows what was generated
- **Test with example**: Fastest way to verify it works
- **Read Quick Start**: Only 5 minutes to understand basics

## 📞 Need Help?

1. Check `PLANTUML_QUICK_START.md` (5 min)
2. Check `PLANTUML_GENERATION_GUIDE.md` (20 min)
3. Check `scripts/README.md` (technical details)
4. Open an issue on GitHub

---

**Pro Tip:** Bookmark this file for quick command reference!
