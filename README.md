# Figma-Style Font System

A complete, production-ready font management system with custom font uploads, S3 storage, and unified Google Fonts + custom font loading.

## 🎯 **System Overview**

This system replicates Figma's font management capabilities:
- **Backend**: Fastify API with AWS S3 integration
- **Frontend**: Next.js with unified font loading
- **Storage**: PostgreSQL + AWS S3
- **Features**: Custom font uploads, Google Fonts integration, real-time preview

## 🏗️ **Architecture**

### **Backend (Fastify + S3)**
- Font upload API with multipart support
- AWS S3 integration with proper CORS
- PostgreSQL metadata storage with Prisma
- Multi-tenant font isolation
- Signed URL generation for private fonts

### **Frontend (Next.js + React)**
- Unified font loader supporting Google Fonts + S3 fonts
- FontFace API for custom font loading
- Virtualized font picker for performance
- Drag & drop font uploader
- FOUC prevention with preloading

## 🚀 **Quick Start**

### **1. Backend Setup**
```bash
cd backend
npm install
cp .env.example .env
# Configure AWS credentials in .env
npx prisma migrate dev
npm run dev  # Starts on port 3001
```

### **2. Frontend Setup**
```bash
# In project root
pnpm install
cp .env.local.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:3001
pnpm dev  # Starts on port 3000
```

### **3. AWS S3 Configuration**

**Bucket CORS Policy:**
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": ["ETag"]
  }
]
```

**Bucket Policy (Public Read):**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::your-bucket-name/fonts/*"
    }
  ]
}
```

## 📡 **API Endpoints**

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/fonts/upload` | Upload custom font file |
| `GET` | `/api/fonts` | List all fonts (Google + Custom) |
| `GET` | `/api/fonts/:id/signed-url` | Get signed S3 URL |
| `DELETE` | `/api/fonts/:id` | Delete custom font |

### **Upload Example**
```javascript
const formData = new FormData()
formData.append('file', fontFile)
formData.append('family', 'My Custom Font')
formData.append('category', 'sans-serif')

const response = await fetch('/api/fonts/upload', {
  method: 'POST',
  body: formData,
  headers: { 'x-tenant-id': 'tenant123' }
})
```

## 🎨 **Frontend Usage**

### **Basic Font Picker**
```tsx
import FontPicker from './components/FontPicker'

function MyApp() {
  const [selectedFont, setSelectedFont] = useState('Inter')

  return (
    <FontPicker
      selectedFont={selectedFont}
      onFontSelect={setSelectedFont}
      tenantId="tenant123"
      showUploadedOnly={false}
    />
  )
}
```

### **Font Uploader**
```tsx
import FontUploader from './components/FontUploader'

function MyApp() {
  const handleFontUploaded = (font) => {
    console.log('New font:', font.family)
  }

  return (
    <FontUploader
      tenantId="tenant123"
      onFontUploaded={handleFontUploaded}
    />
  )
}
```

### **Unified Font Loader**
```tsx
import { useUnifiedFontLoader } from './hooks/useUnifiedFontLoader'

function MyComponent() {
  const { loadFont, preloadFont, loadedFonts } = useUnifiedFontLoader()

  const handleLoadFont = async () => {
    // Google Font
    await loadFont({
      family: 'Roboto',
      source: 'google',
      category: 'sans-serif',
      variants: ['400', '700']
    })

    // Custom S3 Font
    await loadFont({
      family: 'My Custom Font',
      source: 'custom',
      category: 'sans-serif',
      variants: ['400'],
      url: 'https://bucket.s3.amazonaws.com/fonts/custom-font.woff2'
    })
  }
}
```

## 🗄️ **Database Schema**

```prisma
model Font {
  id          String   @id @default(cuid())
  family      String   // Font family name
  displayName String?  // Display name (optional)
  category    String   // sans-serif, serif, monospace, etc.
  source      String   // "google" | "custom" | "system"
  variants    String[] // ["400", "500", "700", "400italic"]
  subsets     String[] // ["latin", "latin-ext"]
  
  // Custom font fields
  s3Url       String?  // Public S3 URL
  s3Key       String?  // S3 object key
  fileName    String?  // Original filename
  fileSize    Int?     // File size in bytes
  mimeType    String?  // MIME type
  
  // Multi-tenant
  tenantId    String?  // Tenant isolation
  userId      String?  // User who uploaded
  
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

## 🔧 **Configuration**

### **Environment Variables**

**Backend (.env):**
```env
DATABASE_URL="postgresql://user:pass@localhost:5432/fonts"
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
S3_BUCKET_NAME=figma-fonts
PORT=3001
FRONTEND_URL=http://localhost:3000
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_TENANT_ID=default
```

## 🎯 **Key Features**

### **Font Loading Strategy**
- **Google Fonts**: CSS link injection with `display=swap`
- **Custom Fonts**: FontFace API with proper error handling
- **Caching**: Global font cache prevents reloading
- **FOUC Prevention**: Preload critical fonts

### **Performance Optimizations**
- Virtualized font list (react-window)
- Debounced search (300ms)
- Font caching across components
- Lazy loading of non-critical fonts
- Optimized S3 delivery with CloudFront (recommended)

### **Production Considerations**
- **CDN**: Use CloudFront for S3 font delivery
- **Caching**: Set proper cache headers (1 year for fonts)
- **Compression**: Enable gzip/brotli for font files
- **Monitoring**: Track font loading performance
- **Fallbacks**: System font fallbacks for failed loads

## 🔒 **Security & Best Practices**

### **File Validation**
- MIME type checking
- File size limits (10MB)
- Supported formats: .woff2, .woff, .ttf, .otf
- Filename sanitization

### **S3 Security**
- Public read access for fonts folder only
- Signed URLs for private fonts
- Proper CORS configuration
- Bucket policies with least privilege

### **Multi-Tenancy**
- Tenant-based font isolation
- User-level permissions
- Folder structure: `fonts/{tenantId}/{fontFamily}/`

## 📈 **Scaling Considerations**

### **Database**
- Index on `(source, tenantId)` for fast queries
- Index on `(userId, tenantId)` for user fonts
- Consider read replicas for high traffic

### **Storage**
- Use CloudFront CDN for global distribution
- Consider multiple S3 regions
- Implement font compression pipeline

### **API**
- Rate limiting on upload endpoints
- Async processing for large files
- Queue system for font processing

## 🧪 **Testing**

### **Backend Tests**
```bash
cd backend
npm test
```

### **Frontend Tests**
```bash
npm run test
```

## 📦 **Dependencies**

### **Backend**
- `fastify` - Web framework
- `@aws-sdk/client-s3` - S3 integration
- `prisma` - Database ORM
- `@fastify/multipart` - File uploads

### **Frontend**
- `next` - React framework
- `react-window` - Virtualization
- `typescript` - Type safety

## 🤝 **Contributing**

1. Fork the repository
2. Create feature branch
3. Add tests for new features
4. Submit pull request

## 📄 **License**

MIT License - Production ready for commercial use!