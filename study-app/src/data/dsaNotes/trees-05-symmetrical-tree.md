---
id: "dsa-trees-05-symmetrical-tree"
title: "Trees 05: Symmetric Tree & Invert Tree (Mirror Reflection)"
slug: "trees-05-symmetrical-tree"
category: "Binary Trees"
difficulty: "Easy"
estimatedTime: "30 mins"
problemCount: 2
topicsCovered:
  - "Core Intuition: The Physics of Mirrors (Distance & Reflection Invariant)"
  - "The Outer-Inner Crossing Principle: Outer Pairs vs. Inner Pairs"
  - "Problem 1: Symmetric Tree (LeetCode 101 — Complete Java Solution)"
  - "Tabular Dry Run: Counter-Example Analysis (Structural Asymmetry Trap)"
  - "Problem 2: Invert Binary Tree (LeetCode 226 — The Max Howell Google Question)"
  - "The Corporate Hierarchy Analogy (CEO, COO, CFO & Departmental Swaps)"
  - "Before & After Visual Inversion Flowcharts"
  - "Step-by-Step Tree Inversion Dry Run"
  - "The Overwrite Bug Trap: In-Place Swapping Pitfall"
  - "Actionable Placement Takeaways & Preorder vs. Postorder Inversion"
summary: "Episode 05 of the Master Tree Series: Master LeetCode 101 (Symmetric Tree) via the physics of mirrors and cross-recursion, and LeetCode 226 (Invert Binary Tree) via the corporate department swap analogy, complete with execution trace tables and Java implementations."
---

# Trees 05: Symmetric Tree & Invert Tree (Mirror Reflection Pattern)

> **DSA Master Revision Notes** for campus placements and technical interviews (TCS NQT Hands-on Coding / Digital / Prime, Infosys DSE/SP, Cognizant, Wipro, Accenture, LeetCode). Based on Episode 05 of the Tree Series by **Padho with Pratyush**. Formatted with GitHub-compatible Markdown, KaTeX mathematics, visual flowcharts, execution trace tables, and production Java implementations.

---

