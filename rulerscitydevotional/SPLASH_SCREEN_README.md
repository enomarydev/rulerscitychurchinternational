# Modern Splash Screen Implementation

This documentation covers the implementation of the modern splash screen for the Silent Moon devotional app.

## Features

### 🎨 Design Components
- **Logo**: "Silent Moon" branding with geometric purple accent
- **Illustration**: Relaxing scene with person on chair, decorative elements
- **Typography**: Bold heading "We are what we do" with description
- **Call-to-Action**: Purple gradient "SIGN UP" button and login link

### 🛠 Technical Implementation
- Built with **React Native** and **Expo**
- Uses **expo-linear-gradient** for beautiful gradient effects
- Responsive design that adapts to different screen sizes
- Smooth navigation with **expo-router**

### 📱 Navigation Flow
```
app/index.tsx → app/splash.tsx → app/auth/(signup|login).tsx → app/(tabs)/
```

## File Structure

```
app/
├── index.tsx              # Entry point, redirects to splash
├── splash.tsx             # Main splash screen component
├── auth/
│   ├── signup.tsx         # User registration screen
│   └── login.tsx          # User login screen
└── (tabs)/                # Main app tabs (existing)
```

## Design System

### Colors
- **Primary Purple**: `#8B5CF6` - `#7C3AED`
- **Secondary Purple**: `#6366F1`
- **Background**: `#F8F9FA`
- **Text Dark**: `#1F2937`
- **Text Light**: `#9CA3AF`

### Typography
- **Logo**: 24px, weight 600
- **Heading**: 30px, bold
- **Description**: 16px, regular
- **Button**: 14px, weight 600, letter-spacing 2

### Components
- **Button Height**: 56px
- **Border Radius**: 28px (buttons), 12px (inputs)
- **Spacing**: Consistent 20-40px margins

## Illustration Elements

The splash screen features a custom-built illustration using React Native Views:

1. **Floor Lamp**: Positioned left, cream colored with geometric base
2. **Plant**: Green leaves in decorative pot, bottom left
3. **Shelf**: Right side with decorative items
4. **Main Scene**: Person relaxing on purple gradient chair with device
5. **Character**: Stylized person with dark hair, white shirt, blue pants

## Usage

The splash screen automatically appears when the app starts and provides navigation to:
- Sign up flow for new users
- Login flow for existing users

## Dependencies

- `expo-linear-gradient`: For gradient effects
- `expo-router`: For navigation
- `react-native-safe-area-context`: For safe area handling

## Customization

To modify the splash screen:

1. **Colors**: Update the color constants in styles
2. **Text**: Modify content in the JSX
3. **Illustration**: Adjust positions and sizes in the styles object
4. **Navigation**: Update the handler functions for different flows

## Performance

- Lightweight implementation using only React Native Views
- No external images required
- Smooth gradients and animations
- Optimized for both iOS and Android
