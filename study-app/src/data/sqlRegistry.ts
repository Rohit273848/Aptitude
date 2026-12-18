export interface SQLPracticeQuestion {
  no: number;
  question: string;
}

export interface SQLTopicData {
  id: string;
  title: string;
  slug: string;
  category:
    | 'Beginner & Core Querying'
    | 'Intermediate SQL & Data Modeling'
    | 'Advanced Analytical SQL & Tuning'
    | 'Additional SQL Theory';
  difficulty: 'Beginner' | 'Beginner → Intermediate' | 'Intermediate' | 'Intermediate → Advanced' | 'Advanced' | 'Recommended';
  questionNumbers?: string;
  topicsToCover: string[];
  practiceQuestions: SQLPracticeQuestion[];
  summary: string;
  markdownContent?: string;
}

export const sqlRegistry: Record<string, SQLTopicData> = {
  'sql-01-fundamentals-basic-queries': {
    id: 'sql-01-fundamentals-basic-queries',
    title: 'Module 01: SQL Fundamentals & Basic Queries',
    slug: 'sql-fundamentals-basic-queries',
    category: 'Beginner & Core Querying',
    difficulty: 'Beginner',
    questionNumbers: '1–5, 11, 20',
    topicsToCover: [
      'Introduction to SQL',
      'What is a Database?',
      'What is DBMS and RDBMS?',
      'SQL Commands: DDL, DML, DQL, DCL, TCL',
      'SQL Syntax and Query Structure',
      'SELECT Statement',
      'SELECT DISTINCT',
      'WHERE Clause',
      'ORDER BY Clause',
      'LIMIT Clause',
      'Column Aliases using AS'
    ],
    practiceQuestions: [
      { no: 1, question: 'Select all records from a table' },
      { no: 2, question: 'Select specific columns' },
      { no: 3, question: 'Filter records using WHERE' },
      { no: 4, question: 'Sort records in ascending order' },
      { no: 5, question: 'Sort records in descending order' },
      { no: 11, question: 'Display first 5 records' },
      { no: 20, question: 'Alias column names' }
    ],
    summary:
      'Database/DBMS/RDBMS concepts, SQL command types (DDL/DML/DQL/DCL/TCL), SELECT, DISTINCT, WHERE, ORDER BY, LIMIT, and column aliases.'
  },
  'sql-02-operators-filtering': {
    id: 'sql-02-operators-filtering',
    title: 'Module 02: SQL Operators & Filtering',
    slug: 'sql-operators-filtering',
    category: 'Beginner & Core Querying',
    difficulty: 'Beginner',
    questionNumbers: '13–19, 27–30',
    topicsToCover: [
      'Arithmetic Operators',
      'Comparison Operators',
      'Logical Operators',
      'AND Operator',
      'OR Operator',
      'NOT Operator',
      'IN Operator',
      'BETWEEN Operator',
      'LIKE Operator',
      'Wildcards (% and _)',
      'IS NULL and IS NOT NULL',
      'Multiple Conditions in WHERE'
    ],
    practiceQuestions: [
      { no: 13, question: 'Filter using AND' },
      { no: 14, question: 'Filter using OR' },
      { no: 15, question: 'Find NULL values' },
      { no: 16, question: 'Find NOT NULL values' },
      { no: 17, question: 'Find records using LIKE' },
      { no: 18, question: 'Find records using IN' },
      { no: 19, question: 'Find records using BETWEEN' },
      { no: 27, question: 'Employees with salary greater than 50000' },
      { no: 28, question: 'First name starting with A' },
      { no: 29, question: 'Sort by multiple columns' },
      { no: 30, question: 'Use NOT operator' }
    ],
    summary:
      'Arithmetic, comparison, and logical operators (AND, OR, NOT), IN, BETWEEN, LIKE wildcards (% and _), NULL checks, and multi-condition filtering.'
  },
  'sql-03-aggregate-functions-grouping': {
    id: 'sql-03-aggregate-functions-grouping',
    title: 'Module 03: SQL Aggregate Functions & Grouping',
    slug: 'sql-aggregate-functions-grouping',
    category: 'Beginner & Core Querying',
    difficulty: 'Beginner → Intermediate',
    questionNumbers: '6–10, 31–33, 55',
    topicsToCover: [
      'Introduction to Aggregate Functions',
      'COUNT()',
      'SUM()',
      'AVG()',
      'MIN()',
      'MAX()',
      'GROUP BY Clause',
      'HAVING Clause',
      'Difference between WHERE and HAVING',
      'Grouping Multiple Columns',
      'Filtering Grouped Results'
    ],
    practiceQuestions: [
      { no: 6, question: 'Count total records' },
      { no: 7, question: 'Find maximum salary' },
      { no: 8, question: 'Find minimum salary' },
      { no: 9, question: 'Calculate average salary' },
      { no: 10, question: 'Calculate sum of salaries' },
      { no: 31, question: 'Number of employees in each department' },
      { no: 32, question: 'Highest salary in each department' },
      { no: 33, question: 'Departments with more than 5 employees' },
      { no: 55, question: 'Department with highest employee count' }
    ],
    summary:
      'COUNT, SUM, AVG, MIN, MAX, GROUP BY, HAVING vs WHERE, multi-column grouping, and filtering grouped results.'
  },
  'sql-04-string-math-functions': {
    id: 'sql-04-string-math-functions',
    title: 'Module 04: SQL String & Mathematical Functions',
    slug: 'sql-string-math-functions',
    category: 'Beginner & Core Querying',
    difficulty: 'Beginner → Intermediate',
    questionNumbers: '21–23, 25–26',
    topicsToCover: [
      'String Functions',
      'CONCAT()',
      'UPPER()',
      'LOWER()',
      'LENGTH() / LEN()',
      'SUBSTRING()',
      'TRIM()',
      'REPLACE()',
      'Mathematical Functions',
      'ROUND()',
      'CEIL() and FLOOR()',
      'Absolute Value'
    ],
    practiceQuestions: [
      { no: 21, question: 'Concatenate two columns' },
      { no: 22, question: 'Convert text to uppercase' },
      { no: 23, question: 'Convert text to lowercase' },
      { no: 25, question: 'Get length of a string' },
      { no: 26, question: 'Round a number to 2 decimal places' }
    ],
    summary:
      'CONCAT, UPPER, LOWER, LENGTH/LEN, SUBSTRING, TRIM, REPLACE, ROUND, CEIL, FLOOR, and ABS functions.'
  },
  'sql-05-date-time-functions': {
    id: 'sql-05-date-time-functions',
    title: 'Module 05: SQL Date & Time Functions',
    slug: 'sql-date-time-functions',
    category: 'Intermediate SQL & Data Modeling',
    difficulty: 'Intermediate',
    questionNumbers: '24, 38, 64–67',
    topicsToCover: [
      'Introduction to Date and Time',
      'CURRENT_DATE',
      'CURRENT_TIMESTAMP',
      'DATE Functions',
      'EXTRACT()',
      'DAY(), MONTH(), YEAR()',
      'Date Difference',
      'Date Addition and Subtraction',
      'Date Range Filtering',
      'Working with Intervals',
      'Calculating Age'
    ],
    practiceQuestions: [
      { no: 24, question: 'Get current date' },
      { no: 38, question: 'Employees joined in last 3 months' },
      { no: 64, question: 'Employees hired in a specific year' },
      { no: 65, question: 'Calculate age from date of birth' },
      { no: 66, question: 'Extract day, month and year' },
      { no: 67, question: 'Find records from last 7 days' }
    ],
    summary:
      'CURRENT_DATE, CURRENT_TIMESTAMP, EXTRACT, DAY/MONTH/YEAR, date arithmetic, intervals, range filtering, and age calculation.'
  },
  'sql-06-joins-relationships': {
    id: 'sql-06-joins-relationships',
    title: 'Module 06: SQL Joins & Relationships',
    slug: 'sql-joins-relationships',
    category: 'Intermediate SQL & Data Modeling',
    difficulty: 'Intermediate',
    questionNumbers: '46–51, 88, 107, 110',
    topicsToCover: [
      'Introduction to SQL Joins',
      'Primary Key and Foreign Key',
      'One-to-One Relationships',
      'One-to-Many Relationships',
      'Many-to-Many Relationships',
      'INNER JOIN',
      'LEFT JOIN',
      'RIGHT JOIN',
      'FULL OUTER JOIN',
      'SELF JOIN',
      'CROSS JOIN',
      'Joining Multiple Tables',
      'Finding Unmatched Records'
    ],
    practiceQuestions: [
      { no: 46, question: 'INNER JOIN' },
      { no: 47, question: 'LEFT JOIN' },
      { no: 48, question: 'RIGHT JOIN' },
      { no: 49, question: 'FULL OUTER JOIN' },
      { no: 50, question: 'SELF JOIN' },
      { no: 51, question: 'Common records without JOIN' },
      { no: 88, question: 'Departments with no employees' },
      { no: 107, question: 'Implement CROSS JOIN' },
      { no: 110, question: 'Employees reporting to same manager' }
    ],
    summary:
      'Primary/Foreign keys, 1:1/1:N/M:N relationships, INNER, LEFT, RIGHT, FULL OUTER, SELF, CROSS joins, and unmatched records.'
  },
  'sql-07-subqueries-set-operations': {
    id: 'sql-07-subqueries-set-operations',
    title: 'Module 07: SQL Subqueries & Set Operations',
    slug: 'sql-subqueries-set-operations',
    category: 'Intermediate SQL & Data Modeling',
    difficulty: 'Intermediate → Advanced',
    questionNumbers: '51–54, 74, 85–87, 104',
    topicsToCover: [
      'Introduction to Subqueries',
      'Single-Row Subqueries',
      'Multiple-Row Subqueries',
      'Nested Subqueries',
      'Correlated Subqueries',
      'EXISTS and NOT EXISTS',
      'ANY and ALL Operators',
      'UNION',
      'UNION ALL',
      'INTERSECT',
      'EXCEPT / MINUS',
      'Subquery vs JOIN'
    ],
    practiceQuestions: [
      { no: 51, question: 'Common records without JOIN' },
      { no: 52, question: 'Use UNION' },
      { no: 53, question: 'Use UNION ALL' },
      { no: 54, question: 'Employees earning above average salary' },
      { no: 74, question: 'Top 3 salaries in each department' },
      { no: 85, question: 'Salary greater than ALL in HR' },
      { no: 86, question: 'Salary greater than ANY in HR' },
      { no: 87, question: 'Use EXISTS' },
      { no: 104, question: 'Customers who purchased both Product A and B' }
    ],
    summary:
      'Single-row, multi-row, nested, and correlated subqueries, EXISTS/NOT EXISTS, ANY/ALL, UNION, UNION ALL, INTERSECT, EXCEPT/MINUS.'
  },
  'sql-08-dml-table-management': {
    id: 'sql-08-dml-table-management',
    title: 'Module 08: SQL Data Manipulation & Table Management',
    slug: 'sql-dml-table-management',
    category: 'Intermediate SQL & Data Modeling',
    difficulty: 'Intermediate',
    questionNumbers: '36, 45, 56–60, 68–70',
    topicsToCover: [
      'CREATE DATABASE',
      'CREATE TABLE',
      'INSERT INTO',
      'UPDATE',
      'DELETE',
      'ALTER TABLE',
      'ADD COLUMN',
      'DROP COLUMN',
      'RENAME COLUMN',
      'DROP TABLE',
      'TRUNCATE TABLE',
      'Copying Tables',
      'INSERT INTO SELECT',
      'Data Modification with Conditions'
    ],
    practiceQuestions: [
      { no: 36, question: 'Delete duplicate records' },
      { no: 45, question: 'Swap two column values' },
      { no: 56, question: 'Create a copy of a table' },
      { no: 57, question: 'Copy only table structure' },
      { no: 58, question: 'Insert data from one table to another' },
      { no: 59, question: 'Update records based on condition' },
      { no: 60, question: 'Delete records based on condition' },
      { no: 68, question: 'Add a new column' },
      { no: 69, question: 'Drop a column' },
      { no: 70, question: 'Rename a column' }
    ],
    summary:
      'CREATE DATABASE/TABLE, INSERT, UPDATE, DELETE, ALTER TABLE (ADD/DROP/RENAME), DROP vs TRUNCATE, and copying tables.'
  },
  'sql-09-duplicates-data-cleaning': {
    id: 'sql-09-duplicates-data-cleaning',
    title: 'Module 09: SQL Duplicate Records & Data Cleaning',
    slug: 'sql-duplicates-data-cleaning',
    category: 'Intermediate SQL & Data Modeling',
    difficulty: 'Intermediate',
    questionNumbers: '34–35',
    topicsToCover: [
      'What are Duplicate Records?',
      'Identifying Duplicate Data',
      'GROUP BY for Duplicate Detection',
      'HAVING COUNT()',
      'Removing Duplicate Records',
      'ROW_NUMBER() for Deduplication',
      'Data Cleaning Techniques',
      'Handling NULL Values'
    ],
    practiceQuestions: [
      { no: 34, question: 'Find duplicate emails' },
      { no: 35, question: 'Display duplicate records with their count' },
      { no: 36, question: 'Delete duplicate records' }
    ],
    summary:
      'Detecting duplicates with GROUP BY/HAVING COUNT, deduplication via ROW_NUMBER(), data cleaning, and handling NULL values.'
  },
  'sql-10-ranking-window-functions': {
    id: 'sql-10-ranking-window-functions',
    title: 'Module 10: Ranking & Window Functions',
    slug: 'sql-ranking-window-functions',
    category: 'Advanced Analytical SQL & Tuning',
    difficulty: 'Advanced',
    questionNumbers: '42–44, 71–80, 89, 105–106, 108–109',
    topicsToCover: [
      'Introduction to Window Functions',
      'OVER() Clause',
      'PARTITION BY',
      'ORDER BY in Window Functions',
      'ROW_NUMBER()',
      'RANK()',
      'DENSE_RANK()',
      'NTILE()',
      'LAG()',
      'LEAD()',
      'FIRST_VALUE()',
      'LAST_VALUE()',
      'Running Total',
      'Moving Average',
      'Ranking Within Groups'
    ],
    practiceQuestions: [
      { no: 42, question: 'Second highest salary' },
      { no: 43, question: 'Nth highest salary' },
      { no: 44, question: 'Highest salary without MAX()' },
      { no: 71, question: 'ROW_NUMBER()' },
      { no: 72, question: 'RANK()' },
      { no: 73, question: 'DENSE_RANK()' },
      { no: 74, question: 'Top 3 salaries per department' },
      { no: 75, question: 'PARTITION BY' },
      { no: 76, question: 'Running total' },
      { no: 77, question: 'Difference between current and previous row' },
      { no: 78, question: 'LEAD()' },
      { no: 79, question: 'Employees earning more than their manager' },
      { no: 80, question: 'Employees with same salary' },
      { no: 89, question: 'Median salary' },
      { no: 105, question: 'Percentile rank' },
      { no: 106, question: 'First and last record in each group' },
      { no: 108, question: 'Maximum experience per department' },
      { no: 109, question: 'Maximum and minimum salary difference per department' }
    ],
    summary:
      'OVER(), PARTITION BY, ROW_NUMBER, RANK, DENSE_RANK, NTILE, LAG, LEAD, FIRST_VALUE, LAST_VALUE, running totals, and moving averages.'
  },
  'sql-11-cte-recursive-queries': {
    id: 'sql-11-cte-recursive-queries',
    title: 'Module 11: CTE & Recursive Queries',
    slug: 'sql-cte-recursive-queries',
    category: 'Advanced Analytical SQL & Tuning',
    difficulty: 'Advanced',
    questionNumbers: '81–82',
    topicsToCover: [
      'What is a CTE?',
      'WITH Clause',
      'CTE Syntax',
      'Multiple CTEs',
      'CTE vs Subquery',
      'Recursive CTE',
      'Anchor Member',
      'Recursive Member',
      'Employee Hierarchy',
      'Hierarchical Data Queries'
    ],
    practiceQuestions: [
      { no: 81, question: 'Use CTE' },
      { no: 82, question: 'Recursive CTE to show employee hierarchy' }
    ],
    summary:
      'WITH clause, multiple CTEs, CTE vs subquery, recursive CTE anchor and recursive members, and employee hierarchy traversal.'
  },
  'sql-12-advanced-query-techniques': {
    id: 'sql-12-advanced-query-techniques',
    title: 'Module 12: Advanced SQL Query Techniques',
    slug: 'sql-advanced-query-techniques',
    category: 'Advanced Analytical SQL & Tuning',
    difficulty: 'Advanced',
    questionNumbers: '40–41, 83–84, 90–93, 103',
    topicsToCover: [
      'Conditional Logic with CASE',
      'PIVOT',
      'UNPIVOT',
      'Median and Mode',
      'Sequential Numbers',
      'Gaps and Islands Problem',
      'Generating Number Sequences',
      'String Aggregation',
      'GROUP_CONCAT / STRING_AGG',
      'Alternate Row Selection',
      'Query Transformation Techniques'
    ],
    practiceQuestions: [
      { no: 40, question: 'Fetch alternate (odd) rows' },
      { no: 41, question: 'Fetch even rows' },
      { no: 63, question: 'CASE statement' },
      { no: 83, question: 'Pivot rows into columns' },
      { no: 84, question: 'Unpivot columns into rows' },
      { no: 90, question: 'Find mode' },
      { no: 91, question: 'Cumulative percentage' },
      { no: 92, question: 'Find gaps in sequential numbers' },
      { no: 93, question: 'Create dense sequence' },
      { no: 103, question: 'Transpose rows into comma-separated values' }
    ],
    summary:
      'CASE conditional logic, PIVOT/UNPIVOT, median and mode, gaps & islands, number sequences, STRING_AGG/GROUP_CONCAT, and odd/even rows.'
  },
  'sql-13-analytical-business-problems': {
    id: 'sql-13-analytical-business-problems',
    title: 'Module 13: Advanced Analytical SQL & Business Problems',
    slug: 'sql-analytical-business-problems',
    category: 'Advanced Analytical SQL & Tuning',
    difficulty: 'Advanced',
    questionNumbers: '94–102, 108',
    topicsToCover: [
      'Consecutive Events Analysis',
      'Gaps and Islands',
      'Moving Averages',
      'Year-over-Year Growth',
      'Retention Rate',
      'Cohort Analysis',
      'Customer Purchase Analysis',
      'Longest Streak Analysis',
      'Top Performing Employees',
      'Overlapping Date Ranges',
      'Percentile and Statistical Analysis'
    ],
    practiceQuestions: [
      { no: 94, question: 'Find consecutive login dates' },
      { no: 95, question: 'Calculate moving average' },
      { no: 96, question: 'Year-over-year growth' },
      { no: 98, question: 'Longest streak of consecutive events' },
      { no: 100, question: 'Find overlapping date ranges' },
      { no: 101, question: 'Top performing employee in each department' },
      { no: 102, question: 'Calculate retention rate' },
      { no: 108, question: 'Maximum experience per department' }
    ],
    summary:
      'Consecutive events, longest streaks, YoY growth, retention rate, cohort analysis, overlapping date ranges, and top performers.'
  },
  'sql-14-performance-optimization': {
    id: 'sql-14-performance-optimization',
    title: 'Module 14: SQL Performance & Optimization',
    slug: 'sql-performance-optimization',
    category: 'Advanced Analytical SQL & Tuning',
    difficulty: 'Advanced',
    questionNumbers: '97, 99',
    topicsToCover: [
      'Introduction to Query Optimization',
      'Database Indexing',
      'Clustered and Non-Clustered Indexes',
      'Execution Plans',
      'Query Cost',
      'Efficient Pagination',
      'OFFSET and FETCH',
      'Keyset Pagination',
      'Full-Text Search',
      'Avoiding Unnecessary Subqueries',
      'Indexing Best Practices'
    ],
    practiceQuestions: [
      { no: 97, question: 'Implement full-text search' },
      { no: 99, question: 'Implement pagination efficiently' }
    ],
    summary:
      'Query optimization, clustered vs non-clustered indexes, execution plans, query cost, OFFSET/FETCH vs keyset pagination, and full-text search.'
  },
  'sql-theory-database-fundamentals': {
    id: 'sql-theory-database-fundamentals',
    title: 'A. Database Fundamentals',
    slug: 'sql-theory-database-fundamentals',
    category: 'Additional SQL Theory',
    difficulty: 'Recommended',
    topicsToCover: [
      'Database vs DBMS vs RDBMS',
      'Relational Database Concepts',
      'Tables, Rows and Columns',
      'Primary Key',
      'Foreign Key',
      'Candidate Key',
      'Super Key',
      'Composite Key',
      'Constraints: UNIQUE, NOT NULL, CHECK, DEFAULT'
    ],
    practiceQuestions: [],
    summary:
      'Database vs DBMS vs RDBMS, relational model, tables/rows/columns, keys (Primary, Foreign, Candidate, Super, Composite), and integrity constraints.'
  },
  'sql-theory-command-categories': {
    id: 'sql-theory-command-categories',
    title: 'B. SQL Command Categories',
    slug: 'sql-theory-command-categories',
    category: 'Additional SQL Theory',
    difficulty: 'Recommended',
    topicsToCover: [
      'DDL, DML, DQL',
      'DCL, TCL',
      'Difference between DELETE, DROP and TRUNCATE',
      'COMMIT',
      'ROLLBACK',
      'SAVEPOINT'
    ],
    practiceQuestions: [],
    summary:
      'DDL, DML, DQL, DCL, TCL command groups, DELETE vs DROP vs TRUNCATE, and transaction control with COMMIT, ROLLBACK, and SAVEPOINT.'
  },
  'sql-theory-database-design': {
    id: 'sql-theory-database-design',
    title: 'C. Database Design',
    slug: 'sql-theory-database-design',
    category: 'Additional SQL Theory',
    difficulty: 'Recommended',
    topicsToCover: [
      'Database Schema',
      'ER Model',
      'ER Diagrams',
      'Normalization',
      '1NF, 2NF, 3NF',
      'BCNF',
      'Functional Dependencies',
      'Denormalization'
    ],
    practiceQuestions: [],
    summary:
      'Database schemas, ER models and diagrams, functional dependencies, normalization (1NF, 2NF, 3NF, BCNF), and denormalization trade-offs.'
  },
  'sql-theory-advanced-concepts': {
    id: 'sql-theory-advanced-concepts',
    title: 'D. Advanced Database Concepts',
    slug: 'sql-theory-advanced-concepts',
    category: 'Additional SQL Theory',
    difficulty: 'Recommended',
    topicsToCover: [
      'Views',
      'Stored Procedures',
      'Functions',
      'Triggers',
      'Transactions',
      'ACID Properties',
      'Isolation Levels',
      'Deadlocks',
      'Indexes',
      'Query Execution Plans'
    ],
    practiceQuestions: [],
    summary:
      'Views, stored procedures, functions, triggers, ACID properties, transaction isolation levels, deadlocks, indexes, and query execution plans.'
  }
};

export function getSQLTopicById(topicId: string): SQLTopicData | undefined {
  return sqlRegistry[topicId];
}