## Table of Contents
1. [Part 1: Problem 1 — Symmetric Tree (LeetCode 101)](#part-1-problem-1--symmetric-tree-leetcode-101)
   - [1. Intuition: The Physics of Mirrors](#1-intuition-the-physics-of-mirrors)
   - [The Mirror Reflection Coordinate Matrix](#the-mirror-reflection-coordinate-matrix)
   - [2. Step-by-Step Logic (Comparing the Two Halves)](#2-step-by-step-logic-comparing-the-two-halves)
   - [Master Algorithm Flowchart](#master-algorithm-flowchart)
   - [The 5-Step Execution Blueprint](#the-5-step-execution-blueprint)
   - [3. Step-by-Step Dry Run (Counter-Example from Lecture)](#3-step-by-step-dry-run-counter-example-from-lecture)
   - [4. Java Implementation — Symmetric Tree (LeetCode 101)](#4-java-implementation--symmetric-tree-leetcode-101)
   - [Complexity Analysis (Interview Level)](#complexity-analysis-interview-level)
2. [Part 2: Problem 2 — Invert Binary Tree (LeetCode 226)](#part-2-problem-2--invert-binary-tree-leetcode-226)
   - [1. Intuition: The Corporate Hierarchy Analogy](#1-intuition-the-corporate-hierarchy-analogy)
   - [Original vs. Inverted Tree Architecture](#original-vs-inverted-tree-architecture)
   - [2. Step-by-Step Logic & Invariant Blueprint](#2-step-by-step-logic--invariant-blueprint)
   - [3. Step-by-Step Dry Run (From Lecture)](#3-step-by-step-dry-run-from-lecture)
   - [4. Java Implementation — Invert Binary Tree (LeetCode 226)](#4-java-implementation--invert-binary-tree-leetcode-226)
   - [Complexity Analysis](#complexity-analysis)
3. [Part 3: Actionable Interview & Career Takeaways](#part-3-actionable-interview--career-takeaways)
   - [Why this matters for placements: The Max Howell Google Question](#why-this-matters-for-placements-the-max-howell-google-question)
   - [What you should do in interviews](#what-you-should-do-in-interviews)
   - [What you should avoid: The Overwrite Bug](#what-you-should-avoid-the-overwrite-bug)
   - [Your Next Practical Step](#your-next-practical-step)

---

## Part 1: Problem 1 — Symmetric Tree (LeetCode 101)

### 1. Intuition: The Physics of Mirrors

The problem asks: **If you draw a vertical line straight through the root (cutting the root in half like a mirror), are the Left Subtree and Right Subtree exact reflections of each other?**

```mermaid
flowchart TD
    subgraph SymTree ["Vertical Centerline Axis (Mirror World)"]
        direction TB
        R["Node 1 (Root Cut by Mirror)"]
        
        L2["2 (Left Child)"]
        R2["2 (Right Child)"]
        
        L3["3 (Outer Edge)"]
        L4["4 (Inner Edge)"]
        
        R4["4 (Inner Edge)"]
        R3["3 (Outer Edge)"]
        
        R --> L2
        R --> R2
        
        L2 --> L3
        L2 --> L4
        
        R2 --> R4
        R2 --> R3
        
        L3 <-.->|Outer Reflection Match| R3
        L4 <-.->|Inner Reflection Match| R4
    end

    classDef root fill:#4f46e5,stroke:#312e81,stroke-width:2px,color:#fff;
    classDef branch fill:#1e3a5f,stroke:#38bdf8,stroke-width:2px,color:#fff;
    classDef outer fill:#064e3b,stroke:#34d399,stroke-width:2px,color:#fff;
    classDef inner fill:#d97706,stroke:#f59e0b,stroke-width:2px,color:#fff;

    class R root;
    class L2,R2 branch;
    class L3,R3 outer;
    class L4,R4 inner;
```

#### Why Left Child matches Right Child (Distance from Mirror)
In physical optics:
- If an object stands **$10\text{ meters}$ in front of a mirror**, its reflection appears **$10\text{ meters}$ behind the mirror**.
- In a 3-node subtree:
  - If a child node is **far away from the center mirror** (Outer boundary, e.g. $12\text{ m}$ to the left), its reflection must appear **far away on the right** ($12\text{ m}$ to the right).
  - If a child node is **close to the center mirror** (Inner boundary, e.g. $5\text{ m}$ to the left), its reflection must appear **close on the right** ($5\text{ m}$ to the right).

#### The Mirror Reflection Coordinate Matrix

$$
\Large
\boxed{\begin{aligned}
\textbf{Outer Pair:} & \quad \text{Original Left Child} \ \longleftrightarrow \ \text{Mirror Right Child} \\
\textbf{Inner Pair:} & \quad \text{Original Right Child} \ \longleftrightarrow \ \text{Mirror Left Child}
\end{aligned}}
$$

| Reflection Boundary | Original Left Subtree (`t1`) | Mirror Right Subtree (`t2`) | Physical Distance from Axis | Matching Invariant |
| :--- | :--- | :--- | :--- | :--- |
| **Outer Boundary** | `t1.left` (Far Left) | `t2.right` (Far Right) | Far distance ($12\text{ m}$) | `isMirror(t1.left, t2.right)` |
| **Inner Boundary** | `t1.right` (Inner Center) | `t2.left` (Inner Center) | Close distance ($5\text{ m}$) | `isMirror(t1.right, t2.left)` |

---

### 2. Step-by-Step Logic (Comparing the Two Halves)

Instead of trying to analyze one complicated tree, slice the tree vertically at the root into **two distinct trees**:
- `t1 = root.left` (The Left World)
- `t2 = root.right` (The Right Mirror World)

Now, formulate the helper function `isMirror(t1, t2)` using the **Universal 5-Point Matching Template**:

| Point | Verification Phase | Invariant Rule | Return Value |
| :---: | :--- | :--- | :---: |
| **Point 1** | **Both are null** | `if (t1 == null && t2 == null)` | `true` (Empty reflections match) |
| **Point 2** | **Only ONE is null** | `if (t1 == null \|\| t2 == null)` | `false` (A real node cannot reflect into empty space) |
| **Point 3** | **Values Mismatch** | `if (t1.val != t2.val)` | `false` (Reflected images must carry identical values) |
| **Point 4** | **Outer Pair Recurse** | `boolean outer = isMirror(t1.left, t2.right)` | Recurse on Far Left $\leftrightarrow$ Far Right |
| **Point 5** | **Inner Pair Recurse** | `boolean inner = isMirror(t1.right, t2.left)` | Recurse on Center Left $\leftrightarrow$ Center Right |

---

### Master Algorithm Flowchart

```mermaid
flowchart TD
    Start(["Start: isSymmetric(root)"]) --> CheckEmpty{"root == null?"}
    CheckEmpty -- "Yes" --> RetTrue1["return true"]
    CheckEmpty -- "No" --> CallMirror["Call isMirror(root.left, root.right)"]
    
    CallMirror --> P1{"Point 1:<br/>t1 == null &amp;&amp; t2 == null?"}
    P1 -- "Yes (Both Empty)" --> RetTrue2["return true"]
    P1 -- "No" --> P2{"Point 2:<br/>t1 == null || t2 == null?"}
    
    P2 -- "Yes (Asymmetric)" --> RetFalse1["return false"]
    P2 -- "No (Both Exist)" --> P3{"Point 3:<br/>t1.val != t2.val?"}
    
    P3 -- "Yes (Values Differ)" --> RetFalse2["return false"]
    P3 -- "No (Values Match!)" --> CrossRecurse["Cross-Recursive Reflections:<br/>outer = isMirror(t1.left, t2.right)<br/>inner = isMirror(t1.right, t2.left)"]
    
    CrossRecurse --> Combine{"outer &amp;&amp; inner?"}
    Combine -- "Both True" --> RetTrue3["return true"]
    Combine -- "Any False" --> RetFalse3["return false"]

    classDef terminal fill:#10b981,stroke:#047857,stroke-width:2px,color:#fff;
    classDef reject fill:#ef4444,stroke:#991b1b,stroke-width:2px,color:#fff;
    classDef branch fill:#f59e0b,stroke:#b45309,stroke-width:2px,color:#fff;
    classDef proc fill:#4f46e5,stroke:#312e81,stroke-width:2px,color:#fff;

    class Start,RetTrue1,RetTrue2,RetTrue3 terminal;
    class RetFalse1,RetFalse2,RetFalse3 reject;
    class CheckEmpty,P1,P2,P3,Combine branch;
    class CallMirror,CrossRecurse proc;
```

---

### The 5-Step Execution Blueprint

#### Step 1: Base Case Guard (Empty Roots)
> **Why it matters:** An empty tree (`root == null`) has no nodes to violate symmetry; it is symmetric by definition.
```java
if (root == null) return true;
```

#### Step 2: Both Nodes Null Guard (Point 1)
> **Why it matters:** When two traversal pointers fall off leaf nodes simultaneously, both reflection paths terminate evenly.
```java
if (t1 == null && t2 == null) return true;
```

#### Step 3: Single Null Guard (Point 2)
> **Why it matters:** If one branch has a node but its mirror counterpart is `null`, structural symmetry is broken immediately.
```java
if (t1 == null || t2 == null) return false;
```

#### Step 4: Value Equality Guard (Point 3)
> **Why it matters:** Safe from `NullPointerException` because Steps 2 & 3 guarantee both nodes are non-null.
```java
if (t1.val != t2.val) return false;
```

#### Step 5: Crossed Recursive Verification (Points 4 & 5)
> **Why it matters:** Simultaneously verifies that outer boundaries match (`t1.left` with `t2.right`) and inner boundaries match (`t1.right` with `t2.left`).
```java
boolean outer = isMirror(t1.left, t2.right);
boolean inner = isMirror(t1.right, t2.left);
return outer && inner;
```

---

### 3. Step-by-Step Dry Run (Counter-Example from Lecture)

Consider the non-symmetric tree from the lecture:
- **Root:** `1`
- **Left Child:** `2` (has **no left child**, right child is `3`)
- **Right Child:** `2` (has **no left child**, right child is `3`)

```mermaid
flowchart TD
    subgraph CounterExample ["Non-Symmetric Counter-Example"]
        1["1 (Root)"]
        2L["2 (Left Subtree: t1)"]
        2R["2 (Right Subtree: t2)"]
        N1["null (Far Left)"]
        3L["3 (Inner Left)"]
        N2["null (Inner Right)"]
        3R["3 (Far Right)"]

        1 --> 2L
        1 --> 2R
        2L -.-> N1
        2L --> 3L
        2R -.-> N2
        2R --> 3R
    end

    classDef root fill:#4f46e5,stroke:#312e81,stroke-width:2px,color:#fff;
    classDef branch fill:#1e3a5f,stroke:#38bdf8,stroke-width:2px,color:#fff;
    classDef mismatch fill:#ef4444,stroke:#991b1b,stroke-width:2px,color:#fff;
    classDef empty fill:#6b7280,stroke:#374151,stroke-dasharray: 4 4,color:#fff;

    class 1 root;
    class 2L,2R branch;
    class 3L,3R mismatch;
    class N1,N2 empty;
```

#### Complete Execution Call Stack Trace:

| Call # | Function Invocation | Current Nodes (`t1`, `t2`) | Point 1 Check | Point 2 Check | Point 3 Check | Recursive Action | Result Returned |
| :---: | :--- | :--- | :---: | :---: | :---: | :--- | :---: |
| **0** | `isSymmetric(1)` | Root `1` | — | — | — | Splits tree $\implies$ calls `isMirror(2L, 2R)` | Pending |
| **1** | `isMirror(2L, 2R)` | `(2, 2)` | No | No | `2 == 2` (Pass) | Initiates Outer Pair check $\implies$ `isMirror(t1.left, t2.right)` | Pending |
| **2** | `isMirror(null, 3R)` | **`t1 = null, t2 = 3`** | No | **YES!** | Skipped | Point 2 catches `t1 == null \|\| t2 == null` | **`false`** |
| **—** | Back to Call 1 | Inside `isMirror(2L, 2R)` | — | — | — | `outer = false`. Short-circuits inner check! | **`false`** |
| **—** | Back to Call 0 | Main function | — | — | — | `isMirror` returned `false` | **`false`** |

$$
\Large
\boxed{\text{Final Output: } \quad \textbf{false} \quad (\text{Caught at Call 2: Far-Left is null while Far-Right is 3})}
$$

---

### 4. Java Implementation — Symmetric Tree (LeetCode 101)

```java
class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;
    TreeNode(int val) { this.val = val; }
}

public class Solution {
    private boolean isMirror(TreeNode t1, TreeNode t2) {
        // Point 1: Both nodes are null -> Empty reflections match!
        if (t1 == null && t2 == null) {
            return true;
        }

        // Point 2: Exactly one node is null -> Asymmetric structure!
        if (t1 == null || t2 == null) {
            return false;
        }

        // Point 3: Values must be identical
        if (t1.val != t2.val) {
            return false;
        }

        // Point 4 & 5: Outer matches Outer, Inner matches Inner
        boolean outer = isMirror(t1.left, t2.right);
        boolean inner = isMirror(t1.right, t2.left);

        return outer && inner;
    }

    public boolean isSymmetric(TreeNode root) {
        if (root == null) {
            return true;
        }
        // Slice the tree down the middle and compare both halves
        return isMirror(root.left, root.right);
    }
}
```

### Complexity Analysis (Interview Level)
- **Time Complexity:** $\mathcal{O}(N)$ — We visit each node in the tree at most once. For a tree with $N$ nodes, there are $N/2$ pairs examined.
- **Space Complexity:** $\mathcal{O}(H)$ — Recursion call stack consumes memory proportional to the tree height $H$.
  - **Balanced Tree:** $\mathcal{O}(\log N)$ auxiliary space.
  - **Skewed Tree (Worst Case):** $\mathcal{O}(N)$ auxiliary space.

---

## Part 2: Problem 2 — Invert Binary Tree (LeetCode 226)

### 1. Intuition: The Corporate Hierarchy Analogy

**Inverting a Binary Tree** means: for every single node in the tree, swap its left child pointer and right child pointer.

Think of a corporate organization:
1. **The CEO (Root):** Has two direct executive reports: **COO (Left)** and **CFO (Right)**.
2. When the CEO decides to restructure and invert leadership, the **COO moves to the Right** and the **CFO moves to the Left**.
3. **The Departmental Rule:** When the COO moves to the right wing, *they do not abandon their subordinates*—the COO brings their **entire department** (directors, engineering managers, software engineers) with them!
4. **Recursive Delegation:** After swapping at the executive suite, the CEO gives the command to both COO and CFO:
   $$
   \Large
   \boxed{\text{"Ab jo maine tumhare sath kiya, wahi tum log apne-apne departments mein karo!"}}
   $$
   Each executive recursively swaps their own left and right teams all the way down to the interns (leaf nodes).

---

### Original vs. Inverted Tree Architecture

```mermaid
flowchart TD
    subgraph Orig ["Original Tree"]
        direction TB
        4A["4 (CEO)"]
        2A["2 (COO)"]
        7A["7 (CFO)"]
        1A["1"]
        3A["3"]
        6A["6"]
        9A["9"]

        4A --> 2A
        4A --> 7A
        2A --> 1A
        2A --> 3A
        7A --> 6A
        7A --> 9A
    end

    subgraph Inv ["Inverted Tree (Subtrees Completely Swapped)"]
        direction TB
        4B["4 (CEO)"]
        7B["7 (CFO)"]
        2B["2 (COO)"]
        9B["9"]
        6B["6"]
        3B["3"]
        1B["1"]

        4B --> 7B
        4B --> 2B
        7B --> 9B
        7B --> 6B
        2B --> 3B
        2B --> 1B
    end

    classDef ceo fill:#4f46e5,stroke:#312e81,stroke-width:2px,color:#fff;
    classDef leftTeam fill:#064e3b,stroke:#34d399,stroke-width:2px,color:#fff;
    classDef rightTeam fill:#1e3a5f,stroke:#38bdf8,stroke-width:2px,color:#fff;

    class 4A,4B ceo;
    class 2A,1A,3A,2B,3B,1B leftTeam;
    class 7A,6A,9A,7B,9B,6B rightTeam;
```

---

### 2. Step-by-Step Logic & Invariant Blueprint

| Step | Blueprint Phase | Execution Action | Java Code Implementation |
| :---: | :--- | :--- | :--- |
| **Step 1** | **Base Case Guard** | If node is `null`, return `null` immediately. | `if (root == null) return null;` |
| **Step 2** | **Pointer Swap** | Swap references `root.left` and `root.right` using a `temp` variable. | `TreeNode temp = root.left; root.left = root.right; root.right = temp;` |
| **Step 3** | **Departmental Recurse** | Invert the newly attached left and right subtrees. | `invertTree(root.left); invertTree(root.right);` |
| **Step 4** | **Return Intact Root** | Return root reference (tree structure flipped underneath). | `return root;` |

---

### 3. Step-by-Step Dry Run (From Lecture)

Consider the lecture's example:
- **Root 1** with **Left Child 2** and **Right Child 3**.
- **Node 3** has **Left Child 4** and **Right Child 5**.

```mermaid
flowchart TD
    subgraph StepTrace ["Tree Inversion Progression"]
        direction LR
        subgraph Initial ["1. Initial State"]
            1A["1"] --> 2A["2"]
            1A --> 3A["3"]
            3A --> 4A["4"]
            3A --> 5A["5"]
        end

        subgraph SwappedRoot ["2. Swap Root Children"]
            1B["1"] --> 3B["3 (with [4,5])"]
            1B --> 2B["2"]
            3B --> 4B["4"]
            3B --> 5B["5"]
        end

        subgraph FinalState ["3. Final Inverted Tree"]
            1C["1"] --> 3C["3"]
            1C --> 2C["2"]
            3C --> 5C["5"]
            3C --> 4C["4"]
        end
    end

    classDef root fill:#4f46e5,stroke:#312e81,stroke-width:2px,color:#fff;
    classDef node fill:#1e293b,stroke:#6366f1,stroke-width:2px,color:#fff;
    class 1A,1B,1C root;
    class 2A,3A,4A,5A,2B,3B,4B,5B,2C,3C,5C,4C node;
```

#### Step-by-Step Trace Breakdown:
1. **At Node 1 (Root):**
   - Save `temp = root.left` (Node 2).
   - Set `root.left = root.right` (Node 3 and its subtree `[4, 5]` moves to left!).
   - Set `root.right = temp` (Node 2 moves to right!).
2. **Call `invertTree(root.left)` $\implies$ Node 3:**
   - Save `temp = 3.left` (Node 4).
   - Set `3.left = 3.right` (Node 5 moves to left!).
   - Set `3.right = temp` (Node 4 moves to right!).
3. **Call on Leaves (Nodes 5, 4, and 2):**
   - `root == null` on their child pointers; hits base case and returns.
4. **Termination:**
   - Root `1` is returned with fully inverted branches: `1 -> left: 3 (left: 5, right: 4), right: 2`.

---

### 4. Java Implementation — Invert Binary Tree (LeetCode 226)

```java
public class Solution {
    public TreeNode invertTree(TreeNode root) {
        // Base Case: If node is empty, nothing to invert
        if (root == null) {
            return null;
        }

        // Step 1: Swap left child and right child of the current node
        TreeNode temp = root.left;
        root.left = root.right;
        root.right = temp;

        // Step 2: Recursively invert the left and right subtrees
        invertTree(root.left);
        invertTree(root.right);

        // Step 3: Return the original root node
        return root;
    }
}
```

### Complexity Analysis
- **Time Complexity:** $\mathcal{O}(N)$ — Each node in the tree is visited and inverted exactly once.
- **Space Complexity:** $\mathcal{O}(H)$ — Recursion call stack height. $\mathcal{O}(\log N)$ for balanced trees, $\mathcal{O}(N)$ for skewed trees.

---

## Part 3: Actionable Interview & Career Takeaways

### Why this matters for placements: The Max Howell Google Question
LeetCode 226 (Invert Binary Tree) is legendary across technical recruiting:
> *"Google: 90% of our engineers use the software you wrote (Homebrew), but you can't invert a binary tree on a whiteboard so fuck off."* — Max Howell (Creator of Homebrew)

Interviewers ask this problem to verify whether a candidate can:
1. Manage in-place pointer swapping safely.
2. Leverage recursive Divide-and-Conquer without over-complicating state.

---

### What you should do in interviews:
- **For Symmetric Tree (LC 101):** State out loud: 
  > *"I will frame this problem as comparing two distinct trees: `root.left` and `root.right`. Since it is a mirror reflection, I will cross-compare the outer edges (`t1.left` with `t2.right`) and the inner edges (`t1.right` with `t2.left`)."*
- **For Invert Tree (LC 226):** Highlight that swapping can be done either **Preorder-style** (swap before recursing) or **Postorder-style** (recurse subtrees first, then swap children)—both achieve $\mathcal{O}(N)$ time complexity!

#### Preorder vs. Postorder Inversion Comparison

| Paradigm | Swapping Timing | Code Sequence | Interview Significance |
| :--- | :--- | :--- | :--- |
| **Preorder Style** *(Used in Lecture)* | **Before** descending to subtrees | `swap(left, right); invert(left); invert(right);` | Top-down: easy to conceptualize (CEO first, then teams). |
| **Postorder Style** | **After** descending to subtrees | `invert(left); invert(right); swap(left, right);` | Bottom-up: leaf nodes swap first, bubbles up to root. |

---

### What you should avoid: The Overwrite Bug

> [!WARNING] The Overwrite Bug Trap
> **Never swap pointers without a temporary variable!**
> 
> ```java
> // ❌ BUGGY ATTEMPT:
> root.left = invertTree(root.right);
> root.right = invertTree(root.left); // FATAL BUG!
> ```
> **Why this fails:** By the time line 2 executes, `root.left` has **already been overwritten** by the inverted right child! Line 2 will invert the new left subtree a second time, leaving the original left subtree lost forever in memory.
> 
> Always capture `TreeNode temp = root.left;` before modifying `root.left`.

---

### Your Next Practical Step:
Open LeetCode and submit both problems back-to-back:
1. **LeetCode 101:** Symmetric Tree
2. **LeetCode 226:** Invert Binary Tree
