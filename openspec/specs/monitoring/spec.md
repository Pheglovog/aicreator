## ADDED Requirements

### Requirement: Per-Execution Metrics Recording

The monitoring system SHALL record metrics for every module execution. Each metric record MUST include `executionTimeMs` (integer), `memoryUsageKb` (integer), and `timestamp` (ISO 8601 string). Metrics SHALL be associated with the module ID and the execution ID.

#### Scenario: Record metrics after module execution

WHEN module "mod-1" completes execution with execution time 350ms and memory usage 8192KB
THEN the monitoring system SHALL create a metric record with executionTimeMs 350, memoryUsageKb 8192, and the current timestamp
AND the metric record SHALL be associated with module "mod-1"

#### Scenario: Record metrics for failed execution

WHEN module "mod-1" fails after 200ms with memory usage 4096KB
THEN the monitoring system SHALL still create a metric record with executionTimeMs 200 and memoryUsageKb 4096
AND the metric record SHALL be associated with module "mod-1"
AND the metric record SHALL also include an error indicator

#### Scenario: Query recent metrics for a module

WHEN a user queries metrics for module "mod-1" with a limit of 50
THEN the system SHALL return the 50 most recent metric records for that module
AND each record SHALL include executionTimeMs, memoryUsageKb, and timestamp

### Requirement: Module Metrics Summary API

The monitoring system SHALL provide a summary API that returns aggregated metrics for a single module. The summary MUST include: `avgExecutionTimeMs`, `maxExecutionTimeMs`, `p95ExecutionTimeMs`, `avgMemoryUsageKb`, `maxMemoryUsageKb`, `totalInvocations`, and `errorCount`. The summary SHALL be computed over all recorded metrics for the module.

#### Scenario: Compute summary for module with execution history

WHEN a user requests the metrics summary for module "mod-1" which has 100 recorded executions with execution times [100, 200, ..., 3000]
THEN the system SHALL return avgExecutionTimeMs computed as the arithmetic mean of all execution times
AND the system SHALL return maxExecutionTimeMs as 3000
AND the system SHALL return p95ExecutionTimeMs as the 95th percentile of all execution times
AND the system SHALL return avgMemoryUsageKb as the arithmetic mean of all memory readings
AND the system SHALL return maxMemoryUsageKb as the maximum memory reading
AND the system SHALL return totalInvocations as 100
AND the system SHALL return errorCount as the number of executions that resulted in an error

#### Scenario: Compute summary for module with no history

WHEN a user requests the metrics summary for module "mod-1" which has zero recorded executions
THEN the system SHALL return totalInvocations as 0
AND the system SHALL return all aggregate fields (avgExecutionTimeMs, maxExecutionTimeMs, etc.) as null or 0

#### Scenario: Compute summary over a time range

WHEN a user requests the metrics summary for module "mod-1" with a time range from 2025-01-01 to 2025-01-31
THEN the system SHALL compute all aggregate values using only metric records whose timestamp falls within that range
AND the system SHALL NOT include metrics outside the specified time range

### Requirement: Module Metrics Time-Series API

The monitoring system SHALL provide a time-series API that returns arrays of metric data suitable for charting. The response MUST include arrays for `timestamps`, `executionTimes`, and `memoryUsages`. Each array element at index i SHALL correspond to the same execution event.

#### Scenario: Retrieve time-series data for a module

WHEN a user requests the time-series for module "mod-1" with no time range filter
THEN the system SHALL return three arrays: timestamps, executionTimes, and memoryUsages
AND the arrays SHALL be of equal length
AND timestamps[i], executionTimes[i], and memoryUsages[i] SHALL all correspond to the same execution event
AND the arrays SHALL be ordered chronologically by timestamp ascending

#### Scenario: Retrieve time-series data with time range filter

WHEN a user requests the time-series for module "mod-1" from 2025-06-01 to 2025-06-07
THEN the system SHALL return only metric records whose timestamp falls within that range
AND the arrays SHALL still be of equal length and chronologically ordered

#### Scenario: Retrieve time-series data with aggregation interval

WHEN a user requests the time-series for module "mod-1" with an aggregation interval of "1h" (one hour)
THEN the system SHALL group metrics into hourly buckets
AND the system SHALL return the average executionTimeMs and average memoryUsageKb for each bucket
AND the timestamp for each bucket SHALL be the start of the hour

### Requirement: Project Heatmap API

The monitoring system SHALL provide a heatmap API that returns aggregated metrics for all modules in a project. The response MUST include per-module summary data suitable for rendering a visual heat map overlay on the node editor canvas. Each module entry SHALL include the module ID, avgExecutionTimeMs, avgMemoryUsageKb, totalInvocations, and errorCount.

#### Scenario: Retrieve heatmap data for a project

WHEN a user requests heatmap data for project "proj-1" which contains modules "mod-1", "mod-2", "mod-3"
THEN the system SHALL return an array of module summaries
AND each entry SHALL contain moduleId, avgExecutionTimeMs, avgMemoryUsageKb, totalInvocations, and errorCount
AND the array SHALL include one entry for every module in the project

#### Scenario: Retrieve heatmap data for project with no executions

WHEN a user requests heatmap data for project "proj-2" where no modules have been executed
THEN the system SHALL return an entry for each module with totalInvocations 0 and all aggregate values as null or 0

#### Scenario: Retrieve heatmap data sorted by execution time

WHEN a user requests heatmap data for project "proj-1" sorted by avgExecutionTimeMs descending
THEN the system SHALL return module summaries ordered from highest to lowest avgExecutionTimeMs
AND the module with the highest average execution time SHALL appear first

### Requirement: Bottleneck Detection

The monitoring system SHALL provide bottleneck detection that identifies modules with the highest average execution time or highest average memory usage. The system MUST support configurable thresholds and return a list of bottleneck modules with their metric values.

#### Scenario: Detect execution time bottleneck

WHEN a user requests bottleneck detection for project "proj-1" with metric type "executionTime" and threshold of 2000ms
THEN the system SHALL identify all modules whose avgExecutionTimeMs exceeds 2000ms
AND the system SHALL return those modules sorted by avgExecutionTimeMs descending
AND each entry SHALL include the moduleId and the avgExecutionTimeMs value

#### Scenario: Detect memory usage bottleneck

WHEN a user requests bottleneck detection for project "proj-1" with metric type "memoryUsage" and threshold of 10240KB
THEN the system SHALL identify all modules whose avgMemoryUsageKb exceeds 10240KB
AND the system SHALL return those modules sorted by avgMemoryUsageKb descending
AND each entry SHALL include the moduleId and the avgMemoryUsageKb value

#### Scenario: No bottlenecks detected

WHEN a user requests bottleneck detection for project "proj-1" and no modules exceed the specified threshold
THEN the system SHALL return an empty list of bottleneck modules
AND the system SHALL include a summary indicating no bottlenecks were found

#### Scenario: Detect top-N bottlenecks without threshold

WHEN a user requests the top 3 bottlenecks by execution time for project "proj-1" without specifying a threshold
THEN the system SHALL return the 3 modules with the highest avgExecutionTimeMs
AND the results SHALL be sorted by avgExecutionTimeMs descending
AND each entry SHALL include the moduleId and avgExecutionTimeMs value
