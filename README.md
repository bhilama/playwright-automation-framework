# Playwright Test Automation Framework

A TypeScript-based test automation framework for UI and API testing. It supports cross-browser execution, environment-specific configuration, token-based API authentication, and reporting through Playwright HTML and Allure.

The framework can run locally, in Docker, or through GitHub Actions.

**Version:** 1.0.0

## Framework capabilities

- **UI testing:** Page Object Model with reusable page classes and Playwright fixtures.
- **API testing:** A shared API client with authentication, request logging, timeouts, and response validation.
- **Authentication:** Token caching and coordinated refresh to avoid duplicate authentication requests.
- **Cross-browser testing:** Chromium, Firefox, and WebKit.
- **Parallel execution:** Configurable workers and CI retries.
- **Environment management:** Separate configuration for `dev`, `uat`, and `prod`.
- **Reporting:** Playwright HTML reports, Allure reports, and Allure execution history.
- **Failure investigation:** Traces, screenshots, and videos.
- **CI/CD:** Docker-based execution through GitHub Actions.

## Technology stack

| Component | Technology |
|---|---|
| Test runner | Playwright |
| Language | TypeScript |
| Runtime | Node.js |
| Environment configuration | dotenv |
| Reporting | Playwright HTML, Allure |
| Containerization | Docker |
| CI/CD | GitHub Actions |

## Architecture

The framework separates test scenarios from page interactions, API requests, and shared utilities.

- **Tests** define the scenarios and assertions.
- **Page objects** encapsulate UI locators and actions.
- **Fixtures** provide page objects, API clients, logging, and validation utilities to tests.
- **API clients** handle requests, authentication, timeouts, and expected HTTP status codes.
- **Utilities** provide shared logging and response validation.
- **Configuration** controls environments, browsers, retries, parallel execution, and reporting.

## Project structure

| Path | Purpose |
|---|---|
| `tests/` | UI and API test scenarios |
| `src/pages/` | Page objects and reusable UI actions |
| `src/api/` | API client and authentication manager |
| `src/config/` | Environment configuration |
| `src/environments/` | Environment-specific settings |
| `src/utilities/` | Logging and response validation |
| `playwright.config.ts` | Playwright projects, execution settings, and reporters |
| `allurerc.json` | Allure report and history configuration |
| `Dockerfile` | Container image definition |
| `.github/workflows/` | GitHub Actions workflows |

## Prerequisites

For local execution:

- Node.js 22 and npm
- Git
- Playwright browser binaries and any required system dependencies

For containerized execution:

- Docker with Linux container support

## Getting started

From the framework’s root folder, install the dependencies and Playwright browsers:

```powershell
npm ci
npx playwright install
```

To check the installed Playwright version:

```powershell
npx playwright --version
```

## Environment configuration

The framework defaults to `dev`. Set `TEST_ENV` to `dev`, `uat`, or `prod` to select another environment.

```powershell
$env:TEST_ENV = "dev"
```

Environment files are stored in `src/environments/`. Configuration includes the UI, API, and authentication base URLs, along with the API timeout.

### Credentials

Set credentials in the current PowerShell session before running tests:

```powershell
$env:USER_NAME = "<ui-username>"
$env:PASSWORD = "<ui-password>"
$env:API_USER_NAME = "<api-username>"
$env:API_PASSWORD = "<api-password>"
```

Replace the placeholders with credentials for the selected environment. Do not commit credentials or add them to environment files.

## Running tests locally

Run the full suite:

```powershell
npx playwright test
```

Run tests in one browser:

