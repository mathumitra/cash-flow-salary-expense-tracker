
# Cash-Flow – Salary & Expense Tracker

**Developer:** Mathumitra M

**Project:** Sprint 2 – Cash-Flow

## Project Overview

Cash-Flow is a professional, responsive financial
dashboard designed to help users manage their salary,
track expenses and calculate their remaining balance.

The application provides an accessible interface,
dynamic financial calculations, data persistence,
interactive charts, currency conversion and PDF reports.

## Phase 1 – Core Functionality

- Monthly salary management.
- Expense name and amount input.
- Dynamic expense calculation.
- Automatic remaining balance calculation.
- Input validation.
- Responsive user interface.

## Phase 2 – Data Persistence

- LocalStorage integration.
- Persistent salary and expense records.
- Individual expense deletion.
- Automatic recalculation after deletion.
- Dynamic Chart.js pie chart.
- Spending percentage visualization.

## Phase 3 – Advanced Functionality

- PDF report generation using jsPDF.
- INR to USD reference-rate conversion.
- Low-balance warning below 10% of salary.
- Negative balance notification.
- Network error handling.

## Professional Dashboard Design

- Dark-green corporate sidebar.
- Financial summary cards.
- Balance progress indicator.
- Interactive spending breakdown.
- Expense history table.
- Responsive desktop and mobile layouts.
- Accessible keyboard navigation.
- Visible focus indicators.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application functionality |
| LocalStorage | Browser data persistence |
| Chart.js | Financial visualization |
| jsPDF | PDF report generation |
| Frankfurter API | Reference currency conversion |
| Git and GitHub | Version control |
| GitHub Pages | Website deployment |

## Project Structure

cash-flow/
├── index.html
├── styles.css
├── script.js
├── README.md
└── Prompts.md

## Running the Application

1. Open the project folder in Visual Studio Code.
2. Right-click index.html.
3. Select Open with Live Server.
4. Enter a monthly salary.
5. Add individual expenses.
6. Review the financial dashboard.
7. Download a PDF report.

No backend or build process is required.
Internet access is required for CDN libraries
and currency conversion.

## Testing Checklist

| Test Scenario | Expected Result |
| --- | --- |
| Enter salary 30000 | Salary displayed |
| Add expense 5000 | Balance 25000 |
| Add expense 2000 | Balance 23000 |
| Delete expense 2000 | Balance 25000 |
| Refresh browser | Saved data retained |
| Invalid or negative input | Input rejected |
| Balance below 10% | Red warning displayed |
| Expenses exceed salary | Negative balance displayed |
| Change currency to USD | Converted amounts displayed |
| API unavailable | INR retained with error message |
| Download PDF | Financial report downloaded |
| Mobile view | Responsive layout |

## Data Handling

Salary and expense values are stored locally
in the user's browser.

Financial values are stored in integer paise
to improve calculation accuracy.

All inputs and stored records use INR.

Currency conversion uses an external reference
exchange rate, not a real-time market quote.

The chart has a CSS-based fallback when Chart.js
is unavailable.

Non-ASCII expense names may be replaced with
question marks in PDF reports.

## Deployment

The application can be deployed using GitHub Pages
from the main branch root directory.

## Development Status

Implementation prepared.

JavaScript syntax and core financial logic have been
checked in a simulated environment.

Browser testing and live API and PDF verification
must be completed before final submission.

## Author

Mathumitra M
