#!/bin/bash

echo "🚀 Building TrustPay APK..."

# Navigate to Flutter project
cd "/Users/arsheelpatel/Desktop/TrustPay App/trustpay_mobile"

# Clean previous builds
echo "🧹 Cleaning previous builds..."
flutter clean

# Get dependencies
echo "📦 Getting dependencies..."
flutter pub get

# Build APK
echo "🔨 Building APK..."
flutter build apk --release

# Check if APK was created
if [ -f "build/app/outputs/flutter-apk/app-release.apk" ]; then
    echo "✅ APK built successfully!"
    echo "📱 APK location: build/app/outputs/flutter-apk/app-release.apk"
    
    # Copy APK to desktop for easy access
    cp "build/app/outputs/flutter-apk/app-release.apk" "/Users/arsheelpatel/Desktop/TrustPay App/TrustPay.apk"
    echo "📁 APK copied to Desktop: TrustPay.apk"
    
    # Show file size
    ls -lh "/Users/arsheelpatel/Desktop/TrustPay App/TrustPay.apk"
else
    echo "❌ APK build failed"
    exit 1
fi
