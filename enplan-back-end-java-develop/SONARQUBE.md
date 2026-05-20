# 🚀 SonarQube Setup Guide – ENPLAN Backend Java

This guide explains how to **set up and run SonarQube locally** to analyze code quality and test coverage for the **ENPLAN Backend Java Project** using **Gradle**.

---

## 📦 Prerequisites

Ensure the following tools are installed:

- **Java 11 or later**
- **Gradle**
- **SonarScanner CLI** (for verification, not required if using the Gradle plugin)
- **SonarQube Server**

---

## 🛠️ Setting Up SonarScanner (Windows – Optional)

> 🎯 This is optional if you're using the Gradle SonarQube plugin, but useful for manual scanning and version checks.

### 1. Download SonarScanner

🔗 [SonarScanner CLI Downloads](https://binaries.sonarsource.com/Distribution/sonar-scanner-cli/)

Example:  
`sonar-scanner-cli-7.1.0.4889-windows-x64.zip`

Extract to:

```
C:\Tools\sonar-scanner
```

---

### 2. Add to System `PATH`

1. Search **"Environment Variables"** in Start
2. Go to **System Properties > Environment Variables**
3. Edit the `Path` system variable → Add:

```
C:\Tools\sonar-scanner\bin
```

4. Save and restart the terminal

---

### 3. Verify Installation

```bash
sonar-scanner -v
```

You should see the installed version.

---

## 🌐 Running SonarQube Server Locally

### 1. Download SonarQube

🔗 [SonarQube Community Edition](https://www.sonarsource.com/products/sonarqube/downloads/)

> ✅ Requires Java 11+

---

### 2. Start the SonarQube Server

```bash
cd sonarqube-<version>/bin/<your-os-folder>
StartSonar.bat      # Windows
./sonar.sh start    # macOS/Linux
```

Then open in your browser:  
🔗 [http://localhost:9000](http://localhost:9000)

**Default credentials:**

```
Username: admin
Password: admin
```

---

### 3. Create a Project in SonarQube

1. Go to [http://localhost:9000](http://localhost:9000)
2. Click **"Create Project"**
3. Select **"Manually"**
4. Fill in:
    - **Project Key:** e.g., `enplan-backend`
    - **Project Name:** e.g., `ENPLAN Backend Java`
5. Click **"Set Up"**
6. Choose **"Locally"**
7. Generate and copy the **token**

---

## ⚙️ Configure `build.gradle`

Ensure the following plugin and properties are in your `build.gradle`:

```groovy
plugins {
    id 'org.sonarqube' version '4.4.1.3373'
}

sonarqube {
    properties {
        property "sonar.projectKey", "ENPLAN-Back-end-Java"
        property "sonar.projectName", "ENPLAN Backend Java"
        property "sonar.host.url", "http://localhost:9000"
        property "sonar.token", "your-generated-token"
    }
}
```

---

## 🧪 Enable Test Coverage with JaCoCo

Make sure your `build.gradle` includes:

```groovy
sonarqube {
    properties {
        property "sonar.coverage.jacoco.xmlReportPaths",
                layout.buildDirectory.file("reports/jacoco/test/jacocoTestReport.xml").get().asFile.path
    }
}
```

---

## 🚀 Run Tests and Sonar Analysis

From the root of your project:

```bash
./gradlew clean test jacocoTestReport sonar

./gradlew clean test jacocoTestReport sonar --continue

```

---

## 📊 View Results in SonarQube

Go to [http://localhost:9000](http://localhost:9000), select your project. You’ll see:

- Code smells
- Bugs
- Coverage reports
- Duplicated code
- Security hotspots

---

## 🧩 SonarQube Integration with IntelliJ

### 1. Install Plugin

- Go to **Settings > Plugins**
- Search for **SonarQube for IDE**
- Click **Install**, then **Restart**

---

### 2. Connect to Local SonarQube

- **Settings > Tools > SonarQube for IDE > Connections**
- Click **+ Add Connection > SonarQube**
- Enter:
    - **URL**: `http://localhost:9000`
    - **Token**: Paste the token you generated
- Click **Test Connection**, then save

---

### 3. Bind Project to SonarQube

- **File > Project Settings > SonarQube for IDE**
- Check **"Bind project to SonarQube project"**
- Choose your local server and matching project name
- Apply and close

---

### 4. View Issues

- Open any Java file
- SonarLint shows issues inline and in the **Problems** tab (`Ctrl + Shift + M`)
- You can view rule descriptions and severities on hover

---