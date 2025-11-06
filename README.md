# Luhega AutoSpare Ledger Mobile App 🔧🚗

A complete mobile application template for auto spare parts inventory management, powered by Expo React Native.

## Features

- 📱 Cross-platform (iOS & Android)
- 🔐 Authentication with login and OTP
- 📦 Complete inventory management
- 💰 Sales and POS functionality
- 📊 Admin dashboard and reporting
- 💾 Local database with SQLite
- 🔄 Data synchronization capabilities
- 📱 Modern UI with react-native-paper

## Getting Started

1. Clone the repository

2. Install dependencies
   ```bash
   npm install
   ```

3. Configure environment variables
   ```bash
   cp .env.example .env
   ```

4. Start the app
   ```bash
   npm start
   ```

## Development

### Running on devices

- **Android**: Scan QR code with Expo Go or run `npm run android`
- **iOS**: Scan QR code with Camera app or run `npm run ios`
- **Development build**: Follow [Expo's development build guide](https://docs.expo.dev/develop/development-builds/introduction/)

### Project Structure

```
/app             - Main application code (uses Expo Router)
  /screens       - Screen components
  /_layout.tsx   - Navigation configuration
/components      - Reusable UI components
/services        - API services and data layer
/store           - State management (Zustand)
/hooks           - Custom React hooks
/utils           - Helper functions and utilities
/assets          - Images, icons and other static assets
```

## Database Schema

This template uses SQLite for local storage with the following tables:

- `users` - User authentication and profiles
- `products` - Auto spare parts inventory
- `categories` - Product categories
- `suppliers` - Parts suppliers
- `sales` - Sales transactions
- `sale_items` - Items in each sale
- `sync_logs` - Tracking data synchronization

## Technologies Used

- [Expo](https://expo.dev/) - React Native development platform
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Expo Router](https://docs.expo.dev/routing/introduction/) - Navigation and routing
- [Zustand](https://zustand-demo.pmnd.rs/) - State management
- [React Native Paper](https://callstack.github.io/react-native-paper/) - UI component library
- [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/) - Local database
- [Axios](https://axios-http.com/) - API communication

## License

MIT License

## Contact

For questions or support regarding this template, please contact the Luhega Auto Spare team.
