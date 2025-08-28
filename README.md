# To-Do List Application

A feature-rich to-do list application with task management, themes, and progress tracking.

## Features

- Add, edit, and delete tasks
- Mark tasks as complete
- Categorize tasks (Personal, Work, Study, Goals)
- Set priority levels (High, Medium, Low)
- Set due dates and reminders
- Theme customization (Light and Dark modes)
- Motivational quotes
- Progress tracking
- Search and filter functionality

## Creating an APK (Without Hosting Online)

### Option 1: Using WebView Template (Easiest)

1. **Download Android Studio**: https://developer.android.com/studio
2. **Create a new Android project**
3. **Copy your web app files** (HTML, CSS, JS, etc.) to the `app/src/main/assets` folder
4. **Replace the MainActivity.java** with the template provided in the `android_webview_template` folder
5. **Build the APK** from Android Studio (Build > Build Bundle(s) / APK(s) > Build APK(s))

### Option 2: Using APK Builder Services

Some services allow you to upload a zip file of your web app and convert it to an APK:

1. **GoNative.io**: https://gonative.io/
   - Enter your app name: "To-Do List"
   - Upload the zip file of your web app
   - Customize app icon and splash screen
   - Download your APK

2. **AppCreator24**: https://www.appcreator24.com/
   - Create an account
   - Start a new app project
   - Upload your web app files
   - Customize and build

### Option 3: Using Capacitor (For Developers)

If you're comfortable with development tools:

1. **Install Node.js**: https://nodejs.org/
2. **Install Capacitor**:
   ```
   npm install -g @capacitor/cli
   npm init
   npm install @capacitor/core @capacitor/android
   npx cap init "To-Do List" "com.example.todolist"
   npx cap add android
   ```
3. **Copy your web files** to the `www` folder
4. **Build the Android app**:
   ```
   npx cap open android
   ```

## Installation

1. Open `index.html` in a web browser to use the web version
2. For mobile installation, use the generated APK file on Android devices

## Usage

- Click the "+" button to add a new task
- Use checkboxes to mark tasks as complete
- Click the edit icon to modify tasks
- Use filters to sort and find tasks
- Toggle between light and dark themes using the moon/sun icon