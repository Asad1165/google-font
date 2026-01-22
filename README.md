# Figma-Style Font Picker

A high-performance, Figma-inspired font picker component for React/Next.js with Google Fonts integration.

## Features

- 🚀 **Performance**: Virtualized list handles 1000+ fonts smoothly
- 🔍 **Search**: Real-time search with debouncing
- ⚡ **Dynamic Loading**: Fonts load only when selected
- 🎨 **Live Preview**: Font names styled in their actual font
- ⌨️ **Keyboard Navigation**: Arrow keys, Enter, Escape support
- 💾 **Caching**: Prevents reloading of already loaded fonts
- 📱 **Responsive**: Works on all screen sizes
- 🔧 **TypeScript**: Full type safety
- 🎯 **Next.js Ready**: App Router compatible

## Quick Start

### 1. Installation

```bash
npm install react-window @types/react-window
```

### 2. Environment Setup (Optional)

For access to all 1000+ Google Fonts, get an API key:

1. Visit [Google Fonts API](https://developers.google.com/fonts/docs/developer_api)
2. Create an API key
3. Add to `.env.local`:

```env
NEXT_PUBLIC_GOOGLE_FONTS_API_KEY=your_api_key_here
```

Without an API key, the component uses 20 popular fonts as fallback.

### 3. Usage

```tsx
import FontPicker from './components/FontPicker'

function MyComponent() {
  const [selectedFont, setSelectedFont] = useState('Inter')

  return (
    <FontPicker
      selectedFont={selectedFont}
      onFontSelect={setSelectedFont}
      placeholder="Choose a font..."
    />
  )
}
```

### 4. Development

```bash
npm run dev
```

## Component API

### FontPicker Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `selectedFont` | `string` | `'Inter'` | Currently selected font family |
| `onFontSelect` | `(fontFamily: string) => void` | - | Callback when font is selected |
| `placeholder` | `string` | `'Select a font...'` | Placeholder text |
| `className` | `string` | `''` | Additional CSS classes |

## Architecture

### Components
- **FontPicker**: Main component with dropdown and search
- **FontItem**: Virtualized list item component

### Hooks
- **useGoogleFonts**: Fetches and manages Google Fonts data
- **useFontLoader**: Handles dynamic font loading and caching
- **useDebounce**: Debounces search input for performance

### Key Features

#### Virtualized List
Uses `react-window` to render only visible items, enabling smooth scrolling through 1000+ fonts.

#### Dynamic Font Loading
Fonts are loaded on-demand using:
- Google Fonts CSS API for broad compatibility
- FontFace API for better control and performance
- Automatic fallback between methods

#### Smart Caching
- Prevents reloading already loaded fonts
- Maintains cache across component remounts
- Optimizes network requests

#### Search & Navigation
- Debounced search (300ms) for smooth typing
- Keyboard navigation with arrow keys
- Enter to select, Escape to close

## Customization

### Styling
The component uses CSS classes that can be customized:

```css
.font-picker-container { /* Main container */ }
.font-picker-input { /* Selected font display */ }
.font-picker-dropdown { /* Dropdown container */ }
.font-picker-search { /* Search input */ }
.font-item { /* Individual font items */ }
```

### Font Variants
Extend the font loader to support different weights:

```tsx
const { loadFont } = useFontLoader()

// Load specific variants
await loadFont('Roboto', ['300', '400', '700'])
```

### Custom Font Lists
Replace Google Fonts with your own font list:

```tsx
const customFonts = [
  { family: 'Custom Font', variants: ['400'], subsets: ['latin'], category: 'sans-serif' }
]
```

## Performance Considerations

- **Virtualization**: Only renders visible items
- **Debounced Search**: Reduces filtering operations
- **Font Caching**: Prevents duplicate network requests
- **Lazy Loading**: Fonts load only when selected
- **Memory Efficient**: Minimal DOM manipulation

## Browser Support

- Modern browsers with ES6+ support
- FontFace API support (with CSS fallback)
- React 18+
- Next.js 13+ (App Router)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - feel free to use in your projects!

## Troubleshooting

### Fonts not loading
- Check your Google Fonts API key
- Verify network connectivity
- Check browser console for errors

### Performance issues
- Ensure `react-window` is properly installed
- Check if search debouncing is working
- Monitor network requests in DevTools

### Styling issues
- Verify CSS classes are not being overridden
- Check for conflicting font-family declarations
- Ensure proper CSS specificity