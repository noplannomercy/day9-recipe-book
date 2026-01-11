# 📖 Recipe Book

A modern, full-stack recipe management application built with Next.js 16, TypeScript, PostgreSQL, and Drizzle ORM.

![Next.js](https://img.shields.io/badge/Next.js-16.1.1-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Latest-blue?style=flat-square&logo=postgresql)
![Drizzle ORM](https://img.shields.io/badge/Drizzle-ORM-green?style=flat-square)

## ✨ Features

### Core Functionality
- ✅ **CRUD Operations**: Create, read, update, and delete recipes with full transaction support
- ✅ **Dynamic Form Fields**: Add/remove ingredients and instructions on the fly
- ✅ **Smart Search**: Search by recipe name, description, or ingredients (with EXISTS subquery)
- ✅ **Advanced Filtering**: Filter by category, difficulty, cooking time, and favorites
- ✅ **URL State Management**: Share filtered views with URL parameters
- ✅ **Responsive Design**: Mobile-first design (320px+) with tablet and desktop layouts

### Technical Highlights
- 🔒 **Type Safety**: Strict TypeScript with zero errors
- ⚡ **Performance**: Connection pooling, database indexes, 300ms debounce
- 🎨 **Modern UI**: shadcn/ui components with Tailwind CSS
- 🔄 **Optimistic Updates**: Instant feedback on favorite toggles
- 🚦 **Loading States**: Suspense boundaries and skeleton loaders
- 🛡️ **Error Handling**: Comprehensive error handling with user-friendly messages
- 🔐 **SQL Injection Safe**: Parameterized queries via Drizzle ORM

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ (tested with v22.15.0)
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd day9-recipe-book
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
# Create .env file
echo "DATABASE_URL=postgresql://budget:budget123@localhost:5432/recipe_book" > .env
```

4. **Set up the database**
```bash
# Generate migrations
npx drizzle-kit generate

# Apply migrations
npx drizzle-kit push

# (Optional) Open Drizzle Studio
npx drizzle-kit studio
```

5. **Run the development server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
app/
├── actions/              # Server actions
│   ├── recipes.ts       # CRUD operations (6 functions)
│   └── stats.ts         # Statistics (future use)
├── components/          # React components (11 total)
│   ├── header.tsx       # App header with "Add Recipe"
│   ├── filter-bar.tsx   # Search and filters
│   ├── recipe-form.tsx  # Dynamic recipe form
│   ├── recipe-list.tsx  # Server: Recipe fetching
│   ├── recipe-card.tsx  # Client: Recipe card with actions
│   └── ...
├── recipes/[id]/        # Dynamic routes
│   ├── page.tsx        # Recipe detail page
│   └── not-found.tsx   # 404 page
└── page.tsx            # Home page

lib/
├── db/
│   ├── schema.ts       # Database schema (3 tables)
│   └── index.ts        # Database connection
├── constants.ts        # App constants
└── utils.ts            # Utilities

types/
└── recipe.ts           # TypeScript types
```

## 🗄️ Database Schema

### Tables
- **recipes**: Main recipe table with metadata
  - Indexes on: category, difficulty, isFavorite, createdAt
- **ingredients**: Recipe ingredients with order
  - CASCADE delete on recipe deletion
- **instructions**: Step-by-step cooking instructions
  - CASCADE delete on recipe deletion

### Key Features
- 6 database indexes for optimized queries
- CASCADE delete for referential integrity
- Connection pooling (max: 10 connections)
- Transaction support for multi-table operations

## 🎯 Tech Stack

### Frontend
- **Next.js 16.1.1** - React framework with App Router
- **TypeScript** - Strict type checking
- **Tailwind CSS** - Utility-first CSS
- **shadcn/ui** - High-quality React components

### Backend
- **Next.js Server Actions** - Type-safe API layer
- **PostgreSQL** - Relational database
- **Drizzle ORM** - TypeScript ORM with full type inference

### Development
- **Turbopack** - Fast development server
- **ESLint** - Code linting
- **TypeScript Compiler** - Type checking

## 🔑 Key Features Explained

### 1. Dynamic Form Fields
Add or remove ingredients and instructions dynamically with validation:
```typescript
// Empty items automatically filtered before submission
const cleanedIngredients = ingredients.filter(ing => ing.name && ing.amount)
```

### 2. Smart Search with Ingredient Matching
Search finds recipes by name, description, or ingredients:
```typescript
// Uses EXISTS subquery for ingredient search
const ingredientMatch = exists(
  db.select().from(ingredients)
    .where(and(
      eq(ingredients.recipeId, recipes.id),
      ilike(ingredients.name, `%${search}%`)
    ))
)
```

### 3. URL State Management
Filters persist in URL for easy sharing:
```
/?search=김치&category=korean&difficulty=easy
```

### 4. Duplicate Submission Prevention
Forms and delete operations protected:
```typescript
const [isSubmitting, setIsSubmitting] = useState(false)
if (isSubmitting) return // Prevent duplicate submissions
```

## 🧪 Testing

### TypeScript Check
```bash
npx tsc --noEmit
# Should return 0 errors
```

### Manual Testing
1. **CRUD Operations**: Create, edit, delete recipes
2. **Search**: Test by recipe name and ingredient
3. **Filters**: Test all 5 filter types
4. **Validation**: Try invalid inputs
5. **Responsive**: Test on different screen sizes

### Database Verification
```bash
npx drizzle-kit studio
# Verify CASCADE deletes, data integrity
```

## 📊 Performance

- **TypeScript Errors**: 0
- **Build Time**: ~1 second (Turbopack)
- **Page Load**: <500ms
- **Filter Debounce**: 300ms
- **Database Indexes**: 6
- **Connection Pool**: Max 10 connections

## 🎨 UI Components

Built with shadcn/ui:
- Dialog, Input, Textarea, Select, Button, Label
- Card, Badge (for recipe display)
- Fully customizable with Tailwind CSS

## 📝 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npx tsc --noEmit    # Type check
```

## 🔒 Security

- **SQL Injection**: Protected via Drizzle ORM parameterized queries
- **XSS**: React automatic escaping
- **Type Safety**: Strict TypeScript mode
- **Validation**: Client and server-side validation

## 🌟 Highlights

- **Zero TypeScript Errors**: Strict mode with full type safety
- **Transaction Support**: Multi-table operations are atomic
- **Optimized Queries**: Efficient database access with indexes
- **Modern Architecture**: Server Components + Client Components pattern
- **Error Handling**: Comprehensive error messages in Korean
- **Loading States**: Suspense and skeleton loaders
- **Responsive**: Works on all devices (320px+)

## 📖 Documentation

Comprehensive documentation available in `/docs`:
- `PRD.md` - Product requirements
- `ARCHITECTURE.md` - System design with diagrams
- `DATABASE.md` - Database schema details
- `PHASE3-TESTS.md` - Form testing results
- `PHASE6-FINAL.md` - Final verification report

See `CLAUDE.md` for implementation guide and patterns.

## 🚧 Development Timeline

Total development time: **~135 minutes (2h 15min)**

- Phase 1: Database Setup (20 min)
- Phase 2: Server Actions (30 min)
- Phase 3: Recipe Form (25 min)
- Phase 4: Recipe Display (25 min)
- Phase 5: Filtering & Search (20 min)
- Phase 6: Polish & Testing (15 min)

## 🎯 Success Criteria (All Met ✅)

- [x] CRUD operations with transactions
- [x] Search by title/description/ingredients
- [x] 5 filters with URL state
- [x] Responsive design
- [x] Form validation
- [x] Duplicate submission prevention
- [x] Empty state handling
- [x] Loading states
- [x] TypeScript strict mode (0 errors)
- [x] Performance optimized

## 🔮 Future Enhancements

Potential features for v2:
- [ ] User authentication
- [ ] Recipe ratings and reviews
- [ ] Image upload (vs URL input)
- [ ] Recipe tags (many-to-many)
- [ ] Pagination for large datasets
- [ ] Recipe sharing (social media)
- [ ] Print/PDF export
- [ ] Nutritional information
- [ ] Shopping list generation
- [ ] Real-time collaboration

## 🤝 Contributing

This is a learning project, but contributions are welcome!

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Database ORM by [Drizzle](https://orm.drizzle.team/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)

---

**Status**: ✅ Production Ready
**Last Updated**: 2026-01-11
**Version**: 1.0.0

Made with ❤️ using Next.js and TypeScript
