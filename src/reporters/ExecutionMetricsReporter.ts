import type {
    Reporter,
    FullConfig,
    Suite,
    FullResult,
} from '@playwright/test/reporter';

class ExecutionMetricsReporter implements Reporter {
    private suite!: Suite;

    // Save the test suite so results can be processed when execution finishes.
    onBegin(_config: FullConfig, suite: Suite): void {
        this.suite = suite;
    }

    onEnd(result: FullResult): void {
        const tests = this.suite.allTests();

        // Calculate overall test outcomes and pass percentage.
        const passed = tests.filter(test => test.outcome() === 'expected').length;
        const failed = tests.filter(test => test.outcome() === 'unexpected').length;
        const skipped = tests.filter(test => test.outcome() === 'skipped').length;
        const flaky = tests.filter(test => test.outcome() === 'flaky').length;

        const passPercentage = tests.length === 0 ? 0 : (passed / tests.length) * 100;

        console.log('\n=== Execution Metrics ===');
        console.log(`Total tests: ${tests.length}`);
        console.log(`Passed: ${passed}`);
        console.log(`Failed: ${failed}`);
        console.log(`Skipped: ${skipped}`);
        console.log(`Flaky: ${flaky}`);
        console.log(`Duration: ${(result.duration / 1000).toFixed(2)}s`);
        console.log(`Pass percentage: ${passPercentage.toFixed(2)}%`);

        // Print outcome totals for each Playwright project.
        const projects = this.suite.suites;

        for (const project of projects) {
        const projectTests = project.allTests();

        const passed = projectTests.filter(test => test.outcome() === 'expected').length;
        const failed = projectTests.filter(test => test.outcome() === 'unexpected').length;
        const skipped = projectTests.filter(test => test.outcome() === 'skipped').length;
        const flaky = projectTests.filter(test => test.outcome() === 'flaky').length;

        console.log(`\n${project.title}: ${projectTests.length} tests`);
        console.log(`  Passed: ${passed} | Failed: ${failed} | Skipped: ${skipped} | Flaky: ${flaky}`);
        }

        // Find and display the five tests with the longest total duration.
        const slowestTests = tests
        .filter(test => test.outcome() !== 'skipped')
        .map(test => ({
            test,
            duration: test.results.reduce(
                (total, attempt) => total + attempt.duration,
                0
            ),
        }))
        .sort((a, b) => b.duration - a.duration)
        .slice(0, 5);

        if (slowestTests.length > 0) {
            console.log('\n=== 5 Slowest Tests ===');

            for (const { test, duration } of slowestTests) {
                console.log(
                    `${(duration / 1000).toFixed(2)}s | ${test.parent.project()?.name} | ${test.title}`
                );
            }
        }
    }

    
}

export default ExecutionMetricsReporter;