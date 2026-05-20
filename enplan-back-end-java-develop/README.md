# 🚀 ENPLAN Backend – Java (Spring Boot)

This repository contains the Spring Boot–based microservices backend for the **ENPLAN** project. It follows a *
*microservices architecture** using **Eureka Server** for service discovery and **OpenFeign** for inter-service
communication. Built with **Java 21**, it integrates **PostgreSQL** for data persistence.

---

## 🧱 Microservices Overview

| Service                      | Description                                                            | Port |
|------------------------------|------------------------------------------------------------------------|------------------------------------------------------------|
| **eureka-server**            | Registers and manages all services via Spring Cloud Netflix Eureka     | 8761 |
| **commons-service**          | Core service that handles product data and interacts with the database | 8082 |
| **admin-service**            | Sends product data to `commons-service`                                | 8081 |
| **home-service**             | Fetches product data from `commons-service`                            | 8083 |
| **authentication**           | Handles user authentication and authorization                          | 8084 |
| **gateway**                  | API Gateway for routing requests to appropriate services               | 8085 |
| **entity-setup**             | Entity setup service manages the entities                              | 8088 |
| **settings-and-configuration** | Manages SSO, 2FA, system notifications, and configuration settings    | 8099 |

---

## 🛠 Tech Stack

- Java 21
- Spring Boot 3.0.5
- Spring Cloud Netflix Eureka
- Spring Data JPA
- PostgreSQL
- OpenFeign (Declarative REST Client)
- Gradle 8.13

---

## ✅ Prerequisites

Make sure the following are installed on your local machine:

- Java 21
- Gradle 8.13
- PostgreSQL
- Git

---

## 🚀 Getting Started

### 🔁 Clone the Repository

#### SSH

```bash
git clone git@gitlab.iqgateway.com:enplan/enplan-back-end-java.git
```

#### HTTP

```bash
git clone http://gitlab.iqgateway.com/enplan/enplan-back-end-java.git
```

#### Navigate to the project folder:

```bash
cd enplan-back-end-java
```

#### Checkout to the develop Branch:

```bash
git checkout develop
```

Pull the latest code:

```bash
git pull
```

---

### 🗃️ Set Up PostgreSQL

Ensure PostgreSQL is running and create a database:

- **Database**: `enplan_db`
- **Username**: `postgres`
- **Password**: `yourpassword`

Update credentials in each service's `application.yml` or `application.properties`.

---

### ▶️ Run the Services

> Start each service in a **separate terminal window**. Start **Eureka first**, followed by `commons-service`, then the
> others.

#### 1. Eureka Server

```bash
cd eurekaServer
./gradlew bootRun
```