```powershell
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

Run with a single worker:

```powershell
npx playwright test --workers=1
```

Open Playwright UI mode:

```powershell
npx playwright test --ui
```

Run with the Playwright Inspector:

```powershell
npx playwright test --debug
```

## Running tests with Docker

### Build the image

```powershell
docker build -t playwright-automation-framework:1.0.0 .
```

### Run the full suite

The following PowerShell command passes the current session’s credentials to the container and mounts both report directories on the host.

```powershell
docker run --rm --init --ipc=host -e CI=true -e TEST_ENV -e USER_NAME -e PASSWORD -e API_USER_NAME -e API_PASSWORD -v "${PWD}/playwright-report:/app/playwright-report" -v "${PWD}/allure-results:/app/allure-results" playwright-automation-framework:1.0.0 npx playwright test
```

### Run with the Playwright HTML reporter only

```powershell
docker run --rm --init --ipc=host -e CI=true -e TEST_ENV -e USER_NAME -e PASSWORD -e API_USER_NAME -e API_PASSWORD -v "${PWD}/playwright-report:/app/playwright-report" playwright-automation-framework:1.0.0 npx playwright test --reporter=list,html
```

### Run with the Allure reporter only

```powershell
docker run --rm --init --ipc=host -e CI=true -e TEST_ENV -e USER_NAME -e PASSWORD -e API_USER_NAME -e API_PASSWORD -v "${PWD}/allure-results:/app/allure-results" playwright-automation-framework:1.0.0 npx playwright test --reporter=list,allure-playwright
```

The `list` reporter prints test results in the terminal. The mounted directories retain the results after the container is removed.

## Reports

### Playwright HTML report

Open the most recent HTML report:

```powershell
npx playwright show-report .\playwright-report
```

### Allure report

Allure generates an HTML report from the raw files in `allure-results`. Generate the report after the test run, then open it:

```powershell
npx allure generate .\allure-results --clean -o .\allure-report
npx allure open .\allure-report
```

Alternatively, generate the report inside Docker:

```powershell
docker run --rm --init -v "${PWD}/allure-results:/app/allure-results" -v "${PWD}/allure-report:/output" playwright-automation-framework:1.0.0 sh -c "npx allure generate allure-results --clean -o /tmp/allure-report && cp -r /tmp/allure-report/. /output/"
```

**For a single-run report:** Use an empty `allure-results` directory before running the tests. The `--clean` option replaces the generated report, but it does not clear old raw results. Stop any previously opened report server with `Ctrl+C` before opening the new report.

### Allure history

Allure history is configured through `allurerc.json` to retain execution trends across runs. History supports comparisons of test status, execution duration, and test-suite growth.

### Failure artifacts

Depending on the execution settings, Playwright captures:

- Traces for investigating test execution.
- Screenshots on failure.
- Videos retained on failure.

Open the HTML report and select a test to inspect its available artifacts.

## CI/CD

GitHub Actions runs the framework in Docker on pushes and pull requests to the configured branches.

The workflow:

1. Checks out the repository.
2. Builds the Docker image.
3. Runs the Playwright suite with credentials supplied through GitHub Secrets.
4. Verifies the Allure result files.
5. Publishes the configured report artifacts.

Configure the following repository secrets:

- `USER_NAME`
- `PASSWORD`
- `API_USER_NAME`
- `API_PASSWORD`

## Extending the framework

### Add a UI test

1. Add or update a page object in `src/pages/`.
2. Define locators and reusable actions in the page object.
3. Expose the page object through a fixture if needed.
4. Add the test scenario under `tests/`.
5. Keep assertions in the test and page interactions in the page object.

### Add an API test

1. Reuse the API client and authentication manager through the existing fixtures.
2. Add the test under `tests/`.
3. Verify the expected HTTP status and response content.
4. Use `ResponseValidator` for required fields, types, expected values, nested paths, and array elements.

### Test design guidelines

- Keep tests independent so they can run in parallel.
- Avoid hard-coded credentials and environment-specific URLs in test cases.
- Reuse fixtures and shared utilities rather than duplicating setup.
- Use stable, user-facing locators where possible.
- Include meaningful test names and assertions.

## Security and repository hygiene

- Store credentials in environment variables or GitHub Secrets.
- Review logs, traces, screenshots, and reports before sharing them. Test artifacts may contain sensitive data.
- Keep generated reports, test results, and local environment files containing secrets out of source control.
- Commit `package-lock.json` so local and CI installations use the same dependency versions.
- Run `npm audit` when updating dependencies and rerun the test suite after applying fixes.

## Troubleshooting

| Issue | What to check |
|---|---|
| Browser executable is missing | Run `npx playwright install`. |
| Authentication fails | Verify the selected environment and credential variables. |
| Docker report folders do not update | Check that the host folders are mounted to `/app/playwright-report` or `/app/allure-results`. |
| Allure shows an older run | Check the timestamps in `allure-results`, regenerate the report, and restart the report server. |
| Allure includes tests from earlier runs | Use a fresh results directory before executing the suite. |
| Docker runs an older framework version | Rebuild the image after changing source code or dependencies. |
| Tests pass locally but fail in CI | Check GitHub Secrets, environment selection, browser versions, and failure artifacts. |

## Versioning

The framework follows semantic versioning: `MAJOR.MINOR.PATCH`.

- **Major:** Breaking changes to shared fixtures, clients, or framework configuration.
- **Minor:** Backward-compatible capabilities and test coverage.
- **Patch:** Backward-compatible fixes and dependency updates.

Git release tags and Docker image tags use the corresponding version number.

## Release status

**v1.0.0** — Initial framework release with UI and API testing, cross-browser execution, Docker, GitHub Actions, and Playwright and Allure reporting.

## Roadmap

- Expand API schema validation.
- Improve test data management and isolation.
- Add an end-to-end workflow combining API setup with UI verification.
- Continue reviewing execution metrics and parallel performance.

