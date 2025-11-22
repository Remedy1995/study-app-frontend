cd "/Users/asoribabackend/Downloads/study-app (2)-1"

# Clear the cache
npx expo start --clear

# Or if you want to rebuild completely
rm -rf node_modules/.cache
npx expo start --clear

# Rebuild the native code
npx expo run:android

# Rebuild the native code
npx expo run:ios


# Check current limit
ulimit -n

# Increase file descriptor limit temporarily
ulimit -n 65536

# Or permanently (add to ~/.zshrc or ~/.bash_profile)
echo "ulimit -n 65536" >> ~/.zshrc
source ~/.zshrc

cd "/Users/asoribabackend/Downloads/study-app (2)-1"

# Stop all Gradle daemons
cd android
./gradlew --stop

# Clean build
./gradlew clean

cd ..


# Clear Watchman cache
watchman watch-del '/Users/asoribabackend'
watchman watch-project '/Users/asoribabackend'

# Clean all caches
rm -rf node_modules/.cache
rm -rf android/build
rm -rf android/app/build

# Rebuild
npx expo run:android

# Start dev server
npx expo start --clear

# Then:
# 1. Install "Expo Go" app on your phone
# 2. Scan the QR code
# 3. App loads with all native modules working


cd "/Users/asoribabackend/Downloads/study-app (2)-1"

# 1. Check if modules exist
ls -la node_modules | grep expo-file-system
ls -la node_modules | grep expo-sharing

# 2. If they don't exist or to be safe, reinstall everything
rm -rf node_modules
yarn install

# 3. Verify they're installed
yarn list --pattern expo-file-system
yarn list --pattern expo-sharing# study-app-frontend