Access at: [http://localhost:8761](http://localhost:8761)

#### 2. Commons Service

```bash
cd commons
./gradlew bootRun
```

Access at: [http://localhost:8082](http://localhost:8082)

#### 3. Admin Service

```bash
cd admin
./gradlew bootRun
```

Access at: [http://localhost:8081](http://localhost:8081)

#### 4. Home Service

```bash
cd home
./gradlew bootRun
```

Access at: [http://localhost:8083](http://localhost:8083)

#### 5. Authentication Service

```bash
cd authentication
./gradlew bootRun
```

Access at: [http://localhost:8084](http://localhost:8084)

#### 6. Gateway Service

```bash
cd gateway
./gradlew bootRun
```

Access at: [http://localhost:8085](http://localhost:8085)

#### 7. Entity Setup Service

```bash
cd entity-setup
./gradlew bootRun
```

Access at: [http://localhost:8088](http://localhost:8088)

#### 8. Settings & Configuration Service

```bash
cd settings-and-configuration
./gradlew bootRun
```

Access at: [http://localhost:8099](http://localhost:8099)  
Swagger UI: [http://localhost:8099/swagger-ui.html](http://localhost:8099/swagger-ui.html)

---

## 🔗 Service Communication

All services are registered with **Eureka Server**. Communication is handled via **OpenFeign**:

- `home-service` → Fetches product data from `commons-service`
- `admin-service` → Sends product data to `commons-service`
- `authentication` → Handles user authentication and authorization
- `gateway` → Routes requests to appropriate services
- `entity-setup` → Manages entity configurations and setup
- `settings-and-configuration` → Manages SSO, 2FA, system notifications, and configuration settings
- `commons-service` → Handles persistence with **PostgreSQL**

---

## 🐞 Troubleshooting

| Issue                 | Solution                                                                  |
|-----------------------|---------------------------------------------------------------------------|
| No data returned      | Ensure `commons-service` is running and connected to PostgreSQL           |
| Feign not working     | Confirm `@EnableFeignClients` is added in the main class                  |
| Not showing in Eureka | Check `eureka.client.service-url.defaultZone`, and make sure port is free |
| DB connection error   | Validate DB credentials and JDBC URL in `application.yml`                 |

---

## 📌 Design Decisions

- ✅ **OpenFeign** chosen for its declarative HTTP client style
- ✅ `commons-service` acts as the centralized data handler
- ✅ **PostgreSQL** selected for reliable and scalable data management

---

## CI/CD Pipeline with Jenkins
This project includes a Jenkins pipeline defined in the Jenkinsfile. The pipeline supports manual deployments and restores for backend services through parameterized builds. It integrates SonarQube static code analysis and strictly enforces Quality Gate rules.

## Parameters
Parameter	Description
MANUAL_ACTION	Choose between Deploy or Restore.
SERVICE_TO_DEPLOY	Select the backend service(s) to deploy or restore:
all, eurekaServer, home, admin, authentication, gateway, commons, entity-setup, userManagement, settings-and-configuration

## Pipeline Stages
1.**Checkout Code**
Clones the repository and checks out the develop branch.

2.**Build**
Uses Gradle to build selected services and create .jar files.

3.**Unit Test**
Executes unit tests and generates coverage reports.

4.**SonarQube Analysis**
Performs static code analysis and uploads results to the SonarQube server.

5.**Quality Gate Check**
Waits for SonarQube to evaluate the submitted analysis.

If the Quality Gate passes, the pipeline continues.
If the Quality Gate fails, the pipeline terminates immediately.

6.**Restore Backup (only if MANUAL_ACTION = Restore)**
Restores the latest backup .jar file for the selected backend service(s).

7.**Deploy (only if MANUAL_ACTION = Deploy)**
Deploys the built .jar files to the Windows server. Prompts for manual approval before deployment.
 
## Triggering the Pipeline
**1.**Open Jenkins and go to the ENPLAN Backend Pipeline.

**2.**Select the following parameters:

MANUAL_ACTION: Deploy or Restore

SERVICE_TO_DEPLOY: Choose from the list

**3**.Click Build.

**4.**Monitor the build output. The pipeline will:

Build & test the code

Run SonarQube analysis

Wait for Quality Gate status

Stop early if the gate fails

Continue to Restore or Deploy only on success

## Notes
The pipeline uses:

1. Java 21
2. Gradle 8.13
3. SonarScanner CLI (configured in Jenkins with withSonarQubeEnv)
4. Ensure the following credentials are configured in Jenkins:
5. SonarAdmin – for authentication to SonarQube
6. windows-cifs-credentials – for mounting the Windows backup/deploy share
7. Backup retention is limited to the latest 5 builds
8. Manual confirmation is required during deployment to avoid accidental releases

** SonarQube Enforcement**
1. The pipeline enforces strict code quality rules using SonarQube:
2. If code coverage, bugs, vulnerabilities, or code smells exceed allowed thresholds, the pipeline fails immediately
3. This helps maintain code quality and prevents poor code from reaching production---

### Troubleshooting

| Problem                      | Solution                                                                               |
|------------------------------|----------------------------------------------------------------------------------------|
| **Build Failure**            | Run `./gradlew clean build` to clear cache and rebuild.                                |
| **Port Conflicts**           | Make sure no other apps use ports like `8761`, `8080`, `8081`, etc.                    |
| **CIFS Mount/Access Issues** | Check shared folder access, mount paths, and network connectivity.                     |
| **Missing Backup Files**     | Verify `.jar` files exist at `/mnt/backup_restore_folder` before triggering a restore. |

---

## 🌐 Nginx Configuration & Access

All services are exposed via Nginx running on:  
📍 `http://172.16.20.116`

# Backend Services Nginx Configuration

| Service                      | Nginx URL                         | Backend Port |
|------------------------------|-----------------------------------|--------------|
| Eureka Server                | http://172.16.20.116/8761/eureka/ | 8761         |
| Admin Service                | http://172.16.20.1168081//admin/  | 8081         |
| Home Service                 | http://172.16.20.1168/8083/home/  | 8083         |
| Auth Service                 | http://172.16.20.116/8084/auth/   | 8084         |
| Gateway                      | http://172.16.20.116/8085         | 8085         |
| Commons                      | http://172.16.20.116/8082         | 8082         |
| Entity Setup                 | http://172.16.20.116/8088         | 8888         |
| Settings & Configuration     | http://172.16.20.116/8099         | 8099         |

> ℹ️ Nginx proxies requests to each service based on path. Make sure Nginx is reloaded if new services are added.

### Adding a New Service to the Jenkins Pipeline

If a new microservice is added to the project, follow these steps to integrate it into the Jenkins pipeline:

1. **Update the Jenkinsfile**:
    - Add a new entry in the `SERVICE_TO_DEPLOY` dropdown.
    - Include build and deployment logic specific to the new service.

2. **Directory Structure**:  
   Ensure the new service has its own folder at the root level of the project (same level as `home`, `admin`, etc.)

3. **Gradle Configuration**:  
   The new service must contain a valid `build.gradle` file and a `main` class annotated with `@SpringBootApplication`.

4. **Backup Handling**:  
   Ensure the `.jar` file for the new service is backed up to `/mnt/backup_restore_folder` after a successful build.

5. **Test the Integration**:  
   Manually trigger both `Deploy` and `Restore` actions from Jenkins for the new service to ensure everything works.

## 🔒 License

- This project is proprietary and intended for internal use within the ENPLAN ecosystem.

## SonarQube Setup

For detailed steps on setting up and using SonarQube in this project, please refer to the `SONARQUBE.md` file.