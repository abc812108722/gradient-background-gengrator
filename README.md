# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview, customizable color palettes, and intelligent color harmony recommendations.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Interactive Color Wheel**: Visual color selection with an intuitive circular color picker
- **Dual Selection Modes**:
  - **Free Selection Mode**: Click anywhere on the color wheel to manually select colors
  - **Smart Recommendation Mode**: System automatically generates harmonious color combinations based on color theory
- **Color Harmony Algorithms**: Supports 7 professional color schemes:
  - Complementary (互补色)
  - Analogous (类似色)
  - Triadic (三角色)
  - Split Complementary (分裂互补色)
  - Tetradic (四角色)
  - Monochromatic (单色)
  - Double Split (双分裂互补)
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Color Harmony System

The application implements professional color theory algorithms to generate aesthetically pleasing color combinations:

### Supported Color Schemes

| Scheme | Description | Use Case |
|--------|-------------|----------|
| **Complementary** | Colors opposite on the color wheel | High contrast, vibrant designs |
| **Analogous** | Adjacent colors on the wheel | Harmonious, natural feel |
| **Triadic** | Three evenly spaced colors | Balanced, colorful designs |
| **Split Complementary** | One color plus two adjacent to its complement | Strong visual contrast with less tension |
| **Tetradic** | Four colors in a rectangular arrangement | Rich, complex color palettes |
| **Monochromatic** | Variations in lightness/saturation of one hue | Clean, elegant designs |
| **Double Split** | Two pairs of complementary colors | Diverse, dynamic compositions |

### Smart Recommendations

The system analyzes your selected color's properties (hue, saturation, lightness) and intelligently recommends the most suitable harmony schemes based on color theory best practices.

## Getting Started

Read the documentation at https://opennext.js.org/cloudflare.

### Prerequisites

- Node.js 18+
- npm or compatible package manager

### Installation

```bash
npm install
```

## Development

Run the Next.js development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Testing

Run the test suite to verify color harmony algorithms:

```bash
# Run Jest tests (if configured)
npm test

# Or manually test the color harmony module
node -e "require('./src/lib/colorHarmony').runTests()"
```

### Manual Testing

To verify the color harmony functionality:

1. **Start the development server**:
   ```bash
   npm run dev
   ```

2. **Test Free Selection Mode**:
   - Click on the color wheel to select colors manually
   - Select up to 4 colors
   - Observe the real-time gradient preview

3. **Test Smart Recommendation Mode**:
   - Switch to "智能推荐" (Smart Recommendation) mode
   - Select a base color on the wheel
   - The system will automatically generate harmonious colors
   - Try different harmony schemes from the dropdown

4. **Test Color Harmony Schemes**:
   - Select different harmony types (Complementary, Analogous, etc.)
   - Observe how the color recommendations change
   - Check the gradient preview for each scheme

5. **Test Presets**:
   - Click on preset templates to apply predefined color combinations
   - Verify the gradient updates correctly

## Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
```

## Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
```

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

### Example with multiple colors:
```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_5135FF&colors=hex_FF5828&colors=hex_F69CFF&colors=hex_FFA50F&width=1200&height=800
```

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── route.ts          # API endpoint for gradient generation
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx              # Main application page
├── components/
│   ├── ui/                   # UI components (Button, Card, Input)
│   ├── ColorWheel.tsx        # Interactive color wheel component
│   ├── HarmonySelector.tsx   # Color harmony scheme selector
│   └── ColorPickerPanel.tsx  # Main color picker with mode switching
├── hooks/
│   └── useGradientGenerator.tsx  # Gradient generation logic
├── lib/
│   ├── services/
│   │   └── gradientGenerator.ts  # SVG gradient generation
│   ├── colorHarmony.ts       # Color harmony algorithms
│   ├── constants.ts          # Color presets and constants
│   └── utils.ts              # Utility functions
└── test/
    └── colorHarmony.test.ts  # Unit tests for color algorithms
```

## Color Harmony Algorithm

The color harmony system is based on established color theory:

1. **HSL Color Space**: Colors are converted to HSL (Hue, Saturation, Lightness) for intuitive manipulation
2. **Angular Relationships**: Different harmony schemes use specific angular offsets on the color wheel
3. **Smart Recommendations**: The system analyzes color properties to suggest optimal schemes

### Algorithm Implementation

```typescript
// Example: Generate complementary colors
const complementaryColors = generateHarmonyColors('#FF5828', 'complementary', 2);
// Result: ['#FF5828', '#00A8D7'] (orange and cyan)

// Example: Get smart recommendations
const recommendations = getRecommendedHarmony('#FF5828');
// Result: ['complementary', 'analogous', 'splitComplementary']
```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

To learn more about color theory:

- [Color Theory Basics](https://en.wikipedia.org/wiki/Color_theory)
- [Color Harmony](https://en.wikipedia.org/wiki/Harmony_(color))

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## License

MIT License - feel free to use this project for personal or commercial purposes.
