import type {
    Reporter,
    FullConfig,
    Suite,
    FullResult,
} from '@playwright/test/reporter';

class ExecutionMetricsReporter implements Reporter {
    private suite!: Suite;

    onBegin(_config: FullConfig, suite: Suite): void {
        this.suite = suite;
    }

    onEnd(result: FullResult): void {
        const tests = this.suite.allTests();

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

        const projects = this.suite.suites;

        for (const project of this.suite.suites) {
        const projectTests = project.allTests();

        const passed = projectTests.filter(test => test.outcome() === 'expected').length;
        const failed = projectTests.filter(test => test.outcome() === 'unexpected').length;
        const skipped = projectTests.filter(test => test.outcome() === 'skipped').length;
        const flaky = projectTests.filter(test => test.outcome() === 'flaky').length;

        console.log(`\n${project.title}: ${projectTests.length} tests`);
        console.log(`  Passed: ${passed} | Failed: ${failed} | Skipped: ${skipped} | Flaky: ${flaky}`);
        }
    }
}

export default ExecutionMetricsReporter;