# Personal Expense Tracker (Java Full Stack)

An entry-level Java Full Stack web application built with **Java, Spring Boot, Spring Data JPA, MySQL, REST APIs, HTML, CSS, and JavaScript** to record, filter, and summarize personal expenses.

## Features
- **Add, View, Update, and Delete** expense records via REST APIs
- **Indian Rupee (`₹` / INR) Formatting** (`en-IN` number formatting across summaries, forms, and transactions)
- **MySQL Persistence** using Spring Data JPA (`expenses` table auto-created on startup)
- **Category & Month Filtering** (`GET /api/expenses?category=Food&month=2026-12`)
- **Monthly Expense Calculations & Category Breakdown** (`GET /api/expenses/summary?month=2026-12`)
- **Responsive UI** with summary cards, category progress bars, and transaction table

## Project Structure
```
├── database/setup.sql
├── pom.xml
└── src/
    ├── main/
    │   ├── java/com/expensetracker/
    │   │   ├── ExpenseTrackerApplication.java
    │   │   ├── controller/ExpenseController.java
    │   │   ├── dto/ExpenseSummaryResponse.java
    │   │   ├── exception/
    │   │   │   ├── GlobalExceptionHandler.java
    │   │   │   └── ResourceNotFoundException.java
    │   │   ├── model/Expense.java
    │   │   ├── repository/ExpenseRepository.java
    │   │   └── service/ExpenseService.java
    │   └── resources/
    │       ├── application.properties
    │       ├── application-h2.properties
    │       └── static/
    │           ├── index.html
    │           ├── styles.css
    │           └── app.js
    └── test/java/com/expensetracker/ExpenseControllerTest.java
```

## How to Run

### Option 1: Run with MySQL (Default)
1. Ensure MySQL is running on `localhost:3306`.
2. Provide your MySQL credentials via environment variables (recommended so you never commit passwords):
   ```powershell
   $env:DB_USERNAME="root"
   $env:DB_PASSWORD="your_mysql_password"
   .\mvnw.cmd spring-boot:run
   ```
   *(Or create a gitignored `src/main/resources/application-local.properties` and run with `-Dspring-boot.run.profiles=local`.)*
3. Open your browser at: **http://localhost:8081**

### Option 2: Instant Demo Without MySQL (H2 In-Memory DB)
```powershell
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=h2"
```

## REST API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/expenses` | Add a new expense |
| `GET` | `/api/expenses` | List expenses (optional `?category=...&month=YYYY-MM`) |
| `GET` | `/api/expenses/{id}` | Get a single expense by ID |
| `PUT` | `/api/expenses/{id}` | Update an expense |
| `DELETE` | `/api/expenses/{id}` | Delete an expense |
| `GET` | `/api/expenses/summary?month=YYYY-MM` | Get monthly total, all-time total, count, and category totals |
